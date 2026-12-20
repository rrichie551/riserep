# RiseRep: App Store listing (iOS)

Everything here is ready to paste into App Store Connect. Character counts are measured by `scripts/check_counts.py` (run `python3 scripts/check_counts.py store/app-store-listing.md` after any edit). Placeholders that the founder must replace are written in **[BRACKETS]**.

Apple limits used: name 30, subtitle 30, promotional text 170, description 4000, keywords 100 bytes, What's New 4000.

---

## 1. App name

<!-- field: app-name | max: 30 -->
```text
RiseRep: Push-Up Alarm Clock
```
Characters: 28 / 30 (characters, checked by scripts/check_counts.py) OK
Why: the name is the strongest ranking field. "push up alarm" and "alarm clock" are the exact phrases people type. Apple splits "Push-Up" into "push" and "up", and the keyword field adds "pushup" for people who type it as one word.

## 2. Subtitle

<!-- field: subtitle | max: 30 -->
```text
No Snooze Wake Up Missions
```
Characters: 26 / 30 (characters, checked by scripts/check_counts.py) OK

Backup subtitles to try in later versions (one change per release so you can see what moved):
- `Wake Up With Squats & QR Scan` (29)
- `Get Up. Do Reps. Stop Snoozing` (30)

## 3. Promotional text

Can be changed any time without a new build. Use it for seasonal hooks (New Year, back to school, summer 5am club).

<!-- field: promo-text | max: 170 -->
```text
New year, new mornings. Pick a mission, beat the snooze, and send your Wake Squad proof you were up on time. Try the yearly plan free for 3 days.
```
Characters: 145 / 170 (characters, checked by scripts/check_counts.py) OK

## 4. Keywords field

Rules followed: comma separated, no spaces, no words already in the name or subtitle (Apple already indexes those), no competitor names. "early" is left out on purpose because it is also the name of another app in this space and could get the listing rejected or flagged; the blog can still target "how to wake up early".

<!-- field: keywords | max: 100 -->
```text
pushup,squat,jumping,jacks,qr,barcode,scan,morning,routine,loud,heavy,sleeper,workout,habit,streak
```
Characters: 98 / 100 (bytes, checked by scripts/check_counts.py) OK

Words already covered by name and subtitle: riserep, push, up, alarm, clock, no, snooze, wake, missions.

Next keywords to rotate in once you see which ones bring installs (App Store Connect > App Analytics > Sources, and Apple Search Ads keyword popularity scores, which you can see while setting up a campaign in the Search Ads dashboard; you never have to launch or pay for it): discipline, accountability, riser, exercise, fitness, motivation, gym, student, college.

## 5. Description

<!-- field: description | max: 4000 -->
```text
Your snooze button just got fired.

RiseRep is a real alarm clock that won't stop until you finish a wake-up mission. Do push-ups, squats or jumping jacks in front of your camera, or walk to the QR code you stuck in the bathroom and scan it. By the time the alarm goes quiet, you are actually up.

HOW IT WORKS
1. Set your alarm and pick a mission.
2. When it rings, prop your phone up and start moving.
3. RiseRep counts every rep with on-device pose detection. Hit your number and the alarm turns off.

PICK YOUR MISSION
• Push-ups: the classic. Choose 5, 10, 20 or more.
• Squats: easy on the wrists, still gets your blood moving.
• Jumping jacks: the fastest way from groggy to awake.
• Scan to stop: stick any QR code or barcode far from your bed, like the bathroom mirror or the coffee machine. You have to walk there to turn the alarm off.
• Random: can't plan your way out of it. RiseRep picks the mission each morning.

A REAL ALARM, NOT A REMINDER
RiseRep uses the alarm system built into iOS (AlarmKit), so your alarm rings on time from the Lock Screen like the Clock app does, even when RiseRep is closed.

YOUR WAKE SQUAD
After every mission, RiseRep makes a proof card with your wake-up time, your reps and your streak. Send it to the friend who keeps you honest, your partner, your roommate or your group chat. Or post it. Mornings are easier when someone is expecting your proof.

STREAKS AND A WEEKLY WAKE-UP SCORE
Every on-time morning grows your streak. Each week you get a wake-up score so you can see if you are really getting better, not just feeling like it.

PRIVATE BY DESIGN
• Camera frames are processed on your iPhone and are never uploaded.
• No account needed. No sign-up, no email.
• No ads.

WHO IT'S FOR
Heavy sleepers. Serial snoozers. Students with 8am classes. Anyone trying to join the 5am club, hit the gym before work, or just stop being late.

A NOTE ON SAFETY
Move at your own pace and pick a rep count that suits you. If you have an injury or a health condition, check with your doctor first, or use Scan to stop instead of an exercise mission.

SUBSCRIPTION
Your first 3 mornings are free with every feature. After that, alarms need RiseRep Pro.
• Yearly: $29.99 per year, with a 3-day free trial.
• Monthly: $7.99 per month.
• Lifetime: $59.99 once.
Prices are in US dollars and may differ in your country.

Payment is charged to your Apple Account when you confirm the purchase, or when the free trial ends. Subscriptions renew automatically unless you turn off auto-renew at least 24 hours before the end of the current period. Your account is charged for renewal within 24 hours before the end of the current period. You can manage or cancel your subscription in your Apple Account settings after purchase. Any unused part of a free trial ends when you buy a subscription.

Terms of Use (Apple standard EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Privacy Policy: [https://riserep.app/privacy]
Support: [support@riserep.app]

Get up. Do the reps. Own the morning.
```
Characters: 2979 / 4000 (characters, checked by scripts/check_counts.py) OK

