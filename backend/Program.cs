using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Services;
var builder=WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddDbContext<StoreDb>(o=>o.UseSqlite("Data Source=stockguard.db"));
// A local training key is generated at startup; use a secret store in deployment.
var key=new SymmetricSecurityKey(System.Security.Cryptography.RandomNumberGenerator.GetBytes(32));
builder.Services.AddSingleton(key); builder.Services.AddScoped<TokenService>(); builder.Services.AddScoped<ProductService>();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o=>o.TokenValidationParameters=new TokenValidationParameters{ValidateIssuer=true,ValidIssuer="StockGuard",ValidateAudience=true,ValidAudience="StockGuardMobile",ValidateLifetime=true,ValidateIssuerSigningKey=true,IssuerSigningKey=key,ClockSkew=TimeSpan.FromSeconds(10)});
builder.Services.AddAuthorization();
builder.Services.AddCors(o=>o.AddPolicy("local",p=>p.WithOrigins("http://localhost:8081","http://localhost:8080","http://127.0.0.1:8081","http://127.0.0.1:8080").AllowAnyHeader().AllowAnyMethod()));
var app=builder.Build(); app.UseCors("local"); app.UseAuthentication(); app.UseAuthorization(); app.MapControllers(); app.MapGet("/health",()=>new{status="ok"});
using(var scope=app.Services.CreateScope()) await scope.ServiceProvider.GetRequiredService<StoreDb>().SeedAsync();
app.Run();
