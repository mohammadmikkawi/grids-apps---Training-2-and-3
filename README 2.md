# CampusCare – Week 4 Practical Training Project

A React Native + Expo + TypeScript mobile app for reporting and tracking campus issues.

## Implemented training topics
- Firebase Authentication and Cloud Firestore real-time reports.
- Device features: camera/photo library, GPS location, document selection.
- Feature-based architecture with services and repository layer.
- Jest + React Native Testing Library example tests.
- AsyncStorage cache for previously loaded reports (offline read fallback).
- EAS build profiles: development, preview, production.
- Firestore security rules starter file.

## 1. Requirements
- Node.js LTS and npm
- Expo Go on a phone, or Android Studio emulator
- A Firebase project

## 2. Install
```bash
npm install
cp .env.example .env
```

Open `.env` and replace every value with your Firebase Web App configuration.
In Firebase Console:
1. Create a project and register a Web App.
2. Enable Authentication > Email/Password.
3. Create a Cloud Firestore database.
4. Publish the rules from `firestore.rules`.

Run:
```bash
npx expo start
```
Scan the QR code with Expo Go. Camera, location and document selection should be tested on a physical device.

## 3. Firebase setup
The app reads the `EXPO_PUBLIC_FIREBASE_*` variables in `src/services/firebase.ts`.
Never put service-account private keys in a mobile app. The public Firebase client config is not a secret; access control belongs in Firebase Security Rules.

## 4. Run checks
```bash
npm run typecheck
npm test
```

## 5. EAS build
```bash
npx eas-cli login
npx eas-cli build:configure
```
Replace the placeholder `projectId` in `app.json` with the EAS project ID, then:
```bash
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile production --platform android
```

## 6. Main user flow
1. Register or sign in with email and password.
2. View reports in the Home tab. The list listens to Firestore snapshots.
3. Press “New report”, enter a title and description.
4. Optionally attach a photo, current GPS coordinates and a supporting document.
5. Submit. The report is saved to Firestore and appears in the live list.
6. If the network is unavailable, the app displays the last cached report list. Creating a report requires a network connection.

## Architecture
```text
src/
  components/       shared UI
  features/
    auth/           authentication UI and service
    reports/        report types, repository, screens and device helpers
  services/         Firebase initialization
  utils/            validation and cache helpers
```

## Notes / limitations
- Photo selection is implemented. Uploading binary images to Firebase Storage is intentionally left as a clearly marked extension; the report currently stores the local URI, which is suitable for a training demo on the same device but is not a production shared-media solution.
- The document picker records the selected file name and URI in the report.
- The security rules are a baseline. For production, validate all fields, constrain status transitions, configure admin custom claims and test rules in the Firebase Emulator Suite.
- Expo Go uses its bundled native modules. For production builds, EAS profiles are configured, but an actual build requires your own Expo account and project ID.
