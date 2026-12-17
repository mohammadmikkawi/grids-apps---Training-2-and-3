using System.Security.Cryptography;
using System.Text;

// Independent exercises: compare two password attempts without storing a plain-text password.
var salt = RandomNumberGenerator.GetBytes(16);
byte[] Derive(string password) => Rfc2898DeriveBytes.Pbkdf2(password, salt, 600_000, HashAlgorithmName.SHA256, 32);
var stored = Derive("lab-password");
Console.WriteLine($"Correct password: {CryptographicOperations.FixedTimeEquals(stored, Derive("lab-password"))}");
Console.WriteLine($"Wrong password: {CryptographicOperations.FixedTimeEquals(stored, Derive("invalid"))}");

var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
var fingerprint = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
Console.WriteLine($"Stored digest length: {fingerprint.Length}");

// Access rules are kept separate from the caller's interface.
bool CanRead(string role, int ownBranch, int requestedBranch) => role == "Admin" || ownBranch == requestedBranch;
Console.WriteLine($"Employee own branch: {CanRead("Employee", 1, 1)}");
Console.WriteLine($"Employee other branch: {CanRead("Employee", 1, 2)}");
