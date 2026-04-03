import { prisma } from "@/prisma";

export async function linkTelegramUser(params: {
  code: string;
  telegramUserId: string;
  chatId: string;
  username?: string | null;
}) {
  const linkCode = await prisma.telegramLinkCode.findFirst({
    where: {
      code: params.code.trim().toUpperCase(),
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
    return {
      ok: false as const,
      message: "That linking code is invalid or expired. Generate a fresh one in the app and try again."
    };
  }

  await prisma.$transaction([
    prisma.telegramConnection.upsert({
      where: {
        userId: linkCode.userId
      },
      update: {
        telegramUserId: params.telegramUserId,
        chatId: params.chatId,
        username: params.username ?? null,
        paused: false
      },
      create: {
        userId: linkCode.userId,
        telegramUserId: params.telegramUserId,
        chatId: params.chatId,
        username: params.username ?? null,
        paused: false
      }
    }),
    prisma.telegramLinkCode.update({
      where: {
        id: linkCode.id
      },
      data: {
        consumedAt: new Date()
      }
    })
  ]);

  return {
    ok: true as const,
    message: `Triptrick linked successfully for ${linkCode.user.email}. Use /latest to see active deals.`
  };
}

export async function setPausedState(telegramUserId: string, paused: boolean) {
  const connection = await prisma.telegramConnection.findFirst({
    where: {
      telegramUserId
    },
    include: {
      user: {
        include: {
          preferences: true
        }
      }
    }
  });

  if (!connection) {
    return {
      ok: false as const,
      message: "No Triptrick account is linked to this Telegram user yet. Start with /start CODE."
    };
  }

  await prisma.$transaction([
    prisma.telegramConnection.update({
      where: {
        id: connection.id
      },
      data: {
        paused
      }
    }),
    prisma.preference.upsert({
      where: {
        userId: connection.userId
      },
      update: {
        alertsPaused: paused
      },
      create: {
        userId: connection.userId,
        alertsPaused: paused
      }
    })
  ]);

  return {
    ok: true as const,
    message: paused ? "Telegram alerts paused." : "Telegram alerts resumed."
  };
}
