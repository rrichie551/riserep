import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

export const CONFIG = {
  appName: 'RiseRep',
  /** RevenueCat public SDK keys. Empty = mock store (dev, web previews, tests). */
  revenueCatIosKey: process.env.EXPO_PUBLIC_RC_IOS_KEY ?? extra.rcIosKey ?? '',
  revenueCatAndroidKey: process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? extra.rcAndroidKey ?? '',
  privacyUrl: 'https://riserep.app/privacy.html',
  termsUrl: 'https://riserep.app/terms.html',
  supportEmail: 'support@riserep.app',
  appStoreUrl: 'https://apps.apple.com/app/riserep',
};
