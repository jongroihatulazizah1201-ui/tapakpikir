'use client';

interface CacheEntry<T> {
  data: T;
  ts: number;
}

const store = new Map<string, CacheEntry<unknown>>();
const DEFAULT_TTL_MS = 30_000;

export function bacaCache<T>(key: string, ttlMs = DEFAULT_TTL_MS): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > ttlMs) {
    return null;
  }
  return entry.data as T;
}

export function simpanCache<T>(key: string, data: T): void {
  store.set(key, { data, ts: Date.now() });
}

export function hapusSemuaCache(): void {
  store.clear();
}
