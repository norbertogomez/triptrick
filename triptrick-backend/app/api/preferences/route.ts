import { NextRequest } from "next/server";

import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { preferencePatchSchema } from "@/modules/preferences/schemas";

export async function GET(request: NextRequest) {
  const user = await requireUser(request);

  if (!user) {
    return fail(401, "Unauthorized");
  }

  return ok({
    preferences: user.preferences,
    expoPushToken: user.expoPushToken,
    telegramConnection: user.telegramConnection
  });
}

export async function PATCH(request: NextRequest) {
  const user = await requireUser(request);

  if (!user) {
    return fail(401, "Unauthorized");
  }

  try {
    const body = preferencePatchSchema.parse(await request.json());

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        expoPushToken: body.expoPushToken !== undefined ? body.expoPushToken ?? null : undefined,
        preferences: {
          upsert: {
            update: {
              minScore: body.minScore,
              weekendOnly: body.weekendOnly,
              directOnly: body.directOnly,
              maxPrice: body.maxPrice,
              preferredTripMinDays: body.preferredTripMinDays,
              preferredTripMaxDays: body.preferredTripMaxDays,
              alertsPaused: body.alertsPaused,
              telegramEnabled: body.telegramEnabled,
              pushEnabled: body.pushEnabled
            },
            create: {
              minScore: body.minScore ?? 70,
              weekendOnly: body.weekendOnly ?? false,
              directOnly: body.directOnly ?? false,
              maxPrice: body.maxPrice ?? null,
              preferredTripMinDays: body.preferredTripMinDays ?? 2,
              preferredTripMaxDays: body.preferredTripMaxDays ?? 4,
              alertsPaused: body.alertsPaused ?? false,
              telegramEnabled: body.telegramEnabled ?? true,
              pushEnabled: body.pushEnabled ?? true
            }
          }
        }
      },
      include: {
        preferences: true,
        telegramConnection: true
      }
    });

    return ok({
      preferences: updatedUser.preferences,
      expoPushToken: updatedUser.expoPushToken,
      telegramConnection: updatedUser.telegramConnection
    });
  } catch (error) {
    return fail(400, error instanceof Error ? error.message : "Invalid preferences payload");
  }
}
