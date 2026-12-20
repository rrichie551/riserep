import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import WakeAlarm, { AuthorizationStatus, Capabilities } from '../../modules/wake-alarm';
import { Alarm, MISSION_LABEL } from '../core/alarms';

/**
 * One place that decides how alarms ring:
 *  - iOS 26+: AlarmKit system alarms (native module)
 *  - Android: exact alarms + full-screen ringing service (native module)
 *  - anything else (older iOS, Expo Go, web): local notifications as a best effort
 */
export function capabilities(): Capabilities {
  if (WakeAlarm) {
    try {
      return WakeAlarm.getCapabilities();
    } catch {
      // fall through
    }
  }
  return { platform: Platform.OS === 'web' ? 'web' : (Platform.OS as 'ios' | 'android'), alarmKit: false, exactAlarms: false };
}

function useNative(): boolean {
  const c = capabilities();
  return !!WakeAlarm && (c.alarmKit || c.platform === 'android');
}

export async function requestAlarmPermissions(): Promise<AuthorizationStatus> {
  if (Platform.OS === 'web') return 'unavailable';
  // Notifications are needed on Android 13+ for the ringing screen, and for the fallback path.
  try {
    await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  } catch {
    // ignore
  }
  if (useNative() && WakeAlarm) return WakeAlarm.requestAuthorization();
  const n = await Notifications.getPermissionsAsync();
  return n.granted ? 'authorized' : 'denied';
}

export async function alarmPermissionStatus(): Promise<AuthorizationStatus> {
  if (Platform.OS === 'web') return 'unavailable';
  if (useNative() && WakeAlarm) return WakeAlarm.getAuthorizationStatus();
  const n = await Notifications.getPermissionsAsync();
  return n.granted ? 'authorized' : n.canAskAgain ? 'notDetermined' : 'denied';
}

const title = (a: Alarm) => (a.label?.trim() ? a.label.trim() : 'Time to rise');

/** Make the system match our list: cancel everything, then arm the enabled alarms. */
export async function syncAlarms(alarms: Alarm[]): Promise<void> {
  if (Platform.OS === 'web') return;
  const enabled = alarms.filter((a) => a.enabled);
  if (useNative() && WakeAlarm) {
    await WakeAlarm.cancelAll();
    for (const a of enabled) {
      await WakeAlarm.scheduleAlarm({
        id: a.id,
        hour: a.hour,
        minute: a.minute,
        weekdays: a.days,
        title: title(a),
        missionLabel: `Start ${MISSION_LABEL[a.mission.type].toLowerCase()}`,
      });
    }
    return;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const a of enabled) {
    const content = {
      title: title(a),
      body: 'Open RiseRep and finish your mission',
      sound: true,
      data: { alarmId: a.id },
      interruptionLevel: 'timeSensitive' as const,
    };
    if (a.days.length === 0) {
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: a.hour, minute: a.minute },
      });
    } else {
      for (const d of a.days) {
        await Notifications.scheduleNotificationAsync({
          content,
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: d + 1, // expo: 1 = Sunday
            hour: a.hour,
            minute: a.minute,
          },
        });
      }
    }
  }
}

export async function scheduleTestAlarm(seconds = 10): Promise<void> {
  if (useNative() && WakeAlarm) return WakeAlarm.scheduleTestAlarm(seconds, 'Test alarm');
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Test alarm', body: 'Open RiseRep and finish your mission', sound: true, data: { alarmId: 'test' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.max(5, seconds) },
  });
}

export async function pendingMission(): Promise<string | null> {
  if (WakeAlarm) {
    try {
      return await WakeAlarm.getPendingMission();
    } catch {
      return null;
    }
  }
  return null;
}

export async function completeMission(alarmId: string): Promise<void> {
  if (WakeAlarm) await WakeAlarm.completeMission(alarmId);
}

export function addAlarmListener(cb: (alarmId: string) => void): () => void {
  const subs: { remove: () => void }[] = [];
  if (WakeAlarm) {
    subs.push(WakeAlarm.addListener('onAlarmEvent', (e) => e.type === 'ringing' && e.id && cb(e.id)));
  }
  if (Platform.OS !== 'web') {
    subs.push(
      Notifications.addNotificationResponseReceivedListener((r) => {
        const id = r.notification.request.content.data?.alarmId;
        if (typeof id === 'string') cb(id);
      }),
    );
  }
  return () => subs.forEach((s) => s.remove());
}
