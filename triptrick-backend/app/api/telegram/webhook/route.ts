import { fail, ok } from "@/lib/api";
import { env } from "@/lib/env";
import { handleTelegramWebhook } from "@/telegram/service";

export async function POST(request: Request) {
  const secret = request.headers.get("x-telegram-secret-token");

  if (secret !== env.TELEGRAM_WEBHOOK_SECRET) {
    return fail(401, "Invalid Telegram webhook secret");
  }

  try {
    const body = await request.json();
    await handleTelegramWebhook(body);
    return ok({ received: true });
  } catch (error) {
    return fail(400, error instanceof Error ? error.message : "Telegram webhook failed");
  }
}
