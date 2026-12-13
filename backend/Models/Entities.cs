using System.ComponentModel.DataAnnotations;
namespace StockGuard.Models;
public class Branch { public int Id {get;set;} public string Name {get;set;} = ""; }
public class User { public int Id {get;set;} public string Email {get;set;} = ""; public string PasswordHash {get;set;} = ""; public string Role {get;set;} = "Employee"; public int BranchId {get;set;} public Branch? Branch {get;set;} }
public class Product { public int Id {get;set;} public string Name {get;set;} = ""; public int Quantity {get;set;} public DateOnly ExpiryDate {get;set;} public int BranchId {get;set;} public Branch? Branch {get;set;} }
public record LoginRequest([Required,EmailAddress] string Email,[Required] string Password);
public record ProductRequest([Required,StringLength(100)] string Name,[Range(0,1000000)] int Quantity,DateOnly ExpiryDate,[Range(1,int.MaxValue)] int BranchId);
public record ProductDto(int Id,string Name,int Quantity,DateOnly ExpiryDate,int BranchId,string BranchName);
