using Microsoft.EntityFrameworkCore;
using StockGuard.Data;
using StockGuard.Models;

namespace StockGuard.Services;

public class SessionService(StoreDb db, TokenService tokens) {
    public async Task<SessionDto> Open(User user) {
        var session = new LoginSession { UserId = user.Id, ExpiresAt = DateTime.UtcNow.AddDays(7) };
        var raw = TokenService.NewRefreshToken();
        db.Sessions.Add(session);
        db.RefreshCredentials.Add(new RefreshCredential { Hash = TokenService.Hash(raw), Session = session });
        db.Audit(user.Id, "session.login", session.Id.ToString());
        await db.SaveChangesAsync();
        return tokens.Issue(user, session, raw);
    }

    public async Task<SessionDto?> Rotate(string raw) {
        // The transaction keeps consumption of the old credential and issue of the new one together.
        await using var tx = await db.Database.BeginTransactionAsync();
        var hash = TokenService.Hash(raw);
        var old = await db.RefreshCredentials.Include(x => x.Session).ThenInclude(x => x.User)
            .SingleOrDefaultAsync(x => x.Hash == hash);
        if (old is null) return null;
        var session = old.Session;
        var now = DateTime.UtcNow;
        if (session.RevokedAt != null || session.ExpiresAt <= now || !session.User.Active) return null;
        if (old.UsedAt != null) {
            session.RevokedAt = now;
            db.Audit(session.UserId, "session.replay_detected", session.Id.ToString());
            await db.SaveChangesAsync();
            await tx.CommitAsync();
            return null;
        }
        old.UsedAt = now;
        var replacement = TokenService.NewRefreshToken();
        db.RefreshCredentials.Add(new RefreshCredential { Hash = TokenService.Hash(replacement), SessionId = session.Id });
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return tokens.Issue(session.User, session, replacement);
    }

    public async Task Close(string raw) {
        var hash = TokenService.Hash(raw);
        // Logout can still revoke the session after the access token has expired.
        var credential = await db.RefreshCredentials.Include(x => x.Session).SingleOrDefaultAsync(x => x.Hash == hash);
        if (credential is null || credential.Session.RevokedAt != null) return;
        credential.Session.RevokedAt = DateTime.UtcNow;
        db.Audit(credential.Session.UserId, "session.logout", credential.SessionId.ToString());
        await db.SaveChangesAsync();
    }
}
