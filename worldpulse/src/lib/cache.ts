import { Redis } from '@upstash/redis';

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    redis = Redis.fromEnv();
  }
  return redis;
}

// Fallback mémoire quand Redis n'est pas configuré (évite le spam API en dev)
const memCache = new Map<string, { data: unknown; expiresAt: number }>();

export async function getCached<T>(key: string): Promise<T | null> {
  // 1. Cache mémoire
  const mem = memCache.get(key);
  if (mem && mem.expiresAt > Date.now()) return mem.data as T;

  // 2. Redis
  try {
    const data = await getRedis().get<T>(key);
    return data ?? null;
  } catch {
    return null;
  }
}

export async function setCached<T>(key: string, data: T, ttlSeconds: number): Promise<void> {
  memCache.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
  try {
    await getRedis().setex(key, ttlSeconds, data);
  } catch {
    // Silently fail — le cache mémoire prend le relais
  }
}
