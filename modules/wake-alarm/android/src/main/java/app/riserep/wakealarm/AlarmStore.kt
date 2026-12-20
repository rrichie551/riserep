package app.riserep.wakealarm

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

data class StoredAlarm(
  val id: String,
  val hour: Int,
  val minute: Int,
  /** 0 = Sunday ... 6 = Saturday. Empty = one time. */
  val weekdays: List<Int>,
  val title: String,
  val missionLabel: String,
) {
  fun toJson(): JSONObject = JSONObject()
    .put("id", id).put("hour", hour).put("minute", minute)
    .put("weekdays", JSONArray(weekdays)).put("title", title).put("missionLabel", missionLabel)

  companion object {
    fun fromJson(o: JSONObject): StoredAlarm {
      val days = o.optJSONArray("weekdays") ?: JSONArray()
      return StoredAlarm(
        o.getString("id"), o.getInt("hour"), o.getInt("minute"),
        (0 until days.length()).map { days.getInt(it) },
        o.optString("title", "Wake up"), o.optString("missionLabel", "Start mission"))
    }
  }
}

/** Persists alarms natively so they survive reboots and can be re-armed without JS. */
object AlarmStore {
  private const val PREFS = "riserep_alarms"
  private const val KEY_ALARMS = "alarms"
  private const val KEY_RINGING = "ringing"
  private const val KEY_RINGING_AT = "ringing_at"

  private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun all(ctx: Context): List<StoredAlarm> {
    val raw = prefs(ctx).getString(KEY_ALARMS, "[]") ?: "[]"
    val arr = try { JSONArray(raw) } catch (e: Exception) { JSONArray() }
    return (0 until arr.length()).mapNotNull {
      try { StoredAlarm.fromJson(arr.getJSONObject(it)) } catch (e: Exception) { null }
    }
  }

  fun get(ctx: Context, id: String) = all(ctx).firstOrNull { it.id == id }

  fun put(ctx: Context, alarm: StoredAlarm) {
    val list = all(ctx).filterNot { it.id == alarm.id } + alarm
    save(ctx, list)
  }

  fun remove(ctx: Context, id: String) = save(ctx, all(ctx).filterNot { it.id == id })

  fun clear(ctx: Context) = save(ctx, emptyList())

  private fun save(ctx: Context, list: List<StoredAlarm>) {
    val arr = JSONArray()
    list.forEach { arr.put(it.toJson()) }
    prefs(ctx).edit().putString(KEY_ALARMS, arr.toString()).apply()
  }

  fun setRinging(ctx: Context, id: String?) {
    prefs(ctx).edit().apply {
      if (id == null) remove(KEY_RINGING).remove(KEY_RINGING_AT)
      else putString(KEY_RINGING, id).putLong(KEY_RINGING_AT, System.currentTimeMillis())
    }.apply()
  }

  fun ringing(ctx: Context): String? {
    val p = prefs(ctx)
    val at = p.getLong(KEY_RINGING_AT, 0)
    if (System.currentTimeMillis() - at > 2 * 3600 * 1000L) return null
    return p.getString(KEY_RINGING, null)
  }

  /** Next trigger time strictly after [now], in local wall-clock time. */
  fun nextTrigger(alarm: StoredAlarm, now: Long = System.currentTimeMillis()): Long {
    for (offset in 0..7) {
      val c = Calendar.getInstance().apply {
        timeInMillis = now
        add(Calendar.DAY_OF_YEAR, offset)
        set(Calendar.HOUR_OF_DAY, alarm.hour)
        set(Calendar.MINUTE, alarm.minute)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
      }
      if (c.timeInMillis <= now) continue
      val dow = c.get(Calendar.DAY_OF_WEEK) - 1 // Calendar.SUNDAY == 1
      if (alarm.weekdays.isEmpty() || alarm.weekdays.contains(dow)) return c.timeInMillis
    }
    return now + 24 * 3600 * 1000L
  }
}
