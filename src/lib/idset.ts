import { useCallback, useState } from 'react';

function load(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function save(key: string, ids: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* storage unavailable: keep in memory only */
  }
}

/** A list of ids remembered between visits. Used for viewed works and lit candles. */
export function useIdSet(key: string) {
  const [ids, setIds] = useState<string[]>(() => load(key));
  const add = useCallback(
    (id: string) =>
      setIds((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        save(key, next);
        return next;
      }),
    [key],
  );
  const toggle = useCallback(
    (id: string) =>
      setIds((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
        save(key, next);
        return next;
      }),
    [key],
  );
  const remove = useCallback(
    (id: string) =>
      setIds((prev) => {
        const next = prev.filter((x) => x !== id);
        save(key, next);
        return next;
      }),
    [key],
  );
  return { ids, add, toggle, remove };
}
