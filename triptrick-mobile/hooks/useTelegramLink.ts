import { useMutation } from "@tanstack/react-query";

import { createTelegramLinkCode } from "@/services/telegram";
import { useAuthStore } from "@/store/auth-store";

export function useTelegramLink() {
  const token = useAuthStore((state) => state.token);

  return useMutation({
    mutationFn: async () => {
      if (!token) {
        throw new Error("Sign in required");
      }

      return createTelegramLinkCode(token);
    }
  });
}
