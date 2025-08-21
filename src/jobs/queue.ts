import { Queue } from "bullmq";
import IORedis from "ioredis";
import { env } from "../config";

export type JobPayload = {
  kind: "tweet" | "telegram";
  priority: number;      // 1 (highest)..10 (lowest)
  text: string;
  channelId?: string;    // telegram chat id if kind=telegram
};

const connection = new IORedis(env.REDIS_URL);

export const postQueue = new Queue<JobPayload>("post-queue", {
  connection
});
