using System.ComponentModel.DataAnnotations;

namespace StockGuard.Models;

public class Branch {
    public int Id { get; set; }
    public string Name { get; set; } = "";
}
public class User {
    public int Id { get; set; }
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = "Employee";
    public int BranchId { get; set; }
    public Branch? Branch { get; set; }
    public bool Active { get; set; } = true;
}
public class Product {
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public int Quantity { get; set; }
    public DateOnly ExpiryDate { get; set; }
    public int BranchId { get; set; }
    public Branch? Branch { get; set; }
}
public class LoginSession {
    public Guid Id { get; set; } = Guid.NewGuid();
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public DateTime ExpiresAt { get; set; }
    public DateTime? RevokedAt { get; set; }
}
public class RefreshCredential {
    public int Id { get; set; }
    public string Hash { get; set; } = "";
    public Guid SessionId { get; set; }
    public LoginSession Session { get; set; } = null!;
    public DateTime? UsedAt { get; set; }
}
public class AuditEntry {
    public int Id { get; set; }
    public int ActorId { get; set; }
    public string Action { get; set; } = "";
    public string Target { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
public record LoginRequest([Required,EmailAddress,StringLength(150)] string Email,
    [Required,StringLength(128)] string Password);
public record RefreshRequest([Required,StringLength(128)] string RefreshToken);
public record ProductRequest([Required,StringLength(100)] string Name,
    [Range(0,1000000)] int Quantity, DateOnly ExpiryDate, [Range(1,int.MaxValue)] int BranchId);
public record ProductDto(int Id,string Name,int Quantity,DateOnly ExpiryDate,int BranchId,string BranchName);
public record EmployeeRequest([Required,EmailAddress,StringLength(150)] string Email,
    [Required,StringLength(128,MinimumLength=12)] string Password,[Range(1,int.MaxValue)] int BranchId);
public record ActiveRequest(bool Active);
public record SessionDto(string AccessToken,string RefreshToken,DateTime ExpiresAt,string Role,int BranchId,string Email);
