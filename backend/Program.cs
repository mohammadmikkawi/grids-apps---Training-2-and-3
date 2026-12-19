using Microsoft.AspNetCore.SignalR;
using System.Collections.Concurrent;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSignalR();
builder.Services.AddCors(options => options.AddPolicy("lab", policy => policy
    .WithOrigins("http://localhost:8081", "http://127.0.0.1:8081")
    .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
var app = builder.Build();
app.UseRouting();
app.UseCors("lab");
var notes = new ConcurrentDictionary<string, LabNote>();
int failures = 0;
app.MapGet("/health", () => new { status = "ok" });
app.MapGet("/api/status", () => new { service = "Week 11 Lab", timestamp = DateTimeOffset.UtcNow });
app.MapGet("/api/notes", () => notes.Values.OrderBy(x => x.CreatedAt).ToArray());
app.MapPost("/api/notes", (LabNote note) => {
    if (string.IsNullOrWhiteSpace(note.Id) || note.Id.Length > 120 || string.IsNullOrWhiteSpace(note.Text) || note.Text.Length > 500)
        return Results.BadRequest(new { message = "Invalid note" });
    // A retry after a lost response must not create a second record.
    var saved = notes.GetOrAdd(note.Id, note);
    return saved == note ? Results.Ok(saved) : Results.Conflict(new { message = "ID already used by another payload" });
});
app.MapPost("/api/retry/reset", () => { Interlocked.Exchange(ref failures, 0); return Results.Ok(new { reset = true }); });
app.MapGet("/api/retry", () => Interlocked.Increment(ref failures) <= 2
    ? Results.StatusCode(503) : Results.Ok(new { message = "Recovered" }));
app.MapHub<MessageHub>("/hub/messages");
app.Run();

public record LabNote(string Id, string Text, string CreatedAt);
public record LabMessage(string Id, string Sender, string Text, DateTimeOffset Timestamp);
public class MessageHub : Hub {
    public async Task SendMessage(string sender, string text) {
        if (string.IsNullOrWhiteSpace(sender) || sender.Length > 40 || string.IsNullOrWhiteSpace(text) || text.Length > 500)
            throw new HubException("Sender and message are required; maximum 40 and 500 characters.");
        var message = new LabMessage(Guid.NewGuid().ToString(), sender.Trim(), text.Trim(), DateTimeOffset.UtcNow);
        await Clients.All.SendAsync("MessageReceived", message);
    }
}
