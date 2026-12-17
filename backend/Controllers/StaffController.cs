using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;

namespace StockGuard.Controllers;

[ApiController, Authorize(Policy = "ManageStaff"), Route("api/staff")]
public class StaffController(StoreDb db) : ControllerBase {
    private int Actor => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    [HttpGet]
    public async Task<IActionResult> List() => Ok(await db.Users.AsNoTracking().OrderBy(x => x.Email)
        .Select(x => new { x.Id, x.Email, x.Role, x.Active, x.BranchId, BranchName = x.Branch!.Name }).ToListAsync());
    [HttpPost]
    public async Task<IActionResult> Create(EmployeeRequest request) {
        var email = request.Email.Trim().ToLowerInvariant();
        if (!await db.Branches.AnyAsync(x => x.Id == request.BranchId)) return BadRequest(new { message = "Unknown branch" });
        if (await db.Users.AnyAsync(x => x.Email == email)) return Conflict(new { message = "Email already exists" });
        var user = new User { Email = email, BranchId = request.BranchId, Role = "Employee" };
        user.PasswordHash = new PasswordHasher<User>().HashPassword(user, request.Password);
        db.Users.Add(user);
        await using var tx = await db.Database.BeginTransactionAsync();
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateException) { return Conflict(new { message = "Unable to create employee" }); }
        db.Audit(Actor, "staff.created", $"User #{user.Id}");
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return StatusCode(201, new { user.Id });
    }
    [HttpPatch("{id:int}/active")]
    public async Task<IActionResult> SetActive(int id, ActiveRequest request) {
        var user = await db.Users.SingleOrDefaultAsync(x => x.Id == id && x.Role == "Employee");
        if (user == null) return NotFound();
        await using var tx = await db.Database.BeginTransactionAsync();
        user.Active = request.Active;
        if (!request.Active) {
            var now = DateTime.UtcNow;
            var sessions = await db.Sessions.Where(s => s.UserId == id && s.RevokedAt == null).ToListAsync();
            foreach (var session in sessions) session.RevokedAt = now;
        }
        db.Audit(Actor, request.Active ? "staff.enabled" : "staff.disabled", $"User #{id}");
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return NoContent();
    }
}

[ApiController, Authorize(Policy = "ManageStaff"), Route("api/audit")]
public class AuditController(StoreDb db) : ControllerBase {
    [HttpGet]
    public async Task<IActionResult> List() => Ok(await db.AuditEntries.AsNoTracking()
        .OrderByDescending(x => x.Id).Take(100)
        .Select(x => new { x.Id, x.ActorId, x.Action, x.Target, x.CreatedAt }).ToListAsync());
}
