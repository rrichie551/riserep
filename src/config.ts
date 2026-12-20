import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

export const CONFIG = {
  appName: 'RiseRep',
  /** RevenueCat public SDK keys. Empty = mock store (dev, web previews, tests). */
  revenueCatIosKey: process.env.EXPO_PUBLIC_RC_IOS_KEY ?? extra.rcIosKey ?? '',
  revenueCatAndroidKey: process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? extra.rcAndroidKey ?? '',
  /**
   * 'hard' = alarms need Pro (trial or paid) after onboarding, like the apps in the research.
   * 'freemium' = one push-up alarm stays free.
   */
  paywallMode: (process.env.EXPO_PUBLIC_PAYWALL_MODE as 'hard' | 'freemium' | undefined) ?? 'hard',
  privacyUrl: 'https://riserep.app/privacy.html',
  termsUrl: 'https://riserep.app/terms.html',
  supportEmail: 'support@riserep.app',
  appStoreUrl: 'https://apps.apple.com/app/riserep',
};
