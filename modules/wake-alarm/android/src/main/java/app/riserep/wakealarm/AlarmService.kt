package app.riserep.wakealarm

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat

/**
 * Rings until the wake-up mission is done. There is deliberately no dismiss action:
 * the only way to stop it is to finish the mission in the app.
 */
class AlarmService : Service() {
  companion object {
    const val ACTION_START = "app.riserep.wakealarm.START"
    const val ACTION_STOP = "app.riserep.wakealarm.STOP"
    const val EXTRA_TITLE = "title"
    const val CHANNEL_ID = "riserep_alarm"
    const val NOTIFICATION_ID = 4242
    /** Safety cap so a phone left alone doesn't ring all day. */
    const val MAX_RING_MS = 60 * 60 * 1000L

    var onRingingChanged: ((String?) -> Unit)? = null

    fun stop(ctx: Context) {
      ctx.startService(Intent(ctx, AlarmService::class.java).apply { action = ACTION_STOP })
    }
  }

  private var player: MediaPlayer? = null
  private var wakeLock: PowerManager.WakeLock? = null
  private val handler = Handler(Looper.getMainLooper())

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACTION_STOP) {
      AlarmStore.setRinging(this, null)
      onRingingChanged?.invoke(null)
      stopEverything()
      return START_NOT_STICKY
    }
    val id = intent?.getStringExtra(AlarmScheduler.EXTRA_ALARM_ID) ?: AlarmStore.ringing(this) ?: "unknown"
    val title = intent?.getStringExtra(EXTRA_TITLE) ?: "Time to rise"
    AlarmStore.setRinging(this, id)
    val notification = buildNotification(id, title)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      ServiceCompat.startForeground(this, NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SYSTEM_EXEMPTED)
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }
    startRinging()
    onRingingChanged?.invoke(id)
    handler.removeCallbacksAndMessages(null)
    handler.postDelayed({ stopEverything() }, MAX_RING_MS)
    return START_STICKY
  }

  private fun buildNotification(id: String, title: String): Notification {
    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm.getNotificationChannel(CHANNEL_ID) == null) {
      val channel = NotificationChannel(CHANNEL_ID, "Alarms", NotificationManager.IMPORTANCE_HIGH).apply {
        description = "Wake-up alarms"
        setSound(null, null) // the service plays the sound itself
        enableVibration(false)
        lockscreenVisibility = Notification.VISIBILITY_PUBLIC
      }
      nm.createNotificationChannel(channel)
    }
    val open = AlarmScheduler.launchIntent(this, id)
    return NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setContentTitle(title)
      .setContentText("Finish your mission to turn it off")
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setOngoing(true)
      .setAutoCancel(false)
      .setContentIntent(open)
      .setFullScreenIntent(open, true)
      .addAction(0, "Start mission", open)
      .build()
  }

  private fun startRinging() {
    if (player != null) return
    val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "riserep:alarm").apply { acquire(MAX_RING_MS) }
    val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
      ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
    try {
      player = MediaPlayer().apply {
        setAudioAttributes(
          AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
        setDataSource(this@AlarmService, uri)
        isLooping = true
        prepare()
        start()
      }
    } catch (e: Exception) {
      player = null
    }
    vibrator()?.let { v ->
      val pattern = longArrayOf(0, 800, 600)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) v.vibrate(VibrationEffect.createWaveform(pattern, 0))
      else @Suppress("DEPRECATION") v.vibrate(pattern, 0)
    }
  }

  private fun vibrator(): Vibrator? =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
    } else {
      @Suppress("DEPRECATION") getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

  private fun stopEverything() {
    handler.removeCallbacksAndMessages(null)
    try { player?.stop() } catch (_: Exception) {}
    player?.release()
    player = null
    vibrator()?.cancel()
    if (wakeLock?.isHeld == true) wakeLock?.release()
    wakeLock = null
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  override fun onDestroy() {
    try { player?.release() } catch (_: Exception) {}
    player = null
    super.onDestroy()
  }
}
