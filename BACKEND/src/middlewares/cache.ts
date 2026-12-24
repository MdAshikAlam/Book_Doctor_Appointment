import { Request, Response, NextFunction } from 'express';
import cache from '../utils/cache';
import { UserRole } from '../models/User';

export type CacheScope = 'public' | 'branch' | 'userOrPublic';

export interface CacheMiddlewareOptions {
  prefix: string;
  ttlSeconds: number;
  scope?: CacheScope;
  cacheControl?: string;
}

interface CachedPayload {
  statusCode: number;
  body: unknown;
}

function buildSortedQuery(query: Request['query']): string {
  const keys = Object.keys(query).sort();
  if (keys.length === 0) return '';
  return keys
    .map((k) => {
      const val = query[k];
      const normalized = Array.isArray(val) ? val.join(',') : String(val ?? '');
      return `${encodeURIComponent(k)}=${encodeURIComponent(normalized)}`;
    })
    .join('&');
}

function resolveScopeKey(req: Request, scope: CacheScope): string {
  const user = (req as any).user;
  const branchId = (req as any).branchId;

  if (scope === 'branch') {
    const staffRoles = [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.DOCTOR];
    if (user && staffRoles.includes(user.role)) {
      return `branch:${branchId || 'missing'}`;
    }
    return 'public';
  }

  if (scope === 'userOrPublic') {
    if (user && user.role !== UserRole.SUPER_ADMIN) {
      return `user:${user.id}`;
    }
    return 'public';
  }

  return 'public';
}

/**
 * Caches successful JSON GET responses by route, sorted query string, and optional tenant/user scope.
 */
export const cacheResponse = ({
  prefix,
  ttlSeconds,
  scope = 'public',
  cacheControl,
}: CacheMiddlewareOptions) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') {
      return next();
    }

    const scopeKey = resolveScopeKey(req, scope);
    const queryStr = buildSortedQuery(req.query);
    const routePath = `${req.baseUrl}${req.path}`;
    const cacheKey = `${prefix}:${scopeKey}:${routePath}${queryStr ? `?${queryStr}` : ''}`;

    try {
      const cached = await cache.get<CachedPayload>(cacheKey);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        if (cacheControl) {
          res.setHeader('Cache-Control', cacheControl);
        }
        return res.status(cached.statusCode).json(cached.body);
      }
    } catch {
      // Proceed to controller if cache lookup throws
    }

    res.setHeader('X-Cache', 'MISS');
    if (cacheControl) {
      res.setHeader('Cache-Control', cacheControl);
    }

    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      if (res.statusCode === 200) {
        cache.set<CachedPayload>(cacheKey, { statusCode: 200, body }, ttlSeconds).catch(() => {});
      }
      return originalJson(body);
    }) as Response['json'];

    return next();
  };
};

/**
 * Invalidates all cached keys matching the given prefixes after a successful mutation response.
 */
export const invalidateCache = (...prefixes: string[]) => {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        Promise.all(prefixes.map((p) => cache.invalidateByPrefix(p))).catch(() => {});
      }
    });
    next();
  };
};
