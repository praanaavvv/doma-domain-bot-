import { Worker } from "bullmq";
import IORedis from "ioredis";
import { env } from "../config";
import { createTweet } from "../twitter/client";
import { telegramSend } from "../telegram/bot";
import { logger } from "../logger";

const connection = new IORedis(env.REDIS_URL);

type JobPayload = {
  kind: "tweet" | "telegram";
  priority: number;
  text: string;
  channelId?: string;
};

new Worker<JobPayload>(
  "post-queue",
  async (job) => {
    const j = job.data;
    if (j.kind === "tweet") {
      await createTweet(j.text);
      logger.info({ id: job.id }, "Tweet posted");
    } else if (j.kind === "telegram" && j.channelId) {
      await telegramSend(j.channelId, j.text);
      logger.info({ id: job.id, to: j.channelId }, "Telegram message posted");
    } else {
      logger.warn({ id: job.id, data: j }, "Unknown job or missing channelId");
    }
  },
  {
    connection,
    concurrency: 3
  }
);

logger.info("Worker started");
