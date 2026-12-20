# RiseRep launch checklist: the steps that happen in your own accounts

Everything else is built. These steps need your sign-ins, agreements or payment setup, so they're yours.

## 0. Decide two names (5 minutes)
- [ ] Bundle ID / package name. The code uses `com.riserep.app`. Change both in `app.json` now if you want your company's domain (for example `com.yourllc.riserep`). It can't change after the first upload.
- [ ] Domain. All copy uses `riserep.app` and `support@riserep.app` as placeholders. Check it's free, buy it (or another), then search-and-replace.

## 1. Apple (App Store Connect)
- [ ] **Agreements, Tax and Banking:** sign the Paid Apps agreement and add your LLC's bank and US tax form (W-9). Subscriptions can't be sold until this shows Active.
- [ ] **Create the app:** My Apps > + > New App. Name "RiseRep: Push-Up Alarm Clock", primary language English (U.S.), bundle ID from step 0, SKU `riserep-ios`.
- [ ] **Subscriptions:** create a subscription group "RiseRep Pro" with:
  - `riserep_pro_yearly`: 1 year, $29.99, introductory offer: 3 days free trial
  - `riserep_pro_monthly`: 1 month, $7.99
- [ ] **In-App Purchase:** `riserep_pro_lifetime`: non-consumable, $59.99
- [ ] **App Store Connect API key** (Users and Access > Integrations > In-App Purchase): create a key and upload it to RevenueCat.
- [ ] **App Privacy:** answer with `store/app-store-listing.md` (section "App Privacy").
- [ ] **Listing:** paste name, subtitle, promotional text, description, keywords from `store/app-store-listing.md`. Screenshots: `store/screenshots/ios-6.9in-1320x2868/` and `store/screenshots/ipad-13in-2064x2752/`.
- [ ] **Age rating, category (Health & Fitness), support URL, privacy policy URL** (host `landing/` first, see step 4).
- [ ] **Review notes:** paste the "App Review notes" section. Attach a short screen recording of a mission if Review asks.

## 2. Google Play Console
- [ ] **Payments profile** linked to your LLC (Setup > Payments profile) and **merchant account** for subscriptions.
- [ ] **Create app:** "RiseRep: Push-Up Alarm Clock", App, Free (with in-app purchases).
- [ ] **Subscriptions** (Monetize > Products > Subscriptions):
  - `riserep_pro_yearly` with base plan `yearly` ($29.99/year) and a 3-day free trial offer
  - `riserep_pro_monthly` with base plan `monthly` ($7.99/month)
- [ ] **One-time product:** `riserep_pro_lifetime` ($59.99)
- [ ] **Service account** for RevenueCat (Google Cloud > service account with Play Console financial access), JSON key uploaded to RevenueCat.
- [ ] **App content:** privacy policy URL, ads (none), Data safety, content rating, target audience, and the **exact alarm** and **full-screen intent** declarations. All answers are in `store/google-play-listing.md`.
- [ ] **Store listing:** copy from `store/google-play-listing.md`, phone screenshots from `store/screenshots/android-phone-1080x1920/`, tablet from `store/screenshots/android-tablet-1600x2560/`, feature graphic `store/screenshots/google-play/feature-graphic-1024x500.png`, icon `design/icon-512-play.png`.
- [ ] **Testing track:** if your developer account is a personal one created after Nov 2023, Play requires a closed test with 12 testers for 14 days before production. An organization (LLC) account doesn't.

## 3. RevenueCat (you already have an account)
- [ ] Create a project "RiseRep" with an App Store app (bundle ID) and a Play Store app (package name).
- [ ] Entitlement: identifier **`pro`**. Attach all three products on both stores.
- [ ] Offering **`default`** (mark Current) with packages: **`$rc_annual`** → yearly, **`$rc_monthly`** → monthly, **`$rc_lifetime`** → lifetime.
- [ ] Copy the two **public SDK keys** (`appl_...` and `goog_...`) and set them as build environment variables `EXPO_PUBLIC_RC_IOS_KEY` and `EXPO_PUBLIC_RC_ANDROID_KEY` (for EAS: `npx eas-cli env:create`). They're public keys, but keep them out of the repo anyway.
- [ ] Optional later: RevenueCat Web Billing uses your existing Stripe account if you want web checkout.

## 4. Website (free)
- [ ] Host `landing/` (Cloudflare Pages, Netlify or GitHub Pages are free). Fill in `[Your LLC name]` and the address in `privacy.html` and `terms.html`, and have them reviewed. Apple and Google both need the privacy policy URL live before review.

## 5. Build and submit
The simplest path is Expo's build service (free tier covers this) with your own Apple and Google logins:
```bash
npx eas-cli login                       # your Expo account (create one if you don't have it)
npx eas-cli build --platform all --profile production
npx eas-cli submit --platform ios       # asks for your Apple ID, uploads to App Store Connect
npx eas-cli submit --platform android   # uses a Play service-account key, uploads to the internal track
```
Then, in each console, attach the build to the version and press **Submit for review**. That last press is yours.

## 6. Before you press Submit: test on your own phones
CI builds and runs the app on the Android emulator and iOS simulators, but a real alarm must be checked on real devices:
- [ ] iPhone on iOS 26+: set an alarm 2 minutes out, lock the phone, switch on Silent mode. It should ring; "Stop" should bring it back a minute later; "Start mission" should open the camera mission.
- [ ] Android phone: same test with the screen off. It should wake the screen over the lock screen and keep ringing until the mission is done.
- [ ] Do 10 real push-ups, squats and jumping jacks and check the counts. Try a dim room.
- [ ] Buy the yearly trial with a sandbox / license-tester account and check "Restore".
