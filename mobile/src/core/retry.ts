export class HttpError extends Error {
  readonly status: number;
  constructor(status: number) { super('HTTP ' + status); this.status = status; }
}
export const retryable = (error: unknown) => !(error instanceof HttpError) || error.status === 408 || error.status === 429 || error.status >= 500;
export async function retry<T>(action: () => Promise<T>, options: {
  attempts?: number; baseDelay?: number; pause?: (ms: number) => Promise<void>; shouldRetry?: (e: unknown) => boolean;
} = {}): Promise<T> {
  const { attempts = 3, baseDelay = 300, pause = ms => new Promise(resolve => setTimeout(resolve, ms)), shouldRetry = retryable } = options;
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 10 || !Number.isFinite(baseDelay) || baseDelay < 0) throw new RangeError('Invalid retry options');
  for (let i = 0; ; i++) {
    try { return await action(); }
    catch (error) {
      if (i + 1 >= attempts || !shouldRetry(error)) throw error;
      await pause(baseDelay * 2 ** i);
    }
  }
}
