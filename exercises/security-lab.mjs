// Small standalone exercises to review before opening the full mobile project.
// Run with: node --test exercises/security-lab.mjs
import { randomBytes, createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const hashToken = value => createHash('sha256').update(value).digest('hex');
const randomToken = () => randomBytes(32).toString('hex');
test('1. generate random refresh credentials and keep only their fingerprints', () => {
  const a = randomToken(), b = randomToken();
  assert.notEqual(a, b);
  assert.equal(a.length, 64);
  assert.notEqual(a, hashToken(a));
  assert.equal(hashToken(a), hashToken(a));
});

test('2. hash passwords using a unique salt (lab uses scrypt; backend uses Identity)', () => {
  const salt = randomBytes(16);
  const stored = scryptSync('training-password', salt, 32);
  assert.ok(timingSafeEqual(stored, scryptSync('training-password', salt, 32)));
  assert.ok(!timingSafeEqual(stored, scryptSync('wrong-password', salt, 32)));
});

test('3. check a session expiry boundary', () => {
  const canUse = (now, expires, revoked) => !revoked && now < expires;
  assert.equal(canUse(100, 101, false), true);
  assert.equal(canUse(101, 101, false), false);
  assert.equal(canUse(100, 101, true), false);
});

test('4. rotate refresh credentials, detect reuse and revoke the family', () => {
  const first = randomToken();
  const hashes = new Map([[hashToken(first), false]]);
  let revoked = false;
  const rotate = raw => {
    const hash = hashToken(raw);
    if (revoked || !hashes.has(hash)) return null;
    if (hashes.get(hash)) { revoked = true; return null; }
    hashes.set(hash, true);
    const next = randomToken();
    hashes.set(hashToken(next), false);
    return next;
  };
  const next = rotate(first);
  assert.ok(next);
  assert.equal(rotate(first), null);
  assert.equal(rotate(next), null);
});

test('5. distinguish authentication, role checks and branch isolation', () => {
  const access = (user, branch, adminOnly = false) => {
    if (!user) return 401;
    if (user.role === 'Admin') return 200;
    if (adminOnly || user.branchId !== branch) return 403;
    return 200;
  };
  assert.equal(access(null, 1), 401);
  assert.equal(access({ role: 'Employee', branchId: 1 }, 2), 403);
  assert.equal(access({ role: 'Employee', branchId: 1 }, 1, true), 403);
  assert.equal(access({ role: 'Employee', branchId: 1 }, 1), 200);
  assert.equal(access({ role: 'Admin', branchId: 1 }, 2, true), 200);
});
