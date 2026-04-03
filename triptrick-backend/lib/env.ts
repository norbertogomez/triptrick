import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1),
  DIRECT_DATABASE_URL: z.string().min(1).optional(),
  REDIS_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  KIWI_API_KEY: z.string().min(1).optional(),
  KIWI_API_BASE_URL: z.string().url().default("https://tequila-api.kiwi.com"),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_BOT_USERNAME: z.string().default("triptrick_bot"),
  TELEGRAM_WEBHOOK_SECRET: z.string().default("telegram-webhook-secret"),
  CRON_SECRET: z.string().default("internal-cron-secret"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  EXPO_ACCESS_TOKEN: z.string().optional(),
  EXPO_PUSH_URL: z.string().url().default("https://exp.host/--/api/v2/push/send"),
  DEFAULT_ORIGIN: z.string().length(3).default("PMI"),
  DEAL_SCORE_THRESHOLD: z.coerce.number().min(0).max(100).default(70),
  EXTREME_CHEAPNESS_THRESHOLD: z.coerce.number().min(0).max(1).default(0.55),
  FLIGHT_LOOKAHEAD_DAYS: z.coerce.number().int().positive().default(120),
  FLEXIBLE_DATE_RANGE_DAYS: z.coerce.number().int().min(0).max(7).default(3),
  CRON_EXPRESSION: z.string().default("0 */4 * * *"),
  ROUTE_HISTORY_WINDOW_DAYS: z.coerce.number().int().positive().default(90)
});

const parsed = envSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  DIRECT_DATABASE_URL: process.env.DIRECT_DATABASE_URL,
  REDIS_URL: process.env.REDIS_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  KIWI_API_KEY: process.env.KIWI_API_KEY,
  KIWI_API_BASE_URL: process.env.KIWI_API_BASE_URL,
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  TELEGRAM_BOT_USERNAME: process.env.TELEGRAM_BOT_USERNAME,
  TELEGRAM_WEBHOOK_SECRET: process.env.TELEGRAM_WEBHOOK_SECRET,
  CRON_SECRET: process.env.CRON_SECRET,
  APP_URL: process.env.APP_URL,
  EXPO_ACCESS_TOKEN: process.env.EXPO_ACCESS_TOKEN,
  EXPO_PUSH_URL: process.env.EXPO_PUSH_URL,
  DEFAULT_ORIGIN: process.env.DEFAULT_ORIGIN,
  DEAL_SCORE_THRESHOLD: process.env.DEAL_SCORE_THRESHOLD,
  EXTREME_CHEAPNESS_THRESHOLD: process.env.EXTREME_CHEAPNESS_THRESHOLD,
  FLIGHT_LOOKAHEAD_DAYS: process.env.FLIGHT_LOOKAHEAD_DAYS,
  FLEXIBLE_DATE_RANGE_DAYS: process.env.FLEXIBLE_DATE_RANGE_DAYS,
  CRON_EXPRESSION: process.env.CRON_EXPRESSION,
  ROUTE_HISTORY_WINDOW_DAYS: process.env.ROUTE_HISTORY_WINDOW_DAYS
});

if (!parsed.success) {
  const message = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");

  throw new Error(`Invalid environment configuration: ${message}`);
}

export const env = parsed.data;
