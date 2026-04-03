import { addHours } from "date-fns";
import { NextRequest } from "next/server";

import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateLinkCode } from "@/utils/codes";

export async function POST(request: NextRequest) {
  const user = await requireUser(request);

  if (!user) {
    return fail(401, "Unauthorized");
  }

  const code = generateLinkCode();
  const linkCode = await prisma.telegramLinkCode.create({
    data: {
      userId: user.id,
      code,
      expiresAt: addHours(new Date(), 1)
    }
  });

  return ok({
    code: linkCode.code,
    expiresAt: linkCode.expiresAt,
    botUsername: process.env.TELEGRAM_BOT_USERNAME ?? "triptrick_bot",
    command: `/start ${linkCode.code}`
  });
}
