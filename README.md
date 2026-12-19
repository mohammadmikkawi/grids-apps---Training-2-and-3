# Advanced Mobile Challenges — Week 11

Eight focused exercises for the GRIDS APPS Full Stack Mobile training track. This is a lab collection, not a commercial app. The Expo screen is a small launcher for independently organized examples. No database or authentication setup is required.

## A. Run independent tests first
Unzip the folder to Desktop. Node 22.13+ (or current compatible Node) is recommended for Expo; Node 22.9 can attempt the independent tests using the experimental TypeScript flag. No npm dependency installation is needed at the root.

```bash
cd ~/Desktop/Advanced_Mobile_Challenges_Week11
npm test
```

## B. Start the lab API
Open another terminal. Requires .NET 8 SDK/runtime (ASP.NET Core shared framework; no extra NuGet packages).

```bash
cd ~/Desktop/Advanced_Mobile_Challenges_Week11/backend
dotnet --list-runtimes
dotnet run --urls http://localhost:5050
```

If only .NET 10 is installed and the prior training workaround worked, try:
```bash
DOTNET_ROLL_FORWARD=Major dotnet run --urls http://localhost:5050
```
Roll-forward is a workaround and is not guaranteed on Monterey. Check both .NETCore.App and ASP.NETCore.App runtimes. Visit http://localhost:5050/health before starting Expo.

## C. Run the mobile lab launcher on web
```bash
cd ~/Desktop/Advanced_Mobile_Challenges_Week11/mobile
npm install
npm run web
```
Open http://localhost:8081; use exact port (CORS configured for this port). Keep API and Expo terminals open. If Expo reports version mismatches, run `npx expo install --fix` and `npm run check`. For live API tests, in the mobile directory run `node live-check.mjs`. It creates an in-memory test note and broadcasts a synthetic message. No external service is contacted.

## D. Native notification exercise
On Android/iOS use an Expo-compatible development environment and test permission and local reminder delivery. The notification button is disabled on web. On a device localhost is the device, not the Mac; configure EXPO_PUBLIC_API_URL with a reachable secured development API for network labs. Local HTTP is intended only for the loopback web demo. Remote push registration and delivery are deliberately out of scope.

## E. Learning material
- docs/STUDY_NOTES.md: 16 hours of theory (proposed).
- docs/CHALLENGES.md: eight exercises, acceptance criteria and 22 hours of practical work.
- docs/VERIFICATION.md and test-output.txt: actual test status; 4 hours planned for review/documentation.
- mobile/src/core and tests: independently executable logic.
- backend: SignalR hub, HTTP status/retry and note synchronization endpoints.
- mobile: separate screens for the lab exercises.

A local test harness with unauthenticated demo endpoints and in-memory server state; do not expose publicly. No production security or durable server storage. User practice and end-to-end verification still required. No personal or customer data needed.
