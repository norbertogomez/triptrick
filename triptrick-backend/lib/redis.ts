import Redis from "ioredis";

import { env } from "@/lib/env";

declare global {
  var redisGlobal: Redis | undefined;
}

export const redis =
  global.redisGlobal ??
  new Redis(env.REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: 2
  });

if (process.env.NODE_ENV !== "production") {
  global.redisGlobal = redis;
}

export async function ensureRedisConnection() {
  if (redis.status === "wait") {
    await redis.connect();
  }
}
