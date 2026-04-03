import { Telegraf } from "telegraf";

import { config } from "@/config";
import { registerCommands } from "@/commands/register";

let cachedBot: Telegraf | null = null;

export function getBot() {
  if (!cachedBot) {
    cachedBot = new Telegraf(config.telegramBotToken);
    registerCommands(cachedBot);
  }

  return cachedBot;
}
