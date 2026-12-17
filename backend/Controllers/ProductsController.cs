using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;
using StockGuard.Services;

namespace StockGuard.Controllers;

[ApiController, Authorize, Route("api/products")]
public class ProductsController(ProductService products) : ControllerBase {
    private int Actor => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    private bool Admin => User.IsInRole("Admin");
    private int Branch => int.Parse(User.FindFirst("branch")!.Value);

    [HttpGet]
    public async Task<IActionResult> List() => Ok(await products.List(Admin, Branch));

    private async Task<IActionResult?> Check(ProductRequest request) {
        if (!Admin && request.BranchId != Branch) return Forbid();
        if (!await products.ValidBranch(request.BranchId) || string.IsNullOrWhiteSpace(request.Name) || request.ExpiryDate == default)
            return BadRequest(new { message = "Invalid product" });
        return null;
    }
    [HttpPost]
    public async Task<IActionResult> Add(ProductRequest request) {
        var error = await Check(request);
        if (error != null) return error;
        var product = await products.Add(request, Actor);
        return StatusCode(201, new { product.Id });
    }
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Edit(int id, ProductRequest request) {
        var error = await Check(request);
        if (error != null) return error;
        return await products.Update(id, request, Admin, Branch, Actor) ? NoContent() : NotFound();
    }
    [HttpDelete("{id:int}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id) =>
        await products.Delete(id, Actor) ? NoContent() : NotFound();
}

[ApiController, Authorize, Route("api/branches")]
public class BranchesController(StoreDb db) : ControllerBase {
    [HttpGet]
    public async Task<IActionResult> List() {
        var admin = User.IsInRole("Admin");
        var branch = int.Parse(User.FindFirst("branch")!.Value);
        return Ok(await db.Branches.Where(b => admin || b.Id == branch).ToListAsync());
    }
}
