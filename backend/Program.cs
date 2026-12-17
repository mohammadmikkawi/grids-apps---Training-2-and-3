using System.Security.Claims;
using System.Security.Cryptography;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StockGuard.Data;
using StockGuard.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddDbContext<StoreDb>(o => o.UseSqlite(builder.Configuration.GetConnectionString("StockGuard") ??
    "Data Source=stockguard-week10.db"));
var configured = builder.Configuration["Jwt:Key"];
var keyBytes = configured is null ? RandomNumberGenerator.GetBytes(32) : Convert.FromBase64String(configured);
if (keyBytes.Length < 32) throw new InvalidOperationException("JWT key must contain at least 32 bytes.");
var key = new SymmetricSecurityKey(keyBytes);
builder.Services.AddSingleton(key);
builder.Services.AddScoped<TokenService>();
builder.Services.AddScoped<SessionService>();
builder.Services.AddScoped<ProductService>();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o => {
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters {
        ValidateIssuer = true, ValidIssuer = "StockGuard",
        ValidateAudience = true, ValidAudience = "StockGuardMobile",
        ValidateLifetime = true, ValidateIssuerSigningKey = true, IssuerSigningKey = key,
        NameClaimType = ClaimTypes.NameIdentifier, RoleClaimType = ClaimTypes.Role,
        ClockSkew = TimeSpan.Zero
    };
    o.Events = new JwtBearerEvents {
        OnTokenValidated = async ctx => {
            var principal = ctx.Principal!;
            if (!Guid.TryParse(principal.FindFirst("session_id")?.Value, out var sid) ||
                !int.TryParse(principal.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var uid)) {
                ctx.Fail("Invalid session"); return;
            }
            var db = ctx.HttpContext.RequestServices.GetRequiredService<StoreDb>();
            // A signed access token must also belong to an active, non-revoked session.
            var session = await db.Sessions.Include(x => x.User).AsNoTracking().SingleOrDefaultAsync(x => x.Id == sid);
            if (session == null || session.UserId != uid || !session.User.Active ||
                session.RevokedAt != null || session.ExpiresAt <= DateTime.UtcNow) ctx.Fail("Inactive session");
        }
    };
});
builder.Services.AddAuthorization(o => o.AddPolicy("ManageStaff", p => p.RequireRole("Admin")));
builder.Services.AddCors(o => o.AddPolicy("local", p => p.WithOrigins(
    "http://localhost:8081", "http://127.0.0.1:8081").AllowAnyHeader().AllowAnyMethod()));
builder.Services.AddRateLimiter(o => {
    o.RejectionStatusCode = 429;
    o.AddPolicy("auth", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "local",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 40, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
});
var app = builder.Build();
app.UseRouting();
app.UseCors("local");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapGet("/health", () => new { status = "ok", version = "week10" });
using (var scope = app.Services.CreateScope())
    await scope.ServiceProvider.GetRequiredService<StoreDb>().SeedAsync();
app.Run();
