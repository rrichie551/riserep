jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-purchases', () => ({
  __esModule: true,
  default: {
    configure: jest.fn(),
    getCustomerInfo: jest.fn(),
    getOfferings: jest.fn(),
    purchasePackage: jest.fn(),
    restorePurchases: jest.fn(),
    addCustomerInfoUpdateListener: jest.fn(),
    removeCustomerInfoUpdateListener: jest.fn(),
  },
}));
jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn(async () => 'file://card.png') }));
jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(async () => {}),
  createAudioPlayer: jest.fn(() => ({ play: jest.fn(), pause: jest.fn(), remove: jest.fn(), loop: false, volume: 1 })),
}));
jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  SchedulableTriggerInputTypes: { DAILY: 'daily', WEEKLY: 'weekly', DATE: 'date', TIME_INTERVAL: 'timeInterval' },
}));
jest.mock('expo-camera', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    CameraView: (p) => React.createElement(View, { testID: 'camera-view', ...p }),
    useCameraPermissions: () => [{ granted: true, canAskAgain: true }, jest.fn(async () => ({ granted: true }))],
  };
});
jest.mock('expo-store-review', () => ({ isAvailableAsync: jest.fn(async () => false), requestReview: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(async () => true), shareAsync: jest.fn(async () => {}) }));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => {}),
  notificationAsync: jest.fn(async () => {}),
  ImpactFeedbackStyle: { Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('./modules/wake-alarm', () => ({
  __esModule: true,
  default: {
    getCapabilities: () => ({ platform: 'ios', alarmKit: true, exactAlarms: true }),
    getAuthorizationStatus: jest.fn(async () => 'authorized'),
    requestAuthorization: jest.fn(async () => 'authorized'),
    scheduleAlarm: jest.fn(async () => {}),
    scheduleTestAlarm: jest.fn(async () => {}),
    cancelAlarm: jest.fn(async () => {}),
    cancelAll: jest.fn(async () => {}),
    getPendingMission: jest.fn(async () => null),
    completeMission: jest.fn(async () => {}),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));
jest.mock('./modules/pose-camera', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    PoseCameraView: (p) => {
      global.__lastPoseProps = p;
      return React.createElement(View, { testID: 'pose-camera' });
    },
  };
});
