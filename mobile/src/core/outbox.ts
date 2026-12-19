export type Note = { id: string; text: string; createdAt: string };
export function enqueue(queue: Note[], note: Note): Note[] {
  if (!note.id.trim() || !note.text.trim()) throw new Error('Note ID and text are required');
  if (queue.some(item => item.id === note.id)) return queue;
  return [...queue, { ...note, text: note.text.trim() }];
}
export async function flush(queue: Note[], send: (note: Note) => Promise<void>, checkpoint: (remaining: Note[]) => Promise<void> = async () => {}) {
  let remaining = [...queue];
  let sent = 0;
  // Keep the failed item and everything after it. IDs remain stable across retries.
  while (remaining.length) {
    try {
      await send(remaining[0]);
      const next = remaining.slice(1);
      await checkpoint(next);
      remaining = next;
      sent++;
    } catch (error) {
      return { remaining, sent, error: error instanceof Error ? error.message : String(error) };
    }
  }
  return { remaining, sent, error: null };
}
