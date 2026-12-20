package app.riserep.wakealarm

import android.app.NotificationManager
import android.content.Context
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class AlarmSpec : Record {
  @Field var id: String = ""
  @Field var hour: Int = 7
  @Field var minute: Int = 0
  @Field var weekdays: List<Int> = emptyList()
  @Field var title: String = "Wake up"
  @Field var missionLabel: String = "Start mission"
}

class WakeAlarmModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("WakeAlarm")

    Events("onAlarmEvent")

    OnCreate {
      AlarmService.onRingingChanged = { id ->
        sendEvent("onAlarmEvent", mapOf("type" to if (id == null) "stopped" else "ringing", "id" to id))
      }
    }

    OnDestroy { AlarmService.onRingingChanged = null }

    Function("getCapabilities") {
      mapOf("platform" to "android", "alarmKit" to false, "exactAlarms" to AlarmScheduler.canScheduleExact(context))
    }

    AsyncFunction("getAuthorizationStatus") {
      authorization()
    }

    AsyncFunction("requestAuthorization") {
      // USE_EXACT_ALARM is granted at install for alarm apps on Android 13+.
      // Notification permission is requested from JS (expo-notifications).
      authorization()
    }

    AsyncFunction("scheduleAlarm") { spec: AlarmSpec ->
      val alarm = StoredAlarm(spec.id, spec.hour, spec.minute, spec.weekdays, spec.title, spec.missionLabel)
      AlarmStore.put(context, alarm)
      AlarmScheduler.schedule(context, alarm)
    }

    AsyncFunction("scheduleTestAlarm") { seconds: Double, title: String ->
      val alarm = StoredAlarm("test", 0, 0, emptyList(), title, "Start mission")
      AlarmStore.put(context, alarm)
      AlarmScheduler.schedule(context, alarm, System.currentTimeMillis() + (maxOf(5.0, seconds) * 1000).toLong())
    }

    AsyncFunction("cancelAlarm") { id: String ->
      AlarmScheduler.cancel(context, id)
      AlarmStore.remove(context, id)
    }

    AsyncFunction("cancelAll") {
      AlarmStore.all(context).forEach { AlarmScheduler.cancel(context, it.id) }
      AlarmStore.clear(context)
    }

    AsyncFunction("getPendingMission") {
      val id = AlarmStore.ringing(context)
      if (id != null) showOverLockScreen(true)
      id
    }

    AsyncFunction("completeMission") { _: String ->
      AlarmStore.setRinging(context, null)
      AlarmService.stop(context)
      showOverLockScreen(false)
    }
  }

  private fun authorization(): String {
    val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    val fullScreenOk = Build.VERSION.SDK_INT < 34 || nm.canUseFullScreenIntent()
    return if (AlarmScheduler.canScheduleExact(context) && fullScreenOk) "authorized" else "denied"
  }

  private fun showOverLockScreen(show: Boolean) {
    val activity = appContext.currentActivity ?: return
    activity.runOnUiThread {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
        activity.setShowWhenLocked(show)
        activity.setTurnScreenOn(show)
      }
    }
  }
}
