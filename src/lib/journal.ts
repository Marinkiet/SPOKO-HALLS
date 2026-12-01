import { useCallback, useState } from 'react';

const KEY = 'kunoxok.journal.v1';

/**
 * Evidence journal storage. localStorage today.
 * Replace `load` and `save` with Supabase calls when auth is added.
 */
function load(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function save(ids: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable: keep in memory only */
  }
}

export function useJournal() {
  const [found, setFound] = useState<string[]>(load);
  const add = useCallback((id: string) => {
    setFound((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      save(next);
      return next;
    });
  }, []);
  return { found, add };
}
