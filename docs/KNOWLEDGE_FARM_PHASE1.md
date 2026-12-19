# CoinEasy Knowledge Farm Phase 1

Phase 1 turns the EasyGo client into CoinEasy's Knowledge Farm home, a
Duolingo-style Web3 University path, and an Explore hub for the live CoinEasy
web systems.

## What ships in the app

- Home is the living Knowledge Farm (`지식 농장`) with plots, growth stages,
  mascot, and a HUD for Daily Streak, Knowledge XP, and Seeds.
- Empty plots or **Plant / Build More** send the learner into a University quiz
  when Seeds or XP are missing. Completing the quiz returns them to the farm.
- Learn is a vertical path with locked, active, completed, and treasure-chest
  nodes, plus hearts and streak.
- Explore opens CoinEasy University, 3D Social Village, Insights, Narrative TV,
  EasyTree, Passport, and World in an in-app WebView.
- Knowledge XP and Seeds stay off-chain, non-purchasable, non-transferable, and
  non-redeemable.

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

## Production commands

```bash
eas build --platform ios --profile production
eas build --platform android --profile production
eas submit --platform ios --profile production
eas submit --platform android --profile production
```
