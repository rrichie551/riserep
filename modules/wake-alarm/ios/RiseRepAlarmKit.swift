import Foundation

#if canImport(AlarmKit)
import AlarmKit
import AppIntents
import SwiftUI

@available(iOS 26.0, *)
struct RiseRepAlarmMetadata: AlarmMetadata {
  var jsId: String = ""
}

/// Shared state lives in UserDefaults so that App Intents (which AlarmKit runs when the
/// alarm buttons are pressed) can read it without the JS runtime.
@available(iOS 26.0, *)
enum RiseRepAlarmKit {
  static let defaults = UserDefaults.standard
  private static let idMapKey = "riserep.alarmIds"         // jsId -> UUID string
  private static let pendingKey = "riserep.pendingMission" // jsId
  private static let pendingAtKey = "riserep.pendingAt"
  private static let completedAtKey = "riserep.completedAt"
  private static let rearmCountKey = "riserep.rearmCount"
  private static let backupPrefix = "backup-"
  /// How long after a completed mission the system Stop button is allowed to stop for good.
  static let completionGrace: TimeInterval = 10 * 60
  static let rearmDelay: TimeInterval = 60
  static let maxRearms = 30

  // MARK: Authorization

  static func authorizationStatus() -> String {
    switch AlarmManager.shared.authorizationState {
    case .authorized: return "authorized"
    case .denied: return "denied"
    case .notDetermined: return "notDetermined"
    @unknown default: return "notDetermined"
    }
  }

  static func requestAuthorization() async -> String {
    do {
      let state = try await AlarmManager.shared.requestAuthorization()
      return state == .authorized ? "authorized" : "denied"
    } catch {
      return "denied"
    }
  }

  // MARK: Id mapping

  static func uuid(for jsId: String) -> UUID {
    var map = defaults.dictionary(forKey: idMapKey) as? [String: String] ?? [:]
    if let s = map[jsId], let id = UUID(uuidString: s) { return id }
    let id = UUID()
    map[jsId] = id.uuidString
    defaults.set(map, forKey: idMapKey)
    return id
  }

  static func jsId(for uuid: UUID) -> String? {
    let map = defaults.dictionary(forKey: idMapKey) as? [String: String] ?? [:]
    return map.first(where: { $0.value == uuid.uuidString })?.key
  }

  private static func forget(jsId: String) {
    var map = defaults.dictionary(forKey: idMapKey) as? [String: String] ?? [:]
    map.removeValue(forKey: jsId)
    defaults.set(map, forKey: idMapKey)
  }

  // MARK: Scheduling

  static func attributes(title: String, secondaryLabel: String, jsId: String) -> AlarmAttributes<RiseRepAlarmMetadata> {
    let alert = AlarmPresentation.Alert(
      title: LocalizedStringResource(stringLiteral: title),
      stopButton: AlarmButton(text: "Stop", textColor: .white, systemImageName: "stop.circle"),
      secondaryButton: AlarmButton(
        text: LocalizedStringResource(stringLiteral: secondaryLabel), textColor: .white,
        systemImageName: "figure.strengthtraining.functional"),
      secondaryButtonBehavior: .custom
    )
    return AlarmAttributes(
      presentation: AlarmPresentation(alert: alert),
      metadata: RiseRepAlarmMetadata(jsId: jsId),
      tintColor: Color(red: 1.0, green: 0.42, blue: 0.17))
  }

  static func weekday(_ d: Int) -> Locale.Weekday {
    switch d {
    case 0: return .sunday
    case 1: return .monday
    case 2: return .tuesday
    case 3: return .wednesday
    case 4: return .thursday
    case 5: return .friday
    default: return .saturday
    }
  }

  static func schedule(jsId: String, hour: Int, minute: Int, weekdays: [Int], title: String, secondaryLabel: String) async throws {
    cancel(jsId: jsId)
    let recurrence: Alarm.Schedule.Relative.Recurrence =
      weekdays.isEmpty ? .never : .weekly(weekdays.map { weekday($0) })
    let schedule = Alarm.Schedule.relative(
      Alarm.Schedule.Relative(time: .init(hour: hour, minute: minute), repeats: recurrence))
    try await place(jsId: jsId, schedule: schedule, title: title, secondaryLabel: secondaryLabel)
  }

  static func scheduleFixed(jsId: String, date: Date, title: String, secondaryLabel: String) async throws {
    cancel(jsId: jsId)
    try await place(jsId: jsId, schedule: .fixed(date), title: title, secondaryLabel: secondaryLabel)
  }

