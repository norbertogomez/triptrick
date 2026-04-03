import { apiRequest } from "@/services/api";

export function createTelegramLinkCode(token: string) {
  return apiRequest<{
    code: string;
    expiresAt: string;
    botUsername: string;
    command: string;
  }>("/api/telegram/link", {
    method: "POST",
    token
  });
}
