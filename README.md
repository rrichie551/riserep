# RiseRep

**Do push-ups to turn off your alarm.** RiseRep is a real alarm clock that only stops when you finish a wake-up mission on camera: push-ups, squats, jumping jacks, or walking to another room to scan a code. Reps are counted on the phone; no video is recorded or uploaded.

## What's in this repo

| Folder | What it is |
|---|---|
| `App.tsx`, `src/` | The app (Expo SDK 58, React Native, TypeScript) |
| `src/core/` | Pure logic: rep counting from body poses, alarm times, streaks, paywall maths. Fully unit-tested. |
| `modules/wake-alarm/` | Native alarms. iOS 26+: Apple **AlarmKit** (rings through silent mode and Focus, like the Clock app). Android: exact `setAlarmClock` alarms + a full-screen ringing service that only stops when the mission is done. Older iOS falls back to notifications. |
| `modules/pose-camera/` | Native camera view with on-device pose detection. iOS: Apple **Vision** body pose. Android: CameraX + Google **ML Kit** pose detection. Sends 13 joints to JS ~15 times a second. |
| `src/__tests__/` | 55 Jest tests (logic + screen flows) |
| `.maestro/` | End-to-end flows run on the Android emulator and iOS simulators in CI |
| `.github/workflows/` | CI: tests, layout checks on 9 screen sizes, store screenshots, Android emulator run, iOS simulator run |
| `store/` | App Store + Google Play listing copy, privacy answers, review notes, screenshot captions |
| `marketing/` | Zero-budget launch plan, 25 TikTok scripts + 10 slideshows, creator outreach, SEO, build-in-public posts |
| `landing/` | Landing page, privacy policy, terms, support (templates to review) |
| `design/` | Icon and splash sources (SVG) |

## Why Expo with two small native modules

One codebase ships to both stores (you have both developer accounts), while the two things that must be native are native: AlarmKit/AlarmManager for alarms that actually ring, and Vision/ML Kit for fast, private, on-device rep counting. A pure Swift app would need a second Kotlin app for Android.

## Run it

```bash
npm install
npm test            # 55 tests
npx tsc --noEmit    # typecheck
npx expo run:ios    # needs a Mac with Xcode 26
npx expo run:android
npx expo start --web   # quick UI preview (camera and alarms are stubbed on web)
```

Web preview states for screenshots: `/?shot=home`, `mission`, `squats`, `scan`, `success`, `paywall`, `offer`, `settings`, `locked`, `edit`, or an onboarding step (`snooze`, `goal`, `time`, `pick`, `plan`, `try`, `permissions`).

## Payments (RevenueCat)

Without keys the app uses a built-in test store so every flow can be tried. To go live, see `store/LAUNCH-CHECKLIST.md` for products, entitlement and where to put the keys (`EXPO_PUBLIC_RC_IOS_KEY`, `EXPO_PUBLIC_RC_ANDROID_KEY`).

Paywall mode is `hard` by default (alarms need a trial or purchase after onboarding, the model used by the apps in the research). Set `EXPO_PUBLIC_PAYWALL_MODE=freemium` to keep one free push-up alarm.

## How the anti-snooze works

- **iOS 26+:** the system alarm has two buttons. "Start mission" opens RiseRep straight into the mission. "Stop" without a finished mission re-arms the alarm one minute later. A backup alarm is also armed while the mission runs, so closing the app doesn't escape it.
- **Android:** the ringing service has no dismiss button and keeps ringing (up to 60 minutes) until the mission is done.
- Half reps, standing arm bends and impossibly fast reps don't count.
