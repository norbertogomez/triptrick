import { fail, ok } from "@/lib/api";
import { env } from "@/lib/env";
import { runPipeline } from "@/jobs/pipeline";

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (authHeader !== `Bearer ${env.CRON_SECRET}`) {
    return fail(401, "Unauthorized");
  }

  try {
    const result = await runPipeline();
    return ok(result);
  } catch (error) {
    return fail(500, error instanceof Error ? error.message : "Cron execution failed");
  }
}
