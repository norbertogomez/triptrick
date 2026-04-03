import "dotenv/config";

import { getBot } from "@/bot";
import { config } from "@/config";

async function main() {
  if (!config.telegramWebhookUrl) {
    throw new Error("TELEGRAM_WEBHOOK_URL is required to set the webhook");
  }

  const bot = getBot();
  await bot.telegram.setWebhook(config.telegramWebhookUrl, {
    secret_token: config.telegramWebhookSecret
  });
  console.log(`Webhook set to ${config.telegramWebhookUrl}`);
}

void main().catch((error) => {
  console.error(error);
  process.exit(1);
});
