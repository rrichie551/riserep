import { NativeModule, requireOptionalNativeModule } from 'expo';

import { AlarmSpec, AuthorizationStatus, Capabilities, WakeAlarmModuleEvents } from './WakeAlarm.types';

declare class WakeAlarmModule extends NativeModule<WakeAlarmModuleEvents> {
  getCapabilities(): Capabilities;
  getAuthorizationStatus(): Promise<AuthorizationStatus>;
  requestAuthorization(): Promise<AuthorizationStatus>;
  scheduleAlarm(spec: AlarmSpec): Promise<void>;
  scheduleTestAlarm(seconds: number, title: string): Promise<void>;
  cancelAlarm(id: string): Promise<void>;
  cancelAll(): Promise<void>;
  getPendingMission(): Promise<string | null>;
  completeMission(id: string): Promise<void>;
}

// Optional so the app still runs in Expo Go / tests, where the module isn't compiled in.
export default requireOptionalNativeModule<WakeAlarmModule>('WakeAlarm');
