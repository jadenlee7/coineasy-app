# CoinEasy Knowledge Farm

CoinEasy is a Duolingo-style Web3 University with a living Knowledge Farm
(`지식 농장`) home. The Expo / React Native client keeps Privy authentication,
the community feed, and the server-backed Orange ledger, while Phase 1 makes
learning and farm growth the main loop. Knowledge XP and Seeds stay off-chain,
non-purchasable, non-transferable, and non-redeemable. The API lives in
[`backend/`](./backend/README.md). See
[`docs/KNOWLEDGE_FARM_PHASE1.md`](./docs/KNOWLEDGE_FARM_PHASE1.md) for store
submission prerequisites.

## Local setup

```bash
npm install
cp .env.example .env
npm run preflight
npm start
```

Required public mobile configuration:

```env
EXPO_PUBLIC_PRIVY_APP_ID=your-privy-app-id
EXPO_PUBLIC_PRIVY_CLIENT_ID=your-privy-mobile-client-id
EXPO_PUBLIC_BACKEND_URL=http://localhost:3000
EXPO_PUBLIC_EASYGO_SUPPORT_URL=https://your-public-support-page.example.invalid/support
```

The app can boot and authenticate with only the Privy identifiers. Feed,
profile, notifications, and Orange mutations require a reachable EasyGo
backend URL. See [`backend/.env.example`](./backend/.env.example) for private
server configuration; never place server secrets in the Expo `.env` file.

The current local `.env` has both Privy identifiers but no backend URL, so
`npm run preflight` reports disconnected-API and support-URL warnings. For
staging, use `npm run preflight:staging`; it fails until HTTPS backend and
official public support URLs are configured. The example value above is
deliberately invalid and must never be used for a release.
The Privy mobile client must allow both native identifiers—iOS
`com.coineasy.coineasysocial` and Android `com.coineasy.coineasy`—plus the
`coineasyapp` URL scheme.

## Commands

```bash
npm start       # Expo dev client
npm run ios     # native iOS run
npm run android # native Android run
npm run preflight         # local config check
npm run preflight:staging # staging config gate
npm run test:preflight    # config-check unit tests
npm run appstore:bundle-check -- <ios-bundle> # stop-ship legacy marker scan
```

Internal TestFlight and Play Internal Testing commands live in
[`docs/KNOWLEDGE_FARM_PHASE1.md`](./docs/KNOWLEDGE_FARM_PHASE1.md). After this
branch is merged, Jaden can ship the phone-test binaries with
`eas build --platform ios --profile testflight --auto-submit` and
`eas build --platform android --profile internal --auto-submit`.

Settings always shows `contact@coineasy.xyz` as the EasyGo support email and
opens the public support page configured by `EXPO_PUBLIC_EASYGO_SUPPORT_URL`.
Staging and production preflight reject missing, HTTP, local/private,
placeholder, credential-bearing, query-bearing, fragment-bearing,
nonstandard-port, or non-`/support` URLs. Production additionally requires the
support URL to equal the configured backend origin plus `/support`. The backend
serves the static, tracker-free page at that path; configure the exact deployed
HTTPS URL only after it is reachable and approved. A local build may omit the
page URL and receives a warning instead.

The project uses `tailwind-rn` for existing presentation styles. The legacy
social-service shim and its mobile polyfills have been removed; identity is
owned by Privy and application data is owned by the EasyGo API.
