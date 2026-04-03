import "dotenv/config";

import { getBot } from "@/bot";
import { config } from "@/config";

async function main() {
  const bot = getBot();

  if (config.telegramBotMode === "webhook") {
    console.log("Triptrick Telegram bot loaded in webhook mode. Configure your backend webhook endpoint and use scripts/set-webhook.ts to register it.");
    return;
  }

  await bot.launch();
  console.log(`Triptrick Telegram bot started in polling mode as @${config.telegramBotUsername}`);

  const shutdown = async () => {
    await bot.stop();
    process.exit(0);
  };

  process.once("SIGINT", () => void shutdown());
  process.once("SIGTERM", () => void shutdown());
}

void main().catch((error) => {
  console.error(error);
  process.exit(1);
});
