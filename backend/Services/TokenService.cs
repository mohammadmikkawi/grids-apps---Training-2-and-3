using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using StockGuard.Models;
namespace StockGuard.Services;
public class TokenService(SymmetricSecurityKey key) {
 public string Create(User u) { var claims=new[]{new Claim(ClaimTypes.NameIdentifier,u.Id.ToString()),new Claim(ClaimTypes.Role,u.Role),new Claim("branch",u.BranchId.ToString())}; return new JwtSecurityTokenHandler().WriteToken(new JwtSecurityToken("StockGuard","StockGuardMobile",claims,expires:DateTime.UtcNow.AddHours(2),signingCredentials:new SigningCredentials(key,SecurityAlgorithms.HmacSha256))); }
}
