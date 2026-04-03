import { useMutation } from "@tanstack/react-query";

import { login, register } from "@/services/auth";
import { useAuthStore } from "@/store/auth-store";

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setSession(data);
    }
  });
}

export function useRegister() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: register,
    onSuccess: (data) => {
      setSession(data);
    }
  });
}
