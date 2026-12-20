# RiseRep: Google Play listing (Android)

Ready to paste into Play Console. Counts are measured by `scripts/check_counts.py` (run `python3 scripts/check_counts.py store/google-play-listing.md` after any edit). Placeholders are in **[BRACKETS]**.

Play limits used: app name 30, short description 80, full description 4000.

Play metadata rules this copy follows: no ranking claims ("best", "#1"), no prices or "free" in the title, no other apps' names, no all-caps shouting, no fake reviews or testimonials, no emoji in the title.

---

## 1. App name

<!-- field: app-name | max: 30 -->
```text
RiseRep: Push-Up Alarm Clock
```
Characters: 28 / 30 (characters, checked by scripts/check_counts.py) OK

## 2. Short description

<!-- field: short-description | max: 80 -->
```text
The alarm clock that won't stop until you do push-ups, squats or scan a code.
```
Characters: 77 / 80 (characters, checked by scripts/check_counts.py) OK

Backup to test with Play's free store listing experiments (Store presence > Store listing experiments):
- `Your snooze button just got fired. Do push-ups or squats to stop the alarm.` (75 characters)

## 3. Full description

<!-- field: full-description | max: 4000 -->
```text
Your snooze button just got fired.

RiseRep is a real alarm clock that won't stop until you finish a wake-up mission. Do push-ups, squats or jumping jacks in front of your camera, or walk to the QR code you stuck in the bathroom and scan it. By the time the alarm goes quiet, you are actually up.

How it works
1. Set your alarm and pick a mission.
2. When it rings, prop your phone up and start moving.
3. RiseRep counts every rep with on-device pose detection. Hit your number and the alarm turns off.

Pick your mission
• Push-ups: the classic. Choose 5, 10, 20 or more.
• Squats: easy on the wrists, still gets your blood moving.
• Jumping jacks: the fastest way from groggy to awake.
• Scan to stop: stick any QR code or barcode far from your bed, like the bathroom mirror or the coffee machine. You have to walk there to turn the alarm off.
• Random: can't plan your way out of it. RiseRep picks the mission each morning.

A real alarm, not a reminder
RiseRep schedules exact alarms with Android's alarm system, so your alarm rings on time, shows full screen over the lock screen, and comes back after your phone restarts.

Your Wake Squad
After every mission, RiseRep makes a proof card with your wake-up time, your reps and your streak. Send it to the friend who keeps you honest, your partner, your roommate or your group chat. Or post it. Mornings are easier when someone is expecting your proof.

Streaks and a weekly wake-up score
Every on-time morning grows your streak. Each week you get a wake-up score so you can see if you are really getting better, not just feeling like it.

Private by design
• Camera frames are processed on your phone and are never uploaded.
• No account needed. No sign-up, no email.
• No ads.

Who it's for
Heavy sleepers. Serial snoozers. Students with 8am classes. Anyone trying to join the 5am club, hit the gym before work, or just stop being late.

A note on safety
Move at your own pace and pick a rep count that suits you. If you have an injury or a health condition, check with your doctor first, or use Scan to stop instead of an exercise mission.

Subscription
Your first 3 mornings are free with every feature. After that, alarms need RiseRep Pro.
• Yearly: $29.99 per year, with a 3-day free trial.
• Monthly: $7.99 per month.
• Lifetime: $59.99 once.
Prices are in US dollars and may differ in your country. Subscriptions renew automatically through Google Play until you cancel. You can cancel any time in the Play Store app under Payments and subscriptions. If you cancel during the free trial, you won't be charged.

Terms of Use: [https://riserep.app/terms]
Privacy Policy: [https://riserep.app/privacy]
Support: [support@riserep.app]

Get up. Do the reps. Own the morning.
```
Characters: 2671 / 4000 (characters, checked by scripts/check_counts.py) OK

## 4. Category and tags

