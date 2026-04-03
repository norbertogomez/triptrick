import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getPreferences, updatePreferences } from "@/services/preferences";
import { Preferences } from "@/services/types";
import { useAuthStore } from "@/store/auth-store";

export function usePreferences() {
  const token = useAuthStore((state) => state.token);
  const syncPreferences = useAuthStore((state) => state.updatePreferences);

  return useQuery({
    queryKey: ["preferences", token],
    queryFn: async () => {
      if (!token) {
        throw new Error("Sign in required");
      }

      const response = await getPreferences(token);
      syncPreferences(response);
      return response;
    },
    enabled: Boolean(token)
  });
}

export function useUpdatePreferences() {
  const token = useAuthStore((state) => state.token);
  const syncPreferences = useAuthStore((state) => state.updatePreferences);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Partial<Preferences> & { expoPushToken?: string | null }) => {
      if (!token) {
        throw new Error("Sign in required");
      }

      return updatePreferences(token, payload);
    },
    onSuccess: (data) => {
      syncPreferences(data);
      queryClient.setQueryData(["preferences", token], data);
    }
  });
}
