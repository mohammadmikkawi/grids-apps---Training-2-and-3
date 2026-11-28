# Clinic Booking App — GRIDS APPS Week 2

A practical Flutter training project demonstrating days 8–14:
Provider state management, Firebase adapters, FCM setup, Repository/MVVM structure,
unit/widget testing, secure storage, pagination, local caching, and CI.

## 1. First run (no Firebase required)

This repository starts in **demo mode** (`AppConfig.useFirebase = false`).
It uses sample doctors and local appointment persistence.

```bash
flutter pub get
flutter run -d web-server --web-port 8080
```

Open `http://localhost:8080` in Safari.

## 2. Firebase setup

Create a Firebase project, enable Email/Password Authentication and Firestore.
Install/configure FlutterFire CLI, then from this project directory:

```bash
dart pub global activate flutterfire_cli
flutterfire configure
```

This generates `lib/firebase_options.dart`. Replace the included template with the generated file.

Set `AppConfig.useFirebase = true` in `lib/core/config/app_config.dart`.

Create Firestore collections:
- `doctors`: `name`, `specialty`, `clinic`, `rating`, `available`
- `appointments`: `doctorId`, `doctorName`, `patientName`, `dateTime`, `status`, and `patientId`

**Important:** The Firebase adapter in this training scaffold is a starting point. The Firebase appointment repository writes `patientId` from the authenticated Firebase user and scopes appointment reads to that user. Add doctors in Firestore before using Firebase mode. Review rules and indexes in Firebase Console; never use training rules as a substitute for a production security review.

## 3. Notifications

FCM requires Firebase configuration. On Web, configure a Web Push certificate (VAPID key) in Firebase Console and provide it to `FirebaseMessaging.getToken(vapidKey: ...)`. Web push also requires HTTPS or localhost and a service worker. Android/iOS require their respective platform setup. The included service requests permissions, retrieves a token, handles foreground/opened messages, and navigates to `/appointment-notification` using the `appointmentId` data field. Configure `web/firebase-messaging-sw.js` and `AppConfig.webVapidKey` with your own Firebase Web settings before testing web push.

## 4. Tests and analysis

```bash
flutter analyze
flutter test
```

## 5. Performance / Offline

- Doctor list loads in pages of six.
- Demo appointments persist using SharedPreferences.
- Firebase Firestore can serve cached data, but offline behavior should be verified on the target platform.
- Use Flutter DevTools Performance view for frame and rebuild analysis.

## 6. Release / CI

```bash
flutter build web --release
flutter build apk --release
```

Android signing must use a private keystore and secrets stored in CI secrets/local ignored files. Never commit keystores or passwords. The workflow runs analyze, tests, and a Web release build.

## Training scope

This is a learning scaffold, not a production medical booking system. It does not implement real clinic schedules, payment, role-based doctor/admin portals, production-grade slot locking, or compliance controls.
