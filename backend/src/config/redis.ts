import { createClient } from 'redis';

let redisClient: ReturnType<typeof createClient> | null = null;

export async function initRedis(): Promise<void> {
  if (!process.env.REDIS_URL) {
    console.warn('⚠ REDIS_URL not set. Redis caching disabled. Set REDIS_URL to enable caching.');
    return;
  }

  try {
    redisClient = createClient({
      url: process.env.REDIS_URL
    });

    redisClient.on('error', (err) => console.error('Redis Client Error', err));

    await redisClient.connect();
    console.log('Redis connected');
  } catch (error) {
    console.log('Redis not available, continuing without cache');
  }
}

export const redis = {
  getClient: () => redisClient,
  async get(key: string): Promise<string | null> {
    if (!redisClient) return null;
    return redisClient.get(key);
  },
  async set(key: string, value: string, expiry?: number): Promise<void> {
    if (!redisClient) return;
    if (expiry) {
      await redisClient.setEx(key, expiry, value);
    } else {
      await redisClient.set(key, value);
    }
  },
  async del(key: string): Promise<void> {
    if (!redisClient) return;
    await redisClient.del(key);
  }
};