# StockGuard — Week 9 training project
Training prototype: React Native / ASP.NET Core / SQLite. Prepared for Mohammad Mikkawi to study, run and adapt. Demo accounts only; not a production system.

## Run
Requires .NET 8 SDK and compatible Node (20.19.4+ or 22.13+ in the 22 line). On older Monterey, current .NET may not be supported; use a supported Linux/Windows machine if the SDK cannot run. No simulator needed for web.

Terminal 1: `cd backend && dotnet restore && dotnet run --urls http://localhost:5050`
Terminal 2: `cd mobile && npm install && npm run web`
Open http://localhost:8081. Keep both terminals running. `npm run check` checks TypeScript after installation.

Admin: admin@stockguard.test / Demo1234!
Employee: staff@stockguard.test / Demo1234!

The employee can view/add/edit only their branch. Admin can manage products across branches and delete. Branches and accounts are seeded, not managed via UI. Session is memory-only, JWT expires after two hours and becomes invalid when the server restarts. HTTP is for localhost training only; use HTTPS, secret management and real account administration before deployment. Database is created automatically on first start. Delete stockguard.db only if you want to reset demo data.

## Manual verification
1. GET /health returns ok. GET /api/products without token returns 401.
2. Sign in as admin; add a product with quantity 12 and today's date; check Soon and dashboard count. Edit quantity and refresh browser; log in again and confirm persistence.
3. Sign out, log in as employee. Only Nablus products appear; delete button absent. API deletion with employee token returns 403.
4. Try invalid date and negative quantity; UI blocks them. Try wrong password; login fails.
5. Stop backend; refresh products and observe error/retry, then restart and sign in again.

## Study
https://learn.microsoft.com/en-us/aspnet/core/ — Controllers, DI, authentication, authorization and EF Core integration.
https://tanstack.com/query/latest/docs/framework/react/overview — queries, mutations, invalidation.