## 6. What's New (version 1.0)

<!-- field: whats-new | max: 4000 -->
```text
Hello, mornings. This is the first version of RiseRep.
• Real alarms that ring from the Lock Screen
• Push-up, squat and jumping jack missions with on-device rep counting
• Scan to stop: walk to your QR code or barcode to turn the alarm off
• Random mission mode
• Wake Squad proof cards to send to a friend
• Streaks and a weekly wake-up score
Tell us what to build next: [support@riserep.app]
```
Characters: 394 / 4000 (characters, checked by scripts/check_counts.py) OK

Template for later updates (keep it human, one line of personality, then the list):
> "Fewer excuses, more reps. This update adds [feature] and fixes [bug]. Thanks to everyone who sent proof cards this week."

## 7. Category

- **Primary: Health & Fitness (recommended).** The mission is exercise, the audience is the discipline, gym and 5am crowd, and the app sits next to habit and workout apps that this audience already browses. It also fits the screenshots (people doing reps), so the listing feels consistent.
- **Secondary: Lifestyle.**
- Option to test later: if you rank for "alarm clock" but stay buried in the Health & Fitness charts, move primary to Lifestyle for one month and compare category ranking and browse installs. A category change goes out with a new version.

## 8. Age rating questionnaire (Apple)

Apple's current questionnaire has ratings 4+, 9+, 13+, 16+ and 18+. Suggested answers, assuming the build has no chat, no in-app feed of other people's content and no web browser:

| Question area | Answer |
|---|---|
| Cartoon or fantasy violence | None |
| Realistic violence | None |
| Prolonged graphic or sadistic violence | None |
| Profanity or crude humor | None (the cheeky tone has no swearing; keep it that way in the app) |
| Mature or suggestive themes | None |
| Horror or fear themes | None |
| Medical or treatment information | None (the safety note is general advice, not medical information) |
| Alcohol, tobacco or drug use or references | None |
| Simulated gambling | None |
| Sexual content or nudity | None |
| Contests | None |
| Unrestricted web access | No |
| User-generated content, messaging or social features inside the app | No. Proof cards are shared through the iOS share sheet to an app the user picks. If you later add an in-app feed or friend chat, change this answer. |
| Parental controls / age assurance | Not applicable |
| Health or wellness topics (if asked) | Mild: exercise missions. Not medical advice. |

Expected result: **4+**. The app is not designed for children and does not collect data from anyone.

## 9. App Privacy ("nutrition label")

Assumptions behind these answers. Check every one against the final build before you submit:
1. Pose detection runs fully on the device (Apple Vision or a bundled model). No camera frame, image, video or pose data ever leaves the phone. Apple only counts data as "collected" when it is sent off the device, so on-device camera use is not declared.
2. No account, no email, no name.
3. RevenueCat handles purchases with its anonymous app user ID and receives purchase and subscription status from Apple.
4. No analytics, ad, crash-reporting or attribution SDK. **If you add Mixpanel, PostHog, Firebase, Sentry or an attribution tool, these answers change**: add Usage Data and/or Diagnostics and re-check the tracking question.
5. Proof cards are made on the device and contain stats only (time, reps, streak), no camera image. If the user shares one, it goes through iOS to an app they choose; RiseRep does not receive it.
6. Alarms, streaks and scores are stored only on the device.

