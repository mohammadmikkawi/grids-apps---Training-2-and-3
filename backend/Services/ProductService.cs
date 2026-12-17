using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;

namespace StockGuard.Services;

public class ProductService(StoreDb db) {
    private IQueryable<Product> Visible(bool admin, int branch) => db.Products.Where(p => admin || p.BranchId == branch);
    public async Task<List<ProductDto>> List(bool admin, int branch) => await Visible(admin, branch).AsNoTracking()
        .OrderBy(p => p.ExpiryDate).Select(p => new ProductDto(p.Id,p.Name,p.Quantity,p.ExpiryDate,p.BranchId,p.Branch!.Name)).ToListAsync();
    public Task<bool> ValidBranch(int id) => db.Branches.AnyAsync(b => b.Id == id);
    public async Task<Product> Add(ProductRequest r, int actor) {
        await using var tx = await db.Database.BeginTransactionAsync();
        var product = new Product { Name = r.Name.Trim(), Quantity = r.Quantity, ExpiryDate = r.ExpiryDate, BranchId = r.BranchId };
        db.Products.Add(product);
        await db.SaveChangesAsync();
        db.Audit(actor, "product.created", $"Product #{product.Id}");
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return product;
    }
    public async Task<bool> Update(int id, ProductRequest r, bool admin, int branch, int actor) {
        var p = await Visible(admin, branch).SingleOrDefaultAsync(p => p.Id == id);
        if (p == null) return false;
        p.Name = r.Name.Trim(); p.Quantity = r.Quantity; p.ExpiryDate = r.ExpiryDate; p.BranchId = r.BranchId;
        db.Audit(actor, "product.updated", $"Product #{id}");
        await db.SaveChangesAsync(); return true;
    }
    public async Task<bool> Delete(int id, int actor) {
        var p = await db.Products.FindAsync(id);
        if (p == null) return false;
        db.Products.Remove(p);
        db.Audit(actor, "product.deleted", $"Product #{id}");
        await db.SaveChangesAsync(); return true;
    }
}
