import { z } from "zod";

const Env = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().default(8080),

  DOMA_SUBGRAPH_URL: z.string().url(),
  DOMA_POLL_API_URL: z.string().url(),
  DOMA_API_KEY: z.string().min(1),

  X_APP_KEY: z.string().min(1),
  X_APP_SECRET: z.string().min(1),
  X_ACCESS_TOKEN: z.string().min(1),
  X_ACCESS_SECRET: z.string().min(1),

  TELEGRAM_BOT_TOKEN: z.string().min(1),
  TELEGRAM_WEBHOOK_SECRET: z.string().min(16),

  REDIS_URL: z.string().url()
});

export const env = Env.parse(process.env);