- **App category: Health & Fitness** (same reasoning as iOS: exercise missions, discipline and gym audience).
- **Tags** (Play Console > Store presence > Store settings > Tags, up to 5). Tag names change over time, so pick the closest ones Play offers to: Alarm clock, Bodyweight workout / Home workout, Habit tracker, Fitness tracking, Productivity / Routine.
- Contact details on the store listing: email **[support@riserep.app]**, website **[https://riserep.app]**. Play requires an email; a phone number is optional (leave it out).

## 5. Content rating (IARC questionnaire)

Category to choose: **"All other app types"** (the non-game, utility style category; wording in Play Console may differ slightly).

| Question | Answer |
|---|---|
| Violence, blood, fear, horror | No |
| Sexuality, nudity | No |
| Language (profanity, crude humor) | No |
| Controlled substances (drugs, alcohol, tobacco) | No |
| Gambling or simulated gambling | No |
| Does the app let users interact or exchange content with each other? | No. Proof cards go out through Android's share sheet to an app the user picks; there is no in-app chat or feed. |
| Does the app share the user's current location with other users? | No |
| Does the app allow users to purchase digital goods? | Yes (subscriptions) |
| Is it a web browser or search engine? | No |
| Is it primarily a news or educational app? | No |

Expected result: **Everyone / PEGI 3** (with an "In-App Purchases" notice).

Target audience and content (App content > Target audience): only pick the age groups you actually market to. Recommended: **16-17 and 18 and over**. Do not select under-13 groups; that triggers the Families policy, which this app is not built for. Answer "No" to "Could your store listing unintentionally appeal to children?" as long as screenshots show teens and adults.

## 6. Data safety form

Same assumptions as iOS. Re-check if you add any SDK:
1. Pose detection and code scanning run fully on the device. Camera frames are processed in memory and never sent off the phone. Google does not count data that is processed only on the device as "collected".
2. No account, no name, no email.
3. RevenueCat checks subscription status using the Google Play purchase token and an anonymous app user ID.
4. No analytics, ad, crash or attribution SDK.

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | Yes |
| Is all collected data encrypted in transit? | Yes (RevenueCat uses HTTPS) |
| Do you provide a way for users to request that their data be deleted? | Yes: by email to [support@riserep.app] with the app user ID shown in Settings > Account ID [build this small screen]. |
| Data types collected | **Financial info > Purchase history**: collected, not shared, not processed ephemerally, required (the app needs it to unlock the subscription), purpose: App functionality. |
| | **App info and performance, App activity, Device or other IDs**: not collected, given assumption 4. If RevenueCat's current Play guide asks you to declare its anonymous ID, follow it. |
| Location, Personal info, Photos and videos, Audio, Health and fitness, Contacts, Calendar, Messages, Files, Web browsing | Not collected |
| Data shared with third parties | None. RevenueCat acts as a service provider for you, which Google does not count as sharing. |
| Security review badge | Skip for launch |

Data deletion URL: Play only requires one if users can create an account. RiseRep has no accounts, so it is not required. You can still link [https://riserep.app/support#delete].

## 7. Permission declarations Play will ask for

Android manifest plan (check against your final build):

```xml
<uses-permission android:name="android.permission.USE_EXACT_ALARM" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32" />
<uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_SYSTEM_EXEMPTED" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
```

Do **not** request `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`. Exact alarms set with `setAlarmClock()` already fire in Doze, and Play restricts that permission.

### 7a. Exact alarms (USE_EXACT_ALARM, with SCHEDULE_EXACT_ALARM for Android 12 and below)

Play Console > App content > Exact alarm permission. Choose the use case **Alarm clock**. Text to paste:

```text
RiseRep is an alarm clock app. Its core function is waking the user at the exact time they set. Every alarm the user creates is scheduled with AlarmManager.setAlarmClock() so it rings on time, including in Doze mode, and shows the system alarm icon in the status bar. Alarms are only scheduled when the user creates or turns on an alarm, and they are rescheduled after a reboot. Inexact alarms would ring late, which would break the app's main purpose.
```

Why both permissions: `USE_EXACT_ALARM` is granted at install on Android 13+ for apps whose core function is an alarm clock, so users can't accidentally block alarms. `SCHEDULE_EXACT_ALARM` with `maxSdkVersion="32"` covers Android 12 and 12L, where `USE_EXACT_ALARM` does not exist.

### 7b. Full-screen intent (USE_FULL_SCREEN_INTENT)

Play Console > App content > Full-screen intent permission. Choose **Alarms**. Text to paste:

```text
When a user's alarm goes off, RiseRep shows a full-screen alarm over the lock screen so the user can see and stop it, the same way the system Clock app does. The full-screen intent is only used for alarms the user set themselves, at the time they chose. It is never used for marketing, reminders or any other notification.
```

### 7c. Foreground service (only while the alarm is ringing)

Play Console > App content > Foreground service permissions. Type: **systemExempted** (Android lists alarm apps with exact alarm permission that keep an alarm going in the background as a valid use). If your build uses `mediaPlayback` for the ringing sound instead, declare that type and adjust the text. Text to paste:

```text
RiseRep starts a foreground service only while an alarm is ringing. The service keeps the alarm sound and vibration playing until the user completes their wake-up mission (exercise reps counted on camera, or scanning their stop code), and shows an ongoing notification the whole time. The service stops as soon as the mission is done or the alarm is stopped. Without it, the system could stop the alarm sound before the user is awake, which would break the app's core alarm function.
```

Play asks for a short video link for foreground service declarations. Record a 30 second screen capture: set alarm, lock phone, alarm rings full screen, ongoing notification visible, mission done, notification gone. Upload it as an unlisted YouTube video or a Google Drive link that anyone with the link can view.

### 7d. Camera (no Play form, but explain it everywhere)

Camera is not a Play declaration form, but reviewers check that it matches the Data safety form and that the user is told why. In-app explanation screen shown before the system prompt:

```text
RiseRep uses your camera only during a wake-up mission, to count your reps or scan your stop code. Video is processed on your phone and is never uploaded, saved or shared.
```

### 7e. Notifications

Ask for `POST_NOTIFICATIONS` during onboarding right after the user sets their first alarm, with one line: "Allow notifications so your alarm can show up even when your phone is locked." If denied, show a banner on the alarm list explaining that alarms may not show.

## 8. Other Play Console items

- **Ads**: "No, my app does not contain ads".
- **App access**: "All functionality is available without special access", then add instructions: there is no login; to test, finish onboarding, start the trial with a license-test account, then Settings > Demo mode > Ring in 1 minute [confirm path]. Add your Gmail as a license tester in Play Console > Settings > License testing so test purchases are free.
- **Government app / financial features / health**: No. For the Health apps declaration, choose the fitness or "physical activity" option only if Play asks; RiseRep does not read or write Health Connect data.
- **Testing requirement for new personal developer accounts**: if your Play account is a personal account created after November 2023, Google requires a closed test with at least 12 testers opted in for 14 days in a row before you can apply for production. If your account is an organization account (your LLC), this rule does not apply. Check which type you have before launch week. Recruiting 12+ testers is a free first community task (friends, r/SideProject, your build-in-public followers).
