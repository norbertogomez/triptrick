import { fail, ok } from "@/lib/api";
import { loginUser } from "@/modules/auth/service";
import { loginSchema } from "@/modules/auth/schemas";

export async function POST(request: Request) {
  try {
    const body = loginSchema.parse(await request.json());
    const result = await loginUser(body);

    return ok({
      token: result.token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        preferences: result.user.preferences,
        telegramConnection: result.user.telegramConnection
      }
    });
  } catch (error) {
    return fail(400, error instanceof Error ? error.message : "Login failed");
  }
}
