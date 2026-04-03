import { apiRequest } from "@/services/api";
import { AuthResponse } from "@/services/types";

export function login(input: { email: string; password: string }) {
  return apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: input
  });
}

export function register(input: { email: string; password: string; name?: string }) {
  return apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: input
  });
}
