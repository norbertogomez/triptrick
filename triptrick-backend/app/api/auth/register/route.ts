import { created, fail } from "@/lib/api";
import { registerUser } from "@/modules/auth/service";
import { registerSchema } from "@/modules/auth/schemas";

export async function POST(request: Request) {
  try {
    const body = registerSchema.parse(await request.json());
    const result = await registerUser(body);

    return created({
      token: result.token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        preferences: result.user.preferences
      }
    });
  } catch (error) {
    return fail(400, error instanceof Error ? error.message : "Registration failed");
  }
}
