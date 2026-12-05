# ProductHub — Week 5

A React Native + TypeScript + Expo training project covering REST API integration and token-based authentication.

## Features
- Login against DummyJSON test authentication API.
- Access token and refresh token are received from the API.
- Native token storage uses Expo SecureStore (iOS Keychain / Android Keystore-backed storage).
- Web demo stores the token in memory only; it is not persisted in browser storage.
- Axios request interceptor adds `Authorization: Bearer <token>` automatically.
- Axios response interceptor clears local session data after HTTP 401.
- Authenticated `/auth/me` request restores the session.
- Products list from REST API with loading, error, retry, pull-to-refresh and local search states.
- Logout clears stored tokens.

## Run

Use Node.js 20.19+ or a compatible Node 22 release. The original training machine may have an older Node 22 minor version; if Expo reports an engine warning, upgrade Node to 22.13+ before troubleshooting Expo packages.

```bash
npm install
npx expo install --fix
npx expo start
```

For browser testing:

```bash
npx expo start --web
```

## Demo credentials

- Username: `emilys`
- Password: `emilyspass`

These are public DummyJSON test credentials, not a real account. The API is for learning and must not be used as a production identity provider.

## Project structure

```text
App.tsx
src/
  api/http.ts
  auth/                 # reserved for the next architecture iteration
  components/PrimaryButton.tsx
  models/auth.ts
  models/product.ts
  screens/LoginScreen.tsx
  screens/HomeScreen.tsx
  services/authService.ts
  services/productService.ts
  storage/tokenStorage.ts
```

## Important security note

Never store passwords in the app. Native platforms use SecureStore for tokens. The web fallback is intentionally memory-only and is suitable only for this training demo. Do not log access tokens or place production secrets in the client bundle. Production authentication must be backed by a real backend with server-side authorization and token revocation/expiry policies.
