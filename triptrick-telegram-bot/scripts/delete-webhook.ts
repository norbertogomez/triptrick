import "dotenv/config";

import { getBot } from "@/bot";

async function main() {
  const bot = getBot();
  await bot.telegram.deleteWebhook();
  console.log("Webhook deleted");
}

void main().catch((error) => {
  console.error(error);
  process.exit(1);
});
