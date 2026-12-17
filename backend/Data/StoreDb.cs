using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using StockGuard.Models;

namespace StockGuard.Data;

public class StoreDb(DbContextOptions<StoreDb> options) : DbContext(options) {
    public DbSet<Branch> Branches => Set<Branch>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<LoginSession> Sessions => Set<LoginSession>();
    public DbSet<RefreshCredential> RefreshCredentials => Set<RefreshCredential>();
    public DbSet<AuditEntry> AuditEntries => Set<AuditEntry>();

    protected override void OnModelCreating(ModelBuilder b) {
        b.Entity<User>().HasIndex(x => x.Email).IsUnique();
        b.Entity<RefreshCredential>().HasIndex(x => x.Hash).IsUnique();
        b.Entity<RefreshCredential>().HasIndex(x => x.SessionId);
        b.Entity<AuditEntry>().HasIndex(x => x.CreatedAt);
    }

    public void Audit(int actor, string action, string target) =>
        AuditEntries.Add(new AuditEntry { ActorId = actor, Action = action, Target = target });

    public async Task SeedAsync() {
        await Database.EnsureCreatedAsync();
        if (await Branches.AnyAsync()) return;
        var a = new Branch { Name = "Nablus" };
        var b = new Branch { Name = "Ramallah" };
        Branches.AddRange(a,b);
        await SaveChangesAsync();
        var hasher = new PasswordHasher<User>();
        foreach (var u in new[] {
            new User { Email = "admin@stockguard.test", Role = "Admin", BranchId = a.Id },
            new User { Email = "staff@stockguard.test", BranchId = a.Id }
        }) {
            u.PasswordHash = hasher.HashPassword(u, "Demo1234!");
            Users.Add(u);
        }
        Products.AddRange(
            new Product { Name = "Coffee", Quantity = 20, ExpiryDate = DateOnly.FromDateTime(DateTime.Today.AddDays(20)), BranchId = a.Id },
            new Product { Name = "Milk", Quantity = 5, ExpiryDate = DateOnly.FromDateTime(DateTime.Today.AddDays(3)), BranchId = b.Id },
            new Product { Name = "Chocolate", Quantity = 8, ExpiryDate = DateOnly.FromDateTime(DateTime.Today.AddDays(-1)), BranchId = a.Id });
        await SaveChangesAsync();
    }
}
