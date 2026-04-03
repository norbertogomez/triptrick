import { NotificationChannel, NotificationStatus } from "@prisma/client";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { sendTelegramDealAlert } from "@/telegram/service";

async function sendExpoPushNotification(expoPushToken: string, title: string, body: string) {
  const response = await fetch(env.EXPO_PUSH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(env.EXPO_ACCESS_TOKEN ? { Authorization: `Bearer ${env.EXPO_ACCESS_TOKEN}` } : {})
    },
    body: JSON.stringify({
      to: expoPushToken,
      sound: "default",
      title,
      body
    })
  });

  if (!response.ok) {
    throw new Error(`Expo push failed with status ${response.status}`);
  }
}

export async function runNotifyUsersJob() {
  const users = await prisma.user.findMany({
    include: {
      preferences: true,
      telegramConnection: true
    }
  });
  const deals = await prisma.deal.findMany({
    where: {
      createdAt: {
        gte: new Date(Date.now() - 1000 * 60 * 60 * 24)
      }
    },
    include: {
      flight: true
    }
  });

  let notificationsSent = 0;

  for (const user of users) {
    if (!user.preferences || user.preferences.alertsPaused) {
      continue;
    }

    for (const deal of deals) {
      const reasons = Array.isArray(deal.reasons) ? (deal.reasons as string[]) : [];

      if (deal.score < user.preferences.minScore) {
        continue;
      }

      if (user.preferences.weekendOnly && !reasons.includes("perfect weekend trip")) {
        continue;
      }

      if (user.preferences.directOnly && !deal.flight.direct) {
        continue;
      }

      if (
        user.preferences.maxPrice !== null &&
        user.preferences.maxPrice !== undefined &&
        deal.flight.price > user.preferences.maxPrice
      ) {
        continue;
      }

      if (user.preferences.telegramEnabled && user.telegramConnection && !user.telegramConnection.paused) {
        const telegramAlreadySent = await prisma.notification.findFirst({
          where: {
            userId: user.id,
            dealId: deal.id,
            channel: NotificationChannel.TELEGRAM,
            status: NotificationStatus.SENT
          }
        });

        if (!telegramAlreadySent) {
          await sendTelegramDealAlert(user.id, deal.id);
          notificationsSent += 1;
        }
      }

      if (user.preferences.pushEnabled && user.expoPushToken) {
        const pushAlreadySent = await prisma.notification.findFirst({
          where: {
            userId: user.id,
            dealId: deal.id,
            channel: NotificationChannel.EXPO_PUSH,
            status: NotificationStatus.SENT
          }
        });

        if (pushAlreadySent) {
          continue;
        }

        const title = `Triptrick: €${deal.flight.price} to ${deal.flight.destinationCity}`;
        const body = reasons.join(" | ") || "Fresh flight deal";

        try {
          await sendExpoPushNotification(user.expoPushToken, title, body);
          await prisma.notification.create({
            data: {
              userId: user.id,
              dealId: deal.id,
              channel: NotificationChannel.EXPO_PUSH,
              status: NotificationStatus.SENT,
              sentAt: new Date(),
              payload: {
                token: user.expoPushToken
              }
            }
          });
          notificationsSent += 1;
        } catch (error) {
          await prisma.notification.create({
            data: {
              userId: user.id,
              dealId: deal.id,
              channel: NotificationChannel.EXPO_PUSH,
              status: NotificationStatus.FAILED,
              error: error instanceof Error ? error.message : "Unknown Expo error",
              payload: {
                token: user.expoPushToken
              }
            }
          });
        }
      }
    }
  }

  return {
    candidateDeals: deals.length,
    notificationsSent
  };
}
