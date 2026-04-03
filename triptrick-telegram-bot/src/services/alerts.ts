import { NotificationChannel, NotificationStatus } from "@prisma/client";
import { Telegraf } from "telegraf";

import { prisma } from "@/prisma";
import { formatDealMessage } from "@/utils/format";

export async function sendTelegramAlerts(bot: Telegraf, limit = 25) {
  const pendingDeals = await prisma.deal.findMany({
    take: limit,
    orderBy: [{ createdAt: "desc" }],
    include: {
      flight: true
    }
  });

  let sent = 0;

  for (const deal of pendingDeals) {
    const eligibleUsers = await prisma.user.findMany({
      where: {
        preferences: {
          is: {
            telegramEnabled: true,
            alertsPaused: false,
            minScore: {
              lte: deal.score
            }
          }
        },
        telegramConnection: {
          is: {
            paused: false
          }
        }
      },
      include: {
        telegramConnection: true
      }
    });

    for (const user of eligibleUsers) {
      if (!user.telegramConnection) {
        continue;
      }

      const alreadySent = await prisma.notification.findFirst({
        where: {
          userId: user.id,
          dealId: deal.id,
          channel: NotificationChannel.TELEGRAM,
          status: NotificationStatus.SENT
        }
      });

      if (alreadySent) {
        continue;
      }

      try {
        await bot.telegram.sendMessage(
          user.telegramConnection.chatId,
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

        await prisma.notification.create({
          data: {
            userId: user.id,
            dealId: deal.id,
            channel: NotificationChannel.TELEGRAM,
            status: NotificationStatus.SENT,
            sentAt: new Date(),
            payload: {
              chatId: user.telegramConnection.chatId
            }
          }
        });

        sent += 1;
      } catch (error) {
        await prisma.notification.create({
          data: {
            userId: user.id,
            dealId: deal.id,
            channel: NotificationChannel.TELEGRAM,
            status: NotificationStatus.FAILED,
            error: error instanceof Error ? error.message : "Unknown Telegram error",
            payload: {
              chatId: user.telegramConnection.chatId
            }
          }
        });
      }
    }
  }

  return { scannedDeals: pendingDeals.length, sent };
}
