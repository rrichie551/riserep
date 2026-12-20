# RiseRep launch content: what's here and what's left

Everything for the RiseRep store listings, zero-budget marketing and website. All copy uses plain words and no em dashes. Tactics are tied to the Starter Story videos they came from (marked like [V46 Early]); my own additions are marked [Suggestion]. Revenue and view numbers from the videos are the founders' own claims.

## Files

### store/
| File | What it is |
|---|---|
| `store/app-store-listing.md` | App Store name, subtitle, promotional text, keywords, description, What's New, category pick, age rating answers, App Privacy label answers, Info.plist permission strings, App Review notes |
| `store/google-play-listing.md` | Play name, short and full description, category and tags, IARC content rating answers, Data safety answers, exact alarm / full-screen intent / foreground service declarations with paste-ready text, manifest permission plan, other Play Console items |
| `store/screenshot-captions.md` | 6 screenshot headlines and subheads in order, design notes, Play feature graphic tagline, app preview video storyboard |

### marketing/
| File | What it is |
|---|---|
| `marketing/launch-plan.md` | 30-day $0 plan: accounts to create, content pillars, daily cadence, week by week tasks, creator sourcing, free tracking setup and spike method, ASO iteration, SEO and build-in-public summary, onboarding, paywall, exit offer, A/B tests, review prompt timing, Day 30 goals |
| `marketing/tiktok-scripts.md` | 25 short video scripts and 10 slideshow scripts, each with hook, shots, on-screen text, caption, hashtags and the pinned CTA comment |
| `marketing/creator-outreach.md` | DM and email templates (first touch + 2 follow-ups), revenue-share offer sheet, tracking setup with offer codes and campaign links, one-page creator brief, creator tracking sheet columns |
| `marketing/seo-plan.md` | SEO setup, 15 article titles, 2 full articles (about 950 words each), free wake-up time calculator spec |
| `marketing/build-in-public.md` | 14 X posts and 5 Reddit drafts with community rules cautions |
| `marketing/README.md` | This file |

### landing/
| File | What it is |
|---|---|
| `landing/index.html` | Single-file responsive landing page (inline CSS, no external scripts or fonts, 320px to 1920px): hero, how it works, missions, Wake Squad, privacy, pricing, FAQ, footer. Open Graph and schema tags included. |
| `landing/privacy.html` | Privacy policy template |
| `landing/terms.html` | Terms of use template with Apple-required auto-renewing subscription terms and the Apple Standard EULA link |
| `landing/support.html` | Support page and FAQ (also the App Store Support URL) |
| `landing/assets/` | Empty. Put `hero.png` and `og.png` here. |

### scripts/
| File | What it is |
|---|---|
| `scripts/check_counts.py` | Measures every limited store field, writes the real count next to it, checks the keywords field (no spaces, no repeats of name or subtitle words) and flags em dashes. Run `python3 scripts/check_counts.py store/app-store-listing.md store/google-play-listing.md` after any edit. |

## What the founder still has to fill in

**Must do before submitting:**
1. **Domain.** riserep.app is a placeholder and isn't bought yet. Buy it (or another), then search all files for `riserep.app` and replace.
2. **LLC name and address.** Replace `[Your LLC name]`, `[Registered address]` and `[County]` in privacy.html, terms.html, support.html and the landing page footer.
3. **Support email.** `support@riserep.app` is a placeholder. Set up the mailbox (most domain registrars include free email forwarding) or swap in a real address everywhere.
4. **Store links.** Replace `#appstore` and `#playstore` in index.html with the real links, with campaign tags (`ct=website` for iOS, `utm_source=website` for Play). Swap the text badges for Apple's and Google's official badge artwork.
5. **Images.** Add `landing/assets/hero.png` (phone screen, about 1170 x 2532) and `landing/assets/og.png` (1200 x 630). After the domain is live, change `og:image` and `twitter:image` to the full address (`https://yourdomain/assets/og.png`); social sites need an absolute URL.
6. **Dates.** "Last updated" on the legal pages and `[Year]` in footers (the landing page footer says 2026; update it if you launch in 2027).
7. **Build-specific bracketed text.** Settings paths (Demo mode, RiseRep ID, About), what the system Stop button does on iOS, the streak rule, the lost stop-code backup, the hosting provider name.
8. **Legal review.** The three legal pages are templates, not legal advice. Read them against the final build and consider a lawyer review, especially before working with bigger creators or targeting the EU or UK.

**Assumptions to check against the final build (they affect store forms and copy):**
- Pose detection and code scanning are fully on-device and no camera data is saved or sent. If that changes, the privacy label, Data safety form, landing page and policy all change.
- No analytics, crash, ads or attribution SDK. Adding Mixpanel, PostHog, Firebase, Sentry or similar changes the App Privacy and Data safety answers.
- RevenueCat with its anonymous app user ID is the only third-party service. Follow RevenueCat's current App Privacy and Data safety guides; they may ask you to declare an identifier.
- iOS minimum version is 26 (AlarmKit). The landing page says "iOS 26 or later".
- AlarmKit alarms show on the Lock Screen and ring with the app closed (as the copy says). Test with Silent mode and Focus on, and only mention those in copy once you've confirmed the behavior.
- The FAQ and scripts say half reps and head bobs don't count. Film only cheats the real model rejects.
- Proof cards contain stats only (time, mission, reps, streak), no camera image.
- The app sends a local reminder 1 day before the free trial ends (the paywall copy and support page promise this).
- Android uses `USE_EXACT_ALARM` and a `systemExempted` foreground service while ringing. If your build uses `mediaPlayback` instead, change the Play declaration text.
- Lifetime at $59.99 is shown only once as an exit offer. If it also appears elsewhere, don't call it "one-time".
- Google Play: if your developer account is a personal account created after November 2023, you need a 12-tester, 14-day closed test before production. Organization accounts don't.

**Choices I made that you may want to change:**
- Subtitle "No Snooze Wake Up Missions" (backups listed).
- "early" is not in the keywords field, because it is also another app's name.
- Primary category Health & Fitness, secondary Lifestyle.
- Creator revenue share starts at 40% of net revenue for 12 months, with a view bonus only after revenue passes [$2,000] a month. The bracketed amounts are yours to set.
- Day 30 targets in launch-plan.md are goals, not forecasts.
