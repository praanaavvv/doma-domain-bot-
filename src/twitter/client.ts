import { TwitterApi } from "twitter-api-v2";
import Bottleneck from "bottleneck";
import { env } from "../config";
import { logger } from "../logger";

export const twitter = new TwitterApi({
  appKey: env.X_APP_KEY,
  appSecret: env.X_APP_SECRET,
  accessToken: env.X_ACCESS_TOKEN,
  accessSecret: env.X_ACCESS_SECRET
});

export const limiter = new Bottleneck({
  minTime: 2000,
  reservoir: 400,
  reservoirRefreshInterval: 1000 * 60 * 60,
  reservoirRefreshAmount: 50
});

export async function createTweet(text: string) {
  logger.debug({ text }, "Tweeting");
  return limiter.schedule(async () => twitter.v2.tweet(text));
}
