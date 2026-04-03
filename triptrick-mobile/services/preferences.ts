import { apiRequest } from "@/services/api";
import { Preferences } from "@/services/types";

export async function getPreferences(token: string) {
  return apiRequest<{
    preferences: Preferences;
    expoPushToken: string | null;
    telegramConnection: {
      chatId: string;
      username?: string | null;
      paused: boolean;
    } | null;
  }>("/api/preferences", {
    token
  });
}

export async function updatePreferences(
  token: string,
  payload: Partial<Preferences> & { expoPushToken?: string | null }
) {
  return apiRequest<{
    preferences: Preferences;
    expoPushToken: string | null;
    telegramConnection: {
      chatId: string;
      username?: string | null;
      paused: boolean;
    } | null;
  }>("/api/preferences", {
    method: "PATCH",
    token,
    body: payload
  });
}
