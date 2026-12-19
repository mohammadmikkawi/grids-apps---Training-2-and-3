import { HttpError } from './retry.ts';
export async function getJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = options.signal ? undefined : setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { ...options, signal: options.signal ?? controller.signal });
    if (!response.ok) throw new HttpError(response.status);
    return await response.json() as T;
  } finally { if (timer !== undefined) clearTimeout(timer); }
}
