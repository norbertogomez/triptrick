import "dotenv/config";

function required(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

export const config = {
  databaseUrl: required("DATABASE_URL"),
  directDatabaseUrl: process.env.DIRECT_DATABASE_URL,
  telegramBotToken: required("TELEGRAM_BOT_TOKEN"),
  telegramBotUsername: process.env.TELEGRAM_BOT_USERNAME ?? "triptrick_bot",
  telegramBotMode: process.env.TELEGRAM_BOT_MODE ?? "polling",
  telegramWebhookUrl: process.env.TELEGRAM_WEBHOOK_URL,
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET ?? "telegram-webhook-secret",
  appUrl: process.env.APP_URL ?? "http://localhost:3000"
};
