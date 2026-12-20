import ExpoModulesCore
import Foundation

/// JS-facing alarm module. Uses AlarmKit on iOS 26+ (real system alarms that ring through
/// silent mode and Focus). On older iOS versions `alarmKit` is false and the JS layer
/// falls back to local notifications.
public class WakeAlarmModule: Module {
  public func definition() -> ModuleDefinition {
    Name("WakeAlarm")

    Events("onAlarmEvent")

    Function("getCapabilities") { () -> [String: Any] in
      var alarmKit = false
      if #available(iOS 26.0, *) { alarmKit = true }
      return ["platform": "ios", "alarmKit": alarmKit, "exactAlarms": alarmKit]
    }

    AsyncFunction("getAuthorizationStatus") { () -> String in
      if #available(iOS 26.0, *) {
        return RiseRepAlarmKit.authorizationStatus()
      }
      return "unavailable"
    }

    AsyncFunction("requestAuthorization") { () async -> String in
      if #available(iOS 26.0, *) {
        return await RiseRepAlarmKit.requestAuthorization()
      }
      return "unavailable"
    }

    AsyncFunction("scheduleAlarm") { (spec: AlarmSpec) async throws in
      guard #available(iOS 26.0, *) else { throw AlarmUnavailableException() }
      try await RiseRepAlarmKit.schedule(
        jsId: spec.id, hour: spec.hour, minute: spec.minute, weekdays: spec.weekdays,
        title: spec.title, secondaryLabel: spec.missionLabel)
    }

    AsyncFunction("scheduleTestAlarm") { (seconds: Double, title: String) async throws in
      guard #available(iOS 26.0, *) else { throw AlarmUnavailableException() }
      try await RiseRepAlarmKit.scheduleFixed(
        jsId: "test", date: Date().addingTimeInterval(max(5, seconds)), title: title, secondaryLabel: "Start mission")
    }

    AsyncFunction("cancelAlarm") { (id: String) in
      if #available(iOS 26.0, *) { RiseRepAlarmKit.cancel(jsId: id) }
    }

    AsyncFunction("cancelAll") { () in
      if #available(iOS 26.0, *) { RiseRepAlarmKit.cancelAll() }
    }

    /// The alarm the user is supposed to be doing a mission for right now, if any.
    AsyncFunction("getPendingMission") { () -> String? in
      if #available(iOS 26.0, *) { return RiseRepAlarmKit.pendingMission() }
      return nil
    }

    /// Mission done: stop anything still ringing, clear backups, and allow the stop button to stop for real.
    AsyncFunction("completeMission") { (id: String) in
      if #available(iOS 26.0, *) { RiseRepAlarmKit.completeMission(jsId: id) }
    }
  }
}

struct AlarmSpec: Record {
  @Field var id: String = ""
  @Field var hour: Int = 7
  @Field var minute: Int = 0
  /// 0 = Sunday ... 6 = Saturday. Empty = one time.
  @Field var weekdays: [Int] = []
  @Field var title: String = "Wake up"
  @Field var missionLabel: String = "Start mission"
}

final class AlarmUnavailableException: Exception, @unchecked Sendable {
  override var reason: String { "System alarms need iOS 26 or later" }
}
