import "dotenv/config";
import express from "express";
import { env } from "./config";
import { logger } from "./logger";
import { mountTelegramWebhook } from "./telegram/bot";
import { startIndexer } from "./indexer";

const app = express();

app.get("/health", (_req, res) => res.json({ ok: true }));

const { path: tgPath } = mountTelegramWebhook(app);
logger.info({ tgPath }, "Telegram webhook ready");

const stopIndexer = startIndexer(30000);

const server = app.listen(env.PORT, () => {
  logger.info(`API listening on :${env.PORT}`);
});

function shutdown() {
  logger.info("Shutting down...");
  stopIndexer();
  server.close(() => process.exit(0));
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
