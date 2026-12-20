export type AuthorizationStatus = 'authorized' | 'denied' | 'notDetermined' | 'unavailable';

export interface Capabilities {
  platform: 'ios' | 'android' | 'web';
  /** iOS 26+ system alarms */
  alarmKit: boolean;
  /** The alarm can fire at the exact minute */
  exactAlarms: boolean;
}

export interface AlarmSpec {
  id: string;
  hour: number;
  minute: number;
  /** 0 = Sunday ... 6 = Saturday. Empty = one time. */
  weekdays: number[];
  title: string;
  missionLabel: string;
}

export type AlarmEvent = { type: 'ringing' | 'stopped'; id: string | null };

export type WakeAlarmModuleEvents = {
  onAlarmEvent: (event: AlarmEvent) => void;
};
