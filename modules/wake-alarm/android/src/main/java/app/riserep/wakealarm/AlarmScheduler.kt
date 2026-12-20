package app.riserep.wakealarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build

object AlarmScheduler {
  const val EXTRA_ALARM_ID = "riserep_alarm_id"
  const val ACTION_FIRE = "app.riserep.wakealarm.FIRE"

  private fun alarmManager(ctx: Context) = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager

  fun canScheduleExact(ctx: Context): Boolean =
    Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarmManager(ctx).canScheduleExactAlarms()

  private fun firePendingIntent(ctx: Context, id: String): PendingIntent {
    val intent = Intent(ctx, AlarmReceiver::class.java).apply {
      action = ACTION_FIRE
      putExtra(EXTRA_ALARM_ID, id)
    }
    return PendingIntent.getBroadcast(
      ctx, id.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  fun launchIntent(ctx: Context, id: String?): PendingIntent {
    val launch = ctx.packageManager.getLaunchIntentForPackage(ctx.packageName)?.apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
      if (id != null) putExtra(EXTRA_ALARM_ID, id)
    } ?: Intent()
    return PendingIntent.getActivity(
      ctx, (id ?: "launch").hashCode() + 1, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  /** Uses setAlarmClock: exact, allowed in Doze, and shows the alarm icon in the status bar. */
  fun schedule(ctx: Context, alarm: StoredAlarm, at: Long = AlarmStore.nextTrigger(alarm)) {
    val am = alarmManager(ctx)
    val info = AlarmManager.AlarmClockInfo(at, launchIntent(ctx, null))
    if (canScheduleExact(ctx)) {
      am.setAlarmClock(info, firePendingIntent(ctx, alarm.id))
    } else {
      // Without exact-alarm access, fall back to the closest thing Android allows.
      am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, firePendingIntent(ctx, alarm.id))
    }
  }

  fun cancel(ctx: Context, id: String) {
    alarmManager(ctx).cancel(firePendingIntent(ctx, id))
  }

  fun rescheduleAll(ctx: Context) {
    AlarmStore.all(ctx).forEach { schedule(ctx, it) }
  }
}
