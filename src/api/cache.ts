const DEFAULT_TTL_MS = 60_000;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

export function getCached<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  return entry.data as T;
}

export function isFresh(key: string): boolean {
  const entry = store.get(key);
  return entry != null && entry.expiresAt > Date.now();
}

export function setCached<T>(key: string, data: T, ttlMs = DEFAULT_TTL_MS): void {
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
}

export function invalidateCache(prefix?: string): void {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}

export async function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: { ttlMs?: number; onStale?: (data: T) => void },
): Promise<T> {
  const cached = getCached<T>(key);
  if (cached && isFresh(key)) {
    return cached;
  }

  if (cached && options?.onStale) {
    options.onStale(cached);
    void refresh(key, fetcher, options.ttlMs);
    return cached;
  }

  return refresh(key, fetcher, options?.ttlMs);
}

export function prefetch<T>(key: string, fetcher: () => Promise<T>, ttlMs = DEFAULT_TTL_MS): void {
  if (isFresh(key) || inflight.has(key)) return;
  void refresh(key, fetcher, ttlMs).catch(() => {
    inflight.delete(key);
  });
}

async function refresh<T>(key: string, fetcher: () => Promise<T>, ttlMs = DEFAULT_TTL_MS): Promise<T> {
  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = fetcher()
    .then((data) => {
      setCached(key, data, ttlMs);
      return data;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

export const cacheKeys = {
  products: 'products:list',
  productDetail: (id: number) => `products:detail:${id}`,
};
