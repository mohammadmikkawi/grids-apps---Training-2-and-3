using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using StockGuard.Models;

namespace StockGuard.Services;

public class TokenService(SymmetricSecurityKey key) {
    public static string NewRefreshToken() => Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    // Only the fingerprint is saved in SQLite, never the refresh credential itself.
    public static string Hash(string token) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
    public SessionDto Issue(User user, LoginSession session, string refreshToken) {
        var expires = DateTime.UtcNow.AddMinutes(10);
        if (expires > session.ExpiresAt) expires = DateTime.SpecifyKind(session.ExpiresAt, DateTimeKind.Utc);
        var claims = new[] {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("branch", user.BranchId.ToString()),
            new Claim("session_id", session.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };
        var token = new JwtSecurityToken("StockGuard", "StockGuardMobile", claims,
            expires: expires, signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
        return new SessionDto(new JwtSecurityTokenHandler().WriteToken(token), refreshToken,
            expires, user.Role, user.BranchId, user.Email);
    }
}
