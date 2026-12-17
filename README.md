# StockGuard – Week 10
Advanced Mobile Security & Session Management

An extension of the Week 9 training prototype for inventory and expiry tracking. The mobile application is written in React Native / TypeScript and the API in C# / ASP.NET Core with SQLite. This folder is a standalone copy; it does not modify the Week 9 database.

## Run on your Mac (web)

Requirements: compatible .NET 8 SDK/runtime (Intel x64), Node 22.13+ in the 22.x line or Node 20.19.4+ in the 20.x line, npm. Expo web is used to avoid running a heavy emulator.

Open two terminals after extracting the zip:

Terminal 1:
```bash
cd ~/Desktop/StockGuard_Week10/backend
dotnet --list-runtimes
dotnet restore
dotnet run --urls http://localhost:5050
```
If your machine has only .NET 10 and the Week 9 workaround worked, try:
```bash
DOTNET_ROLL_FORWARD=Major dotnet run --urls http://localhost:5050
```
Both Microsoft.NETCore.App and Microsoft.AspNetCore.App are required. Major roll-forward is a compatibility workaround, not a guarantee. Monterey is an older OS; if the runtime cannot run, use a supported OS with the target SDK. Do not change the project to .NET 10 without checking EF/JWT compatibility.

Terminal 2:
```bash
cd ~/Desktop/StockGuard_Week10/mobile
npm install
npm run web
```
Open http://localhost:8081 (use that exact port). Check http://localhost:5050/health first. Keep both terminals open.
For a different API address use EXPO_PUBLIC_API_URL; web CORS is limited to localhost:8081 and 127.0.0.1:8081.
Native tests need access to a development API via a reachable, properly secured URL; localhost on the phone is not your Mac. The web walkthrough does not certify Android or iOS.

Demo accounts (created on first start):
- Admin: admin@stockguard.test / Demo1234!
- Employee: staff@stockguard.test / Demo1234!

## Changes from Week 9
- Access JWTs expire in 10 minutes; a seven-day session contains a rotating refresh credential.
- SQLite stores only SHA-256 fingerprints of random refresh credentials. Reuse of a consumed credential revokes the session and invalidates access.
- The API checks session revocation and current account status, then role and branch permissions.
- Native Expo SecureStore stores only the refresh credential; web uses memory only (page reload requires sign-in).
- Single-flight refresh in the mobile API module avoids simultaneous refresh calls. Failed revocation during logout is reported.
- Administrators create, enable, disable employee accounts and view recent activity; employees can read and change products only in their branch, and cannot delete.
- ASP.NET Identity password hashing; student demo data uses sample credentials.
- Audit records are written with inventory mutations; staff and session actions also recorded. Passwords and raw tokens are never included in audit data.
- Basic IP-based auth endpoint rate limit; input validation and visible errors.

## Layout
backend/Controllers: HTTP endpoints
backend/Services: business rules, token issue and session rotation
backend/Data and Models: SQLite schema and DTOs
mobile/src/api.ts: API client, session and secure storage
mobile/src/Inventory.tsx: inventory screen
mobile/src/Management.tsx: staff and audit screens
mobile/src/components: reusable fields and cards

## Exercises, tests and demo
From the project root:
```bash
node --test exercises/security-lab.mjs
dotnet run --project exercises/CSharpLab
node tests/api-security.mjs
```
The Node lab runs independently. The C# lab requires .NET. The API test requires the backend to be running on the default address and a fresh or unchanged demo database. It creates and removes a test product, creates a test employee then disables it, and tests authentication, branch isolation, refresh rotation/replay, staff status, audit, and logout. It changes demo data and retains the disabled test account. Use a disposable database. Run once per minute because the auth endpoints have a rate limit.

From mobile:
```bash
npm run check
```
Manual demo: sign in as admin; add/edit/delete a product; open Employees, create an employee with a 12+ character password and choose a branch; open Activity to see recorded actions. Log out and sign in as employee; confirm only their branch is visible and admin controls are absent. Disable the employee as admin; their existing session should be rejected. To verify native storage, restart a native development build and check session recovery; web page reload intentionally signs out.

## Limits / status
This is a local training prototype, not a production-ready security system. Never expose the demo API or credentials publicly. Local HTTP is for web development only; real deployment needs HTTPS, a stable secret stored outside source, real identity provisioning (prefer OIDC with PKCE), production database migrations, operational logging, cleanup of expired sessions and old credentials, stronger distributed rate limiting, security review and device testing. The demo creates a separate stockguard-week10.db; deleting it resets demo data. By default signing key is ephemeral per server start; set Jwt__Key to a base64-encoded 32+ byte secret only in the environment for stable signing. Audit is not tamper-proof.
Verification in the preparation environment: five standalone Node tests passed; API integration suite and C# lab provided but not executed (no .NET runtime). Expo dependency installation was unavailable; mobile compile and device tests remain to be run. No claim of successful end-to-end deployment.

## Study references
- Microsoft Learn: https://learn.microsoft.com/en-us/aspnet/core/security/authentication/configure-jwt-bearer-authentication
- Microsoft Learn: https://learn.microsoft.com/en-us/aspnet/core/security/authorization/roles
- Expo SecureStore: https://docs.expo.dev/versions/v54.0.0/sdk/securestore/
- RFC 9700, section 4.14: https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14
- TanStack Query: https://tanstack.com/query/latest/docs/framework/react/overview
