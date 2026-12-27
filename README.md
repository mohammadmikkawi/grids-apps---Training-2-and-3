# ReleaseTrack — Week 13
A React Native / Expo QA training application for tracking defects and release readiness.
The application contains seeded fictional issues, not real company production information.

## Run locally (macOS / Expo Web)
Requirements: Node.js 22.13+ or 20.19.4+ (use a currently supported compatible Node version), npm.
From the extracted ReleaseTrack folder:
```sh
npm ci
npm run web
```
Open the local URL printed by Expo. For a device, run `npm start` and use a compatible Expo client.
If your Expo Go only supports a newer SDK, use web or build a compatible preview.

## Verify
```sh
npm test
npm run test:ui
npm run typecheck
npm run build:web
```
Domain tests use Node test runner; component tests use Jest, jest-expo and React Native Testing Library.
The static web output is generated in dist/. CI configuration is included under .github/workflows.
No GitHub run or publishing is claimed.

## Workflow
- Create a defect with title, severity and description; invalid data shows an error.
- Search and filter by status.
- Advance Open → In progress → Resolved, or reopen.
- Toggle release checklist items after actually verifying them.
- Release readiness requires zero unresolved High/Critical defects and all checks complete.
- Reload to confirm local persistence. The initial sample data appears only on first use.
- This is a local prototype: no authentication/server synchronization or real company data.
  AsyncStorage is not encrypted and is only for non-sensitive training data.

## Structure
- App.tsx: typed React Native screens and UI state
- src/domain/quality.js + quality.d.ts: reusable business rules and TS contract
- src/data/repository.ts: versioned persistence and validation
- tests/: domain regression tests
- ui-tests/: component interactions
- docs/: learning plan, technical report, test output and checklist
- eas.json: preview APK and production AAB build profile templates

## EAS release preparation (not yet executed)
After reviewing package identifiers and creating/linking your own Expo project:
```sh
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```
Store release requires your own accounts, credentials, device testing and review.
