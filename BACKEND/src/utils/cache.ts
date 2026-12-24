import Redis from 'ioredis';
import config from '../config';
import logger from './logger';

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

const MAX_MEMORY_ENTRIES = 1500;

class CacheService {
  private memory = new Map<string, MemoryEntry>();
  private redis: Redis | null = null;
  private redisReady = false;
  private redisFailedOnce = false;

  constructor() {
    this.initRedis();
  }

  private initRedis() {
    if (process.env.NODE_ENV === 'test') {
      return;
    }

    try {
      const client = new Redis({
        host: config.REDIS_HOST,
        port: Number(config.REDIS_PORT) || 6379,
        lazyConnect: true,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 1,
        connectTimeout: 2000,
        retryStrategy: (times) => {
          // Back off up to 30s so offline local dev never spams CPU/logs
          if (times > 3) {
            return null;
          }
          return Math.min(times * 1000, 3000);
        },
      });

      client.on('ready', () => {
        this.redisReady = true;
        this.redisFailedOnce = false;
        logger.info('✅ Redis cache connected');
      });

      client.on('end', () => {
        this.redisReady = false;
      });

      client.on('error', (err) => {
        this.redisReady = false;
        if (!this.redisFailedOnce) {
          this.redisFailedOnce = true;
          logger.warn(
            { err: err.message },
            '⚠️ Redis unavailable — using in-memory TTL cache fallback'
          );
        }
      });

      this.redis = client;
      client.connect().catch(() => {
        // Error handler above handles fallback cleanly
      });
    } catch {
      this.redis = null;
      this.redisReady = false;
    }
  }

  private pruneMemoryIfNeeded() {
    const now = Date.now();
    for (const [k, entry] of this.memory.entries()) {
      if (entry.expiresAt <= now) {
        this.memory.delete(k);
      }
    }
    while (this.memory.size >= MAX_MEMORY_ENTRIES) {
      const oldestKey = this.memory.keys().next().value;
      if (!oldestKey) break;
      this.memory.delete(oldestKey);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    // 1. Check fast in-memory cache first
    const memEntry = this.memory.get(key);
    if (memEntry) {
      if (memEntry.expiresAt > Date.now()) {
        // Refresh insertion order for LRU behavior
        this.memory.delete(key);
        this.memory.set(key, memEntry);
        return JSON.parse(memEntry.value) as T;
      }
      this.memory.delete(key);
    }

    // 2. Fallback to Redis if connected
    if (this.redis && this.redisReady) {
      try {
        const raw = await this.redis.get(key);
        if (raw) {
          const ttl = await this.redis.ttl(key);
          const ttlMs = (ttl > 0 ? ttl : 60) * 1000;
          this.pruneMemoryIfNeeded();
          this.memory.set(key, { value: raw, expiresAt: Date.now() + ttlMs });
          return JSON.parse(raw) as T;
        }
      } catch {
        // Ignore Redis read failures and treat as cache miss
      }
    }

    return null;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (ttlSeconds <= 0) return;

    const serialized = JSON.stringify(value);
    this.pruneMemoryIfNeeded();
    this.memory.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });

    if (this.redis && this.redisReady) {
      try {
        await this.redis.set(key, serialized, 'EX', ttlSeconds);
      } catch {
        // Ignore Redis write failures
      }
    }
  }

  async del(key: string): Promise<void> {
    this.memory.delete(key);
    if (this.redis && this.redisReady) {
      try {
        await this.redis.del(key);
      } catch {
        // Ignore Redis delete failures
      }
    }
  }

  async invalidateByPrefix(prefix: string): Promise<void> {
    for (const key of this.memory.keys()) {
      if (key.startsWith(prefix)) {
        this.memory.delete(key);
      }
    }

    if (this.redis && this.redisReady) {
      try {
        let cursor = '0';
        do {
          const [nextCursor, keys] = await this.redis.scan(
            cursor,
            'MATCH',
            `${prefix}*`,
            'COUNT',
            100
          );
          cursor = nextCursor;
          if (keys.length > 0) {
            await this.redis.del(...keys);
          }
        } while (cursor !== '0');
      } catch {
        // Ignore Redis scan/del failures
      }
    }
  }

  async clear(): Promise<void> {
    this.memory.clear();
    if (this.redis && this.redisReady) {
      try {
        await this.redis.flushdb();
      } catch {
        // Ignore Redis flush failures
      }
    }
  }
}

export const cache = new CacheService();
export default cache;
