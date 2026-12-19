export type Task<T> = () => Promise<T>;
export type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

// The result order matches the input order even when workers finish at different times.
export async function runLimited<T>(tasks: Task<T>[], limit: number): Promise<Outcome<T>[]> {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');
  const results = new Array<Outcome<T>>(tasks.length);
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const index = next++;
      try { results[index] = { ok: true, value: await tasks[index]() }; }
      catch (error) { results[index] = { ok: false, error: error instanceof Error ? error.message : String(error) }; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}
