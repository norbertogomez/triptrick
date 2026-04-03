import { NotificationChannel, NotificationStatus } from "@prisma/client";
import { Telegraf } from "telegraf";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { serializeDeal } from "@/modules/deals/serializer";
import { listDeals } from "@/modules/deals/service";

let bot: Telegraf | null = null;
let initialized = false;

function formatDealMessage(deal: ReturnType<typeof serializeDeal>) {
  const reasons = Array.isArray(deal.reasons) ? deal.reasons.join(" | ") : "";

  return [
    `🔥 ${deal.flight.origin} → ${deal.flight.destinationCity} for €${deal.flight.price}`,
    `${new Date(deal.flight.departureAt).toISOString()} | ${deal.flight.nights} nights | ${deal.flight.direct ? "Direct" : `${deal.flight.stops} stops`}`,
    `Score: ${deal.score}/100`,
    reasons,
    deal.flight.bookingLink ?? deal.flight.deepLink ?? "No booking link available"
  ]
    .filter(Boolean)
    .join("\n");
}

function getBot() {
  if (!env.TELEGRAM_BOT_TOKEN) {
    throw new Error("TELEGRAM_BOT_TOKEN is required for Telegram features");
  }

  if (!bot) {
    bot = new Telegraf(env.TELEGRAM_BOT_TOKEN);
  }

  if (!initialized) {
    registerTelegramCommands(bot);
    initialized = true;
  }

  return bot;
}

function registerTelegramCommands(telegramBot: Telegraf) {
  telegramBot.start(async (ctx) => {
    const payload = ctx.payload?.trim();

    if (!payload) {
      await ctx.reply("Use /start CODE to link your Triptrick account.");
      return;
    }

    const linkCode = await prisma.telegramLinkCode.findFirst({
      where: {
        code: payload,
        consumedAt: null,
        expiresAt: {
          gt: new Date()
        }
      },
      include: {
        user: true
      }
    });

    if (!linkCode) {
      await ctx.reply("That linking code is invalid or expired.");
      return;
    }

    await prisma.$transaction([
      prisma.telegramConnection.upsert({
        where: { userId: linkCode.userId },
        update: {
          telegramUserId: String(ctx.from.id),
          chatId: String(ctx.chat.id),
          username: ctx.from.username ?? null,
          paused: false
        },
        create: {
          userId: linkCode.userId,
          telegramUserId: String(ctx.from.id),
          chatId: String(ctx.chat.id),
          username: ctx.from.username ?? null
        }
      }),
      prisma.telegramLinkCode.update({
        where: { id: linkCode.id },
        data: {
          consumedAt: new Date()
        }
      })
    ]);

    await ctx.reply(`Triptrick linked successfully for ${linkCode.user.email}.`);
  });

  telegramBot.command("latest", async (ctx) => {
    const deals = await listDeals(5);

    if (deals.length === 0) {
      await ctx.reply("No deals available yet. Check back soon.");
      return;
    }

    for (const deal of deals) {
      await ctx.reply(formatDealMessage(serializeDeal(deal)));
    }
  });

  telegramBot.command("pause", async (ctx) => {
    await prisma.telegramConnection.updateMany({
      where: {
        telegramUserId: String(ctx.from.id)
      },
      data: {
        paused: true
      }
    });

    await ctx.reply("Telegram alerts paused.");
  });

  telegramBot.command("resume", async (ctx) => {
    await prisma.telegramConnection.updateMany({
      where: {
        telegramUserId: String(ctx.from.id)
      },
      data: {
        paused: false
      }
    });

    await ctx.reply("Telegram alerts resumed.");
  });
}

export async function handleTelegramWebhook(update: unknown) {
  const telegramBot = getBot();
  await telegramBot.handleUpdate(update as never);
}

export async function sendTelegramDealAlert(userId: string, dealId: string) {
  const telegramBot = getBot();
  const connection = await prisma.telegramConnection.findUnique({
    where: { userId }
  });

  if (!connection || connection.paused) {
    return null;
  }

  const deal = await prisma.deal.findUnique({
    where: { id: dealId },
    include: {
      flight: true
    }
  });

  if (!deal) {
    return null;
  }

  await telegramBot.telegram.sendMessage(
    connection.chatId,
    formatDealMessage(serializeDeal(deal))
  );

  return prisma.notification.create({
    data: {
      userId,
      dealId,
      channel: NotificationChannel.TELEGRAM,
      status: NotificationStatus.SENT,
      sentAt: new Date(),
      payload: {
        chatId: connection.chatId
      }
    }
  });
}
