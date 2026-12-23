# CoinEasy Knowledge Farm Phase 1

Phase 1 turns the EasyGo client into CoinEasy's Knowledge Farm home, a
Duolingo-style Web3 University path, and an Explore hub for the live CoinEasy
web systems.

## What ships in the app

- Home is the living Knowledge Farm (`지식 농장`) with one hero farm scene and a
  HUD for 연속, XP, and 씨앗.
- Empty plots or **심기** send the learner into a University quiz when 씨앗 or
  XP are missing. Completing the quiz returns them to the farm.
- Learn is a vertical path with one active lesson card, completed checks, and
  locked steps, plus hearts and 연속.
- Explore opens CoinEasy University, 3D Social Village, Insights, Narrative TV,
  EasyTree, Passport, and World in an in-app WebView.
- XP and 씨앗 stay off-chain, non-purchasable, non-transferable, and
  non-redeemable.
- Crop, building, and node 3D stills stay in place until the 4-stage crop
  review sheet is approved.

## Store submission prerequisites

CoinEasy still needs to supply its own production credentials. This repository
does not contain Apple or Google secrets.

1. Apple Developer account owned by CoinEasy, with App Store Connect access for
   bundle identifier `com.coineasy.coineasysocial`.
2. Replace the `COINEASY_APPLE_ID`, `COINEASY_ASC_APP_ID`, and
   `COINEASY_APPLE_TEAM_ID` placeholders in `eas.json`, or submit with EAS
   credentials stored outside git.
3. Google Play Console app for package `com.coineasy.coineasy`.
4. Place the Play service-account JSON at
   `credentials/google-play-service-account.json` (gitignored) or configure the
   equivalent EAS credential.
5. Production HTTPS backend URL and the matching `/support` page.
6. Privy allowlist confirmation for the existing iOS/Android identifiers and
   `coineasyapp` scheme.
7. Keep `EXPO_PUBLIC_INK_GASLESS_ENABLED=false` until Sepolia relayer QA is
   complete. Ink check-ins and soulbound badges never mint purchasable value.

## Internal phone testing after merge

The Expo project is already linked: `owner` is `coineasy`, slug is `easygo`,
and `extra.eas.projectId` is `2297c440-2ab1-46d8-8c60-29e74977ed9f`. This
repository still does not contain Apple, Google, or Expo login secrets. EAS
CLI in this environment is not logged in.

Knowledge Farm internal candidates use app version `2.0.3`, iOS build `116`,
and Android `versionCode` `66`. iOS stays on bundle identifier
`com.coineasy.coineasysocial`. Android stays on package
`com.coineasy.coineasy`. Store icons are `assets/app_icon_1024.png` and
`assets/adaptive_icon_foreground.png`.

After `cursor/knowledge-farm-phase1-b1bf` is merged into `master`, log in on a
machine that already has CoinEasy Apple, Google Play, and Expo access:

```bash
eas login
eas build --platform ios --profile testflight --auto-submit
eas build --platform android --profile internal --auto-submit
```

The iOS `testflight` profile builds an Internal Only TestFlight IPA against the
staging / preview environment. The Android `internal` profile builds a Play
Internal Testing AAB on the same staging / preview environment. `preview`
remains available for a sideloadable Android APK:

```bash
eas build --platform android --profile preview
```

Before those builds can succeed, CoinEasy still needs:

1. Apple Developer / App Store Connect access for `com.coineasy.coineasysocial`,
   with EAS iOS credentials already stored or an interactive Apple login.
2. Replacement of the `COINEASY_APPLE_ID`, `COINEASY_ASC_APP_ID`, and
   `COINEASY_APPLE_TEAM_ID` placeholders in `eas.json`, or equivalent EAS
   credentials stored outside git.
3. A Google Play Console app for `com.coineasy.coineasy`, Internal Testing
   enabled, and a Play service-account JSON at
   `credentials/google-play-service-account.json` or the matching EAS
   credential.
4. EAS `preview` environment values for the staging HTTPS backend, support
   URL, and versioned legal URLs. Knowledge Farm routes must be deployed on
   that staging backend before farm progress can sync.
5. Privy allowlist confirmation for the existing iOS/Android identifiers and
   the `coineasyapp` scheme.

Jaden can install the iOS build from TestFlight after Apple processing, and
the Android build from the Play Internal Testing opt-in link after the draft
internal release is rolled out in Play Console.

## Production commands

```bash
eas build --platform ios --profile production
eas build --platform android --profile production
eas submit --platform ios --profile production
eas submit --platform android --profile production
```

