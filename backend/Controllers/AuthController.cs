using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;
using StockGuard.Services;
namespace StockGuard.Controllers;
[ApiController,Route("api/auth")]
public class AuthController(StoreDb db,TokenService tokens):ControllerBase {
 [HttpPost("login")] public async Task<IActionResult> Login(LoginRequest request){var u=await db.Users.SingleOrDefaultAsync(x=>x.Email==request.Email.Trim().ToLower()); if(u==null || new PasswordHasher<User>().VerifyHashedPassword(u,u.PasswordHash,request.Password)==PasswordVerificationResult.Failed) return Unauthorized(new{message="Invalid credentials"}); return Ok(new{token=tokens.Create(u),role=u.Role,branchId=u.BranchId});}
}
