import assert from 'node:assert/strict';

const base = process.env.STOCKGUARD_API || 'http://localhost:5050';
const pass = 'Demo1234!';
let checks = 0;
async function call(path, { method = 'GET', body, token, status = 200 } = {}) {
  const res = await fetch(base + path, {
    method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const txt = await res.text();
  assert.equal(res.status, status, method + ' ' + path + ': ' + txt.slice(0, 150));
  checks++;
  return txt ? JSON.parse(txt) : null;
}
const login = (email, password = pass, status = 200) => call('/api/auth/login', { method: 'POST', body: { email, password }, status });
const refresh = (refreshToken, status = 200) => call('/api/auth/refresh', { method: 'POST', body: { refreshToken }, status });
const logout = refreshToken => call('/api/auth/logout', { method: 'POST', body: { refreshToken }, status: 204 });
const adminEmail = 'admin@stockguard.test';
const staffEmail = 'staff@stockguard.test';

try {
  await call('/health');
  await call('/api/products', { status: 401 });
  await login(adminEmail, 'wrong-password', 401);
  const admin = await login(adminEmail);
  let staff = await login(staffEmail);
  assert.ok(admin.accessToken && admin.refreshToken);
  assert.equal(admin.role, 'Admin');
  assert.equal(staff.role, 'Employee');
  const branches = await call('/api/branches', { token: admin.accessToken });
  const otherBranch = branches.find(b => b.id !== staff.branchId);
  assert.ok(otherBranch, 'Demo database must contain two branches');
  const own = await call('/api/products', { token: staff.accessToken });
  assert.ok(own.every(p => p.branchId === staff.branchId));
  await call('/api/staff', { token: staff.accessToken, status: 403 });
  await call('/api/audit', { token: staff.accessToken, status: 403 });
  const product = { name: 'Week 10 test product', quantity: 2, expiryDate: '2031-01-01', branchId: otherBranch.id };
  const made = await call('/api/products', { method: 'POST', token: admin.accessToken, body: product, status: 201 });
  try {
    await call('/api/products', { method: 'POST', token: staff.accessToken, body: product, status: 403 });
    await call('/api/products/' + made.id, { method: 'PUT', token: staff.accessToken, body: { ...product, branchId: staff.branchId }, status: 404 });
    await call('/api/products/' + made.id, { method: 'DELETE', token: staff.accessToken, status: 403 });
    await call('/api/products/' + made.id, { method: 'PUT', token: admin.accessToken, body: { ...product, quantity: 5 }, status: 204 });
    await call('/api/products', { method: 'POST', token: admin.accessToken, body: { ...product, quantity: -1 }, status: 400 });
    const changes = await call('/api/audit', { token: admin.accessToken });
    assert.ok(changes.some(a => a.action === 'product.updated' && a.target === 'Product #' + made.id));
  } finally { await call('/api/products/' + made.id, { method: 'DELETE', token: admin.accessToken, status: 204 }); }
  const old = staff.refreshToken;
  staff = await refresh(old);
  assert.notEqual(old, staff.refreshToken);
  await refresh(old, 401);
  await call('/api/products', { token: staff.accessToken, status: 401 });
  await refresh(staff.refreshToken, 401);
  staff = await login(staffEmail);
  await logout(staff.refreshToken);
  await call('/api/products', { token: staff.accessToken, status: 401 });
  await refresh(staff.refreshToken, 401);
  const email = 'test.' + Date.now() + '@stockguard.test';
  const password = 'TestAccount_2026!';
  const created = await call('/api/staff', { method: 'POST', token: admin.accessToken, body: { email, password, branchId: otherBranch.id }, status: 201 });
  const employee = await login(email, password);
  const list = await call('/api/staff', { token: admin.accessToken });
  assert.ok(list.some(x => x.id === created.id && x.email === email));
  assert.ok(list.every(x => !('passwordHash' in x) && !('password' in x)));
  await call('/api/staff/' + created.id + '/active', { method: 'PATCH', token: admin.accessToken, body: { active: false }, status: 204 });
  await call('/api/products', { token: employee.accessToken, status: 401 });
  await refresh(employee.refreshToken, 401);
  await login(email, password, 401);
  await call('/api/staff/' + created.id + '/active', { method: 'PATCH', token: admin.accessToken, body: { active: true }, status: 204 });
  const reopened = await login(email, password);
  await logout(reopened.refreshToken);
  await call('/api/staff/' + created.id + '/active', { method: 'PATCH', token: admin.accessToken, body: { active: false }, status: 204 });
  await logout(admin.refreshToken);
  await call('/api/staff', { token: admin.accessToken, status: 401 });
  console.log('PASS: ' + checks + ' HTTP checks, including refresh replay, revocation, branch isolation and audit.');
} catch (err) {
  console.error('FAIL after ' + checks + ' HTTP checks:', err.message);
  process.exitCode = 1;
}
