import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type Session = { accessToken: string; refreshToken: string; expiresAt: string; role: string; branchId: number; email: string };
export type Branch = { id: number; name: string };
export type Product = { id: number; name: string; quantity: number; expiryDate: string; branchId: number; branchName: string };
export type Draft = Omit<Product, 'id' | 'branchName'>;
export type Staff = { id: number; email: string; role: string; active: boolean; branchId: number; branchName: string };
export type Audit = { id: number; actorId: number; action: string; target: string; createdAt: string };

const base = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5050').replace(/\/$/, '');
const storageKey = 'stockguard_refresh_v2';
export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'ApiError'; }
}
async function request<T>(path: string, method = 'GET', body?: unknown, token?: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(base + '/api/' + path, {
      method, signal: controller.signal,
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      throw new ApiError(response.status, json.message || json.title || (response.status === 403 ? 'Permission denied' : 'Request failed (' + response.status + ')'));
    }
    return response.status === 204 ? undefined as T : await response.json();
  } finally { clearTimeout(timer); }
}

let session: Session | null = null;
let refreshing: Promise<Session> | null = null;
let version = 0;
let listener: (value: Session | null) => void = () => {};
let storageQueue: Promise<void> = Promise.resolve();
function persist(value: string | null): Promise<void> {
  // Web sessions remain in JS memory. Native devices store only the refresh credential.
  if (Platform.OS === 'web') return Promise.resolve();
  const task = storageQueue.catch(() => {}).then(() => value
    ? SecureStore.setItemAsync(storageKey, value)
    : SecureStore.deleteItemAsync(storageKey));
  storageQueue = task;
  return task;
}
async function accept(value: Session, expected: number) {
  if (expected !== version) {
    await request('auth/logout', 'POST', { refreshToken: value.refreshToken }).catch(() => {});
    throw new Error('Session ended');
  }
  await persist(value.refreshToken);
  if (expected !== version) {
    await request('auth/logout', 'POST', { refreshToken: value.refreshToken }).catch(() => {});
    throw new Error('Session ended');
  }
  session = value;
  listener(value);
  return value;
}
async function clear() {
  version += 1; session = null; listener(null);
  await persist(null);
}
function rotate(raw: string): Promise<Session> {
  if (refreshing) return refreshing;
  const expected = version;
  // Several queries can receive 401 together; send only one refresh request.
  refreshing = request<Session>('auth/refresh', 'POST', { refreshToken: raw })
    .then(value => accept(value, expected))
    .catch(async error => {
      if (expected === version && error instanceof ApiError && error.status === 401) await clear();
      throw error;
    }).finally(() => { refreshing = null; });
  return refreshing;
}

export const auth = {
  subscribe(callback: (value: Session | null) => void) {
    listener = callback;
    return () => { listener = () => {}; };
  },
  async login(email: string, password: string) {
    version += 1;
    const expected = version;
    const result = await request<Session>('auth/login', 'POST', { email, password });
    return accept(result, expected);
  },
  async restore() {
    if (Platform.OS === 'web') return;
    const raw = await SecureStore.getItemAsync(storageKey);
    if (raw) await rotate(raw);
  },
  async logout() {
    const raw = session?.refreshToken;
    let failure: unknown;
    try {
      if (raw) await request('auth/logout', 'POST', { refreshToken: raw });
    } catch (err) { failure = err; }
    finally { await clear(); }
    if (failure) throw new Error('Signed out locally. Server revocation could not be confirmed.');
  }
};
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const current = session;
  if (!current) throw new ApiError(401, 'Sign in first');
  let token = current.accessToken;
  if (Date.parse(current.expiresAt) <= Date.now() + 5000) token = (await rotate(current.refreshToken)).accessToken;
  try { return await request<T>(path, method, body, token); }
  catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || !session) throw error;
    // If another request already refreshed the token, reuse its result.
    const next = session.accessToken === token ? await rotate(session.refreshToken) : session;
    return request<T>(path, method, body, next.accessToken);
  }
}
export function daysLeft(date: string) {
  const now = new Date();
  return Math.round((Date.parse(date + 'T00:00:00Z') - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
}
export function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const value = new Date(date + 'T00:00:00Z');
  return !isNaN(value.getTime()) && value.toISOString().slice(0, 10) === date;
}
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong';
