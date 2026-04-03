import { runComputeStatsJob } from "@/jobs/compute-stats";
import { runDetectDealsJob } from "@/jobs/detect-deals";
import { runFetchFlightsJob } from "@/jobs/fetch-flights";
import { runNotifyUsersJob } from "@/jobs/notify-users";
import { ensureRedisConnection, redis } from "@/lib/redis";

const PIPELINE_LOCK_KEY = "triptrick:cron:pipeline-lock";

export async function runPipeline() {
  await ensureRedisConnection();
  const lock = await redis.set(PIPELINE_LOCK_KEY, Date.now().toString(), "EX", 1800, "NX");

  if (!lock) {
    return {
      locked: true
    };
  }

  try {
    const fetched = await runFetchFlightsJob();
    const stats = await runComputeStatsJob();
    const deals = await runDetectDealsJob();
    const notifications = await runNotifyUsersJob();

    return {
      locked: false,
      fetched,
      stats,
      deals,
      notifications
    };
  } finally {
    await redis.del(PIPELINE_LOCK_KEY);
  }
}
