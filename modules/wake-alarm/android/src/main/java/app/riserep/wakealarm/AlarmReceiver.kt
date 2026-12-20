package app.riserep.wakealarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val id = intent.getStringExtra(AlarmScheduler.EXTRA_ALARM_ID) ?: return
    val alarm = AlarmStore.get(context, id)
    // Arm the next occurrence first so a repeating alarm never gets lost.
    if (alarm != null) {
      if (alarm.weekdays.isNotEmpty()) AlarmScheduler.schedule(context, alarm)
      else if (!id.startsWith("snooze-")) AlarmStore.remove(context, id)
    }
    val service = Intent(context, AlarmService::class.java).apply {
      action = AlarmService.ACTION_START
      putExtra(AlarmScheduler.EXTRA_ALARM_ID, id.removePrefix("snooze-"))
      putExtra(AlarmService.EXTRA_TITLE, alarm?.title ?: "Time to rise")
    }
    ContextCompat.startForegroundService(context, service)
  }
}

class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    AlarmScheduler.rescheduleAll(context)
  }
}
