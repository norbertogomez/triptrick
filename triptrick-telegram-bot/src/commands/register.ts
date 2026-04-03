import { Telegraf } from "telegraf";

import { getLatestDeals } from "@/services/deals";
import { linkTelegramUser, setPausedState } from "@/services/linking";
import { formatDealMessage, formatLatestIntro } from "@/utils/format";

export function registerCommands(bot: Telegraf) {
  bot.start(async (ctx) => {
    const payload = ctx.payload?.trim();

    if (!payload) {
      await ctx.reply("Use /start CODE to link your Triptrick account.");
      return;
    }

    const result = await linkTelegramUser({
      code: payload,
      telegramUserId: String(ctx.from.id),
      chatId: String(ctx.chat.id),
      username: ctx.from.username ?? null
    });

    await ctx.reply(result.message);
  });

  bot.command("latest", async (ctx) => {
    const deals = await getLatestDeals(5);
    await ctx.reply(formatLatestIntro(deals.length));

    for (const deal of deals) {
      await ctx.reply(
        formatDealMessage({
          id: deal.id,
          score: deal.score,
          reasons: Array.isArray(deal.reasons) ? (deal.reasons as string[]) : [],
          flight: {
            origin: deal.flight.origin,
            destinationCity: deal.flight.destinationCity,
            destinationCountry: deal.flight.destinationCountry,
            departureAt: deal.flight.departureAt,
            returnDepartureAt: deal.flight.returnDepartureAt,
            nights: deal.flight.nights,
            price: deal.flight.price,
            currency: deal.flight.currency,
            direct: deal.flight.direct,
            stops: deal.flight.stops,
            durationMinutes: deal.flight.durationMinutes,
            bookingLink: deal.flight.bookingLink,
            deepLink: deal.flight.deepLink
          }
        })
      );
    }
  });

  bot.command("pause", async (ctx) => {
    const result = await setPausedState(String(ctx.from.id), true);
    await ctx.reply(result.message);
  });

  bot.command("resume", async (ctx) => {
    const result = await setPausedState(String(ctx.from.id), false);
    await ctx.reply(result.message);
  });
}
