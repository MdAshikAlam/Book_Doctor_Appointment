interface CacheEntry<T = unknown> {
  data: T;
  expiresAt: number;
}

export interface CachedFetchOptions {
  ttlMs?: number;
  headers?: HeadersInit;
  persist?: boolean;
  bypassCache?: boolean;
  credentials?: RequestCredentials;
}

const STORAGE_PREFIX = 'bmd_api_cache:';
const MAX_MEMORY_ENTRIES = 300;

const memoryCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function buildCacheKey(url: string, headers?: HeadersInit): string {
  // Scope key if Authorization header is present so authenticated responses never leak across users
  let authSuffix = '';
  if (headers) {
    const normalized = new Headers(headers);
    const auth = normalized.get('Authorization');
    if (auth) {
      authSuffix = `::auth:${auth.slice(-12)}`;
    }
  }
  return `${url}${authSuffix}`;
}

function pruneMemoryCache() {
  const now = Date.now();
  for (const [key, entry] of memoryCache.entries()) {
    if (entry.expiresAt <= now) {
      memoryCache.delete(key);
    }
  }
  while (memoryCache.size >= MAX_MEMORY_ENTRIES) {
    const oldest = memoryCache.keys().next().value;
    if (!oldest) break;
    memoryCache.delete(oldest);
  }
}

function readFromStorage<T>(key: string): CacheEntry<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.expiresAt !== 'number' || parsed.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeToStorage<T>(key: string, entry: CacheEntry<T>) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetches JSON with in-memory + sessionStorage TTL caching and in-flight request deduplication.
 */
export async function cachedFetchJson<T = any>(
  url: string,
  options: CachedFetchOptions = {}
): Promise<T> {
  const {
    ttlMs = 60_000,
    headers,
    persist = true,
    bypassCache = false,
    credentials,
  } = options;

  const key = buildCacheKey(url, headers);
  const now = Date.now();

  if (!bypassCache && ttlMs > 0) {
    const memHit = memoryCache.get(key);
    if (memHit && memHit.expiresAt > now) {
      // Refresh LRU position
      memoryCache.delete(key);
      memoryCache.set(key, memHit);
      return memHit.data as T;
    }

    if (persist) {
      const storageHit = readFromStorage<T>(key);
      if (storageHit) {
        pruneMemoryCache();
        memoryCache.set(key, storageHit);
        return storageHit.data;
      }
    }
  }

  const existingRequest = inFlightRequests.get(key);
  if (existingRequest) {
    return existingRequest as Promise<T>;
  }

  const fetchPromise = (async () => {
    const res = await fetch(url, {
      ...(headers ? { headers } : {}),
      ...(credentials ? { credentials } : {}),
    });

    const data = await res.json();

    if (res.ok && ttlMs > 0 && (data?.status === undefined || data?.status === 'success')) {
      const entry: CacheEntry<T> = {
        data,
        expiresAt: Date.now() + ttlMs,
      };
      pruneMemoryCache();
      memoryCache.set(key, entry);
      if (persist) {
        writeToStorage(key, entry);
      }
    }

    return data as T;
  })();

  inFlightRequests.set(key, fetchPromise);

  try {
    return await fetchPromise;
  } finally {
    inFlightRequests.delete(key);
  }
}

/**
 * Invalidates cached entries whose key contains the given substring (or all entries if omitted).
 */
export function invalidateFrontendCache(matchSubstring?: string): void {
  for (const key of memoryCache.keys()) {
    if (!matchSubstring || key.includes(matchSubstring)) {
      memoryCache.delete(key);
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const storageKey = window.sessionStorage.key(i);
        if (!storageKey || !storageKey.startsWith(STORAGE_PREFIX)) continue;
        const rawKey = storageKey.slice(STORAGE_PREFIX.length);
        if (!matchSubstring || rawKey.includes(matchSubstring)) {
          keysToRemove.push(storageKey);
        }
      }
      keysToRemove.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {
      // Ignore storage access errors
    }
  }
}
