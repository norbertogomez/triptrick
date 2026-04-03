import "dotenv/config";

import { getBot } from "@/bot";
import { sendTelegramAlerts } from "@/services/alerts";

async function main() {
  const bot = getBot();
  const result = await sendTelegramAlerts(bot);
  console.log(JSON.stringify(result, null, 2));
}

void main().catch((error) => {
  console.error(error);
  process.exit(1);
});
