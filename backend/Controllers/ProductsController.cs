using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;
using StockGuard.Services;
namespace StockGuard.Controllers;
[ApiController,Authorize,Route("api/products")]
public class ProductsController(ProductService products):ControllerBase {
 bool Admin=>User.IsInRole("Admin"); int Branch=>int.Parse(User.FindFirst("branch")!.Value);
 [HttpGet] public async Task<IActionResult> List()=>Ok(await products.List(Admin,Branch));
 [HttpPost] public async Task<IActionResult> Add(ProductRequest r){if(!Admin && r.BranchId!=Branch)return Forbid();if(!await products.ValidBranch(r.BranchId)||string.IsNullOrWhiteSpace(r.Name)||r.ExpiryDate==default)return BadRequest(new{message="Invalid product"});var p=await products.Add(r);return StatusCode(201,new{id=p.Id});}
 [HttpPut("{id:int}")] public async Task<IActionResult> Edit(int id,ProductRequest r){if(!Admin&&r.BranchId!=Branch)return Forbid();if(!await products.ValidBranch(r.BranchId)||string.IsNullOrWhiteSpace(r.Name)||r.ExpiryDate==default)return BadRequest(new{message="Invalid product"});return await products.Update(id,r,Admin,Branch)?NoContent():NotFound();}
 [HttpDelete("{id:int}"),Authorize(Roles="Admin")] public async Task<IActionResult> Delete(int id)=>await products.Delete(id)?NoContent():NotFound();
}
[ApiController,Authorize,Route("api/branches")]
public class BranchesController(StoreDb db):ControllerBase {
 [HttpGet] public async Task<IActionResult> List(){var admin=User.IsInRole("Admin");var branch=int.Parse(User.FindFirst("branch")!.Value);return Ok(await db.Branches.Where(b=>admin||b.Id==branch).ToListAsync());}
}