| Data type | Collected? | Linked to the user? | Used for tracking? | Purpose |
|---|---|---|---|---|
| Purchases > Purchase History | Yes, via RevenueCat | Tied only to an anonymous app user ID, no identity. If unsure, "Linked to you" is the safer answer. | No | App Functionality (checking if a subscription is active) |
| Identifiers > User ID | Only if you set your own app user ID in RevenueCat. Follow RevenueCat's current App Privacy guide for the anonymous ID. | Same as above | No | App Functionality |
| Contact info, Health & Fitness, Location, Contacts, Photos or Videos, Audio, Browsing, Search, Sensitive info | No | | | |
| Usage Data, Diagnostics | No (only true with assumption 4) | | | |

"Data used to track you": **None**. No App Tracking Transparency prompt is needed unless you add a tracking SDK.

Permission strings for Info.plist (plain words; Apple reads these):
- `NSCameraUsageDescription`: "RiseRep uses the camera to count your reps during a wake-up mission and to scan your stop code. Video is processed on your iPhone and is never uploaded or saved."
- `NSAlarmKitUsageDescription`: "RiseRep schedules your alarms so they ring on time, even when the app is closed."

## 10. Notes for App Review

Paste into App Store Connect > App Review Information > Notes. Fill in the bracketed parts once the build is final.

```text
Thanks for reviewing RiseRep.

WHAT IT DOES
RiseRep is an alarm clock. Alarms are scheduled with AlarmKit (iOS 26). When an alarm rings, the user opens RiseRep and completes a "mission" to stop it: push-ups, squats or jumping jacks counted by on-device pose detection, or scanning a QR code or barcode the user registered earlier.

NO LOGIN
There is no account. No demo credentials are needed.

SUBSCRIPTION
After onboarding there is a paywall (yearly with a 3-day free trial, monthly, or lifetime) with a visible "Try 3 free mornings first" button, so you can test everything without buying. You can also subscribe with a sandbox account. Restore Purchases is on the paywall and in Settings. Links to our Terms of Use (Apple standard EULA) and Privacy Policy are on the paywall and in Settings.

FASTEST WAY TO TEST (DEMO MODE)
1. Finish onboarding and tap "Try 3 free mornings first" (or start the trial with your sandbox account).
2. Open Settings (gear icon) and tap "Ring a test alarm in 10 seconds".
3. Lock the phone and wait. The alarm rings on the Lock Screen through AlarmKit. Tap "Start mission" to open the rep counter.
4. Open RiseRep from the alarm and complete the mission:
   - Exercise missions: place the phone about 1.5 to 2 meters away with your upper body in frame and do 3 reps. The counter goes up on each rep. If you can't exercise during review, Demo mode shows a "Simulate reps" button (it only exists in Demo mode).
   - Scan to stop: in Demo mode the app accepts any barcode or QR code, for example the barcode on a product box or a QR code shown on another screen.
5. When the mission is complete the alarm stops and a proof card appears. Sharing it uses the standard iOS share sheet.
[Describe what happens if the user taps the system Stop button on the AlarmKit alert, so the reviewer is not surprised.]

CAMERA AND PRIVACY
Camera frames are analyzed on the device only, in memory, to count reps or read a code. No images, video or pose data are saved or sent anywhere. The app has no analytics or advertising SDKs. RevenueCat is used only to check subscription status.

SAFETY
Users choose their own rep count, can always pick Scan to stop instead of exercise, and see a short safety note during onboarding.

Contact: [founder name], [support@riserep.app]
```

Common rejection reasons for this kind of app, and how this listing handles them:
- Guideline 3.1.2 (subscriptions): price, length, auto-renew terms, Terms and Privacy links are in the description. They must also be on the paywall itself.
- Guideline 2.1 (reviewer can't test): demo mode and "Ring in 1 minute" solve this. Attach a short screen recording of a full alarm and mission if Review asks a question.
- Guideline 5.1.1 (camera purpose): the permission string says what the camera is for and that nothing is uploaded.
- Guideline 2.3 (metadata): no other app names, no "#1", no claims you can't prove (like "guaranteed to wake you up").
