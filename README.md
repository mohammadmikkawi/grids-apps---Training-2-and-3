# TaskFlow – Task & Productivity Management App

A React Native + Expo + TypeScript training project demonstrating feature-based architecture, service/repository separation, local persistence, validation, list performance and automated tests.

## Requirements
- Node.js compatible with Expo SDK 54 (use Node 20 LTS or a supported Node 22 release).
- npm.
- Expo Go or an Android/iOS simulator. On older Intel Macs, Expo Web is a practical fallback.

## Setup
```bash
npm install
npx expo start
```
For web:
```bash
npx expo start --web
```
If web support is not installed in the local Expo environment, install the SDK-compatible web packages with:
```bash
npx expo install react-dom react-native-web
```

## Tests
```bash
npm test
```

## Main features
- Dashboard with total, active and completed task counts.
- Create tasks with title, description, category, priority and optional due date.
- Mark tasks as complete/incomplete.
- Delete tasks after confirmation.
- Search by title and filter by status/category.
- Persist tasks locally with AsyncStorage.

## Architecture
- `models`: domain types.
- `utils`: input validation.
- `repositories`: persistence implementation.
- `services`: task business rules.
- `hooks`: shared task state and application actions.
- `screens/components`: presentation layer.

## Notes
This training version is local-first and does not include a remote backend or user accounts. SecureStore is not required for task content because no authentication token or secret is stored. Do not place API keys or private credentials in the mobile application.
