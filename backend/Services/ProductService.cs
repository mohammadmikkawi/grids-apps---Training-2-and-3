using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;
namespace StockGuard.Services;
public class ProductService(StoreDb db) {
 // Filter on the server so staff cannot access another branch by changing the UI.
 public IQueryable<Product> Visible(bool admin,int branch)=>db.Products.Where(p=>admin || p.BranchId==branch);
 public async Task<List<ProductDto>> List(bool admin,int branch)=>await Visible(admin,branch).AsNoTracking().OrderBy(p=>p.ExpiryDate).Select(p=>new ProductDto(p.Id,p.Name,p.Quantity,p.ExpiryDate,p.BranchId,p.Branch!.Name)).ToListAsync();
 public async Task<bool> ValidBranch(int id)=>await db.Branches.AnyAsync(b=>b.Id==id);
 public async Task<Product> Add(ProductRequest r){var p=new Product{Name=r.Name.Trim(),Quantity=r.Quantity,ExpiryDate=r.ExpiryDate,BranchId=r.BranchId}; db.Products.Add(p); await db.SaveChangesAsync(); return p;}
 public async Task<bool> Update(int id,ProductRequest r,bool admin,int branch){var p=await Visible(admin,branch).SingleOrDefaultAsync(p=>p.Id==id); if(p==null)return false; p.Name=r.Name.Trim();p.Quantity=r.Quantity;p.ExpiryDate=r.ExpiryDate;p.BranchId=r.BranchId;await db.SaveChangesAsync();return true;}
 public async Task<bool> Delete(int id){var p=await db.Products.FindAsync(id);if(p==null)return false;db.Products.Remove(p);await db.SaveChangesAsync();return true;}
}
