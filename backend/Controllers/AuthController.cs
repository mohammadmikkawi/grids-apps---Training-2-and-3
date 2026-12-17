using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;
using StockGuard.Services;

namespace StockGuard.Controllers;

[ApiController, Route("api/auth"), EnableRateLimiting("auth")]
public class AuthController(StoreDb db, SessionService sessions) : ControllerBase {
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request) {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.SingleOrDefaultAsync(x => x.Email == email);
        if (user is null || !user.Active || new PasswordHasher<User>().VerifyHashedPassword(user, user.PasswordHash, request.Password)
            == PasswordVerificationResult.Failed) return Unauthorized(new { message = "Invalid credentials" });
        return Ok(await sessions.Open(user));
    }
    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(RefreshRequest request) {
        var result = await sessions.Rotate(request.RefreshToken);
        return result is null ? Unauthorized(new { message = "Session expired or revoked" }) : Ok(result);
    }
    [HttpPost("logout")]
    public async Task<IActionResult> Logout(RefreshRequest request) {
        await sessions.Close(request.RefreshToken);
        return NoContent();
    }
}