  private static func place(jsId: String, schedule: Alarm.Schedule, title: String, secondaryLabel: String) async throws {
    let id = uuid(for: jsId)
    let config = AlarmManager.AlarmConfiguration<RiseRepAlarmMetadata>(
      countdownDuration: nil,
      schedule: schedule,
      attributes: attributes(title: title, secondaryLabel: secondaryLabel, jsId: jsId),
      stopIntent: RiseRepStopIntent(alarmID: jsId),
      secondaryIntent: RiseRepStartMissionIntent(alarmID: jsId),
      sound: .default)
    _ = try await AlarmManager.shared.schedule(id: id, configuration: config)
    defaults.set(title, forKey: "riserep.title.\(jsId)")
  }

  static func cancel(jsId: String) {
    let id = uuid(for: jsId)
    try? AlarmManager.shared.cancel(id: id)
    if jsId.hasPrefix(backupPrefix) { forget(jsId: jsId) }
  }

  static func cancelAll() {
    if let alarms = try? AlarmManager.shared.alarms {
      for alarm in alarms { try? AlarmManager.shared.cancel(id: alarm.id) }
    }
    defaults.removeObject(forKey: idMapKey)
  }

  // MARK: Mission state

  static func pendingMission() -> String? {
    // An alarm ringing right now counts as pending even if no button was pressed yet.
    if let alarms = try? AlarmManager.shared.alarms {
      for alarm in alarms where alarm.state == .alerting {
        if let js = jsId(for: alarm.id) { return baseId(js) }
      }
    }
    guard let pending = defaults.string(forKey: pendingKey) else { return nil }
    let at = defaults.double(forKey: pendingAtKey)
    // Forget stale requests after 2 hours.
    if Date().timeIntervalSince1970 - at > 2 * 3600 { return nil }
    return pending
  }

  static func markPending(jsId: String) {
    defaults.set(baseId(jsId), forKey: pendingKey)
    defaults.set(Date().timeIntervalSince1970, forKey: pendingAtKey)
  }

  static func completeMission(jsId: String) {
    let base = baseId(jsId)
    defaults.set(Date().timeIntervalSince1970, forKey: completedAtKey)
    defaults.removeObject(forKey: pendingKey)
    defaults.set(0, forKey: rearmCountKey)
    cancel(jsId: backupPrefix + base)
    if let alarms = try? AlarmManager.shared.alarms {
      for alarm in alarms where alarm.state == .alerting { try? AlarmManager.shared.stop(id: alarm.id) }
    }
  }

  static func missionRecentlyCompleted() -> Bool {
    let at = defaults.double(forKey: completedAtKey)
    return at > 0 && Date().timeIntervalSince1970 - at < completionGrace
  }

  /// Ring again shortly. This is what makes the system Stop button useless as a snooze.
  static func rearm(jsId: String) async {
    let count = defaults.integer(forKey: rearmCountKey)
    guard count < maxRearms else { return }
    defaults.set(count + 1, forKey: rearmCountKey)
    let base = baseId(jsId)
    let title = defaults.string(forKey: "riserep.title.\(base)") ?? "Your mission is waiting"
    try? await scheduleFixed(
      jsId: backupPrefix + base, date: Date().addingTimeInterval(rearmDelay),
      title: title, secondaryLabel: "Start mission")
  }

  static func baseId(_ jsId: String) -> String {
    jsId.hasPrefix(backupPrefix) ? String(jsId.dropFirst(backupPrefix.count)) : jsId
  }
}

/// System "Stop" button. If the mission wasn't done, the alarm comes back in a minute.
@available(iOS 26.0, *)
struct RiseRepStopIntent: LiveActivityIntent {
  static let title: LocalizedStringResource = "Stop alarm"
  static let isDiscoverable: Bool = false

  @Parameter(title: "Alarm")
  var alarmID: String

  init(alarmID: String) { self.alarmID = alarmID }
  init() { self.alarmID = "" }

  func perform() async throws -> some IntentResult {
    if !RiseRepAlarmKit.missionRecentlyCompleted() {
      RiseRepAlarmKit.markPending(jsId: alarmID)
      await RiseRepAlarmKit.rearm(jsId: alarmID)
    }
    return .result()
  }
}

/// "Start mission" button: opens RiseRep straight into the mission and keeps a backup alarm
/// armed in case the app is closed before the mission is done.
@available(iOS 26.0, *)
struct RiseRepStartMissionIntent: LiveActivityIntent {
  static let title: LocalizedStringResource = "Start wake-up mission"
  static let openAppWhenRun: Bool = true
  static let isDiscoverable: Bool = false

  @Parameter(title: "Alarm")
  var alarmID: String

  init(alarmID: String) { self.alarmID = alarmID }
  init() { self.alarmID = "" }

  func perform() async throws -> some IntentResult {
    RiseRepAlarmKit.markPending(jsId: alarmID)
    await RiseRepAlarmKit.rearm(jsId: alarmID)
    return .result()
  }
}
#endif
