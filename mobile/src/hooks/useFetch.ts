import { useEffect, useState } from 'react';
import { getJson } from '../core/http';

export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true); setError(''); setData(null);
    const timeout = setTimeout(() => controller.abort(), 8000);
    getJson<T>(url, { signal: controller.signal }).then(value => {
      if (active) setData(value);
    }).catch(err => {
      if (active) setError(err.name === 'AbortError' ? 'Request timed out' : String(err.message || err));
    }).finally(() => { clearTimeout(timeout); if (active) setLoading(false); });
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [url, revision]);
  return { data, loading, error, reload: () => setRevision(n => n + 1) };
}
