import express from "express";
import { Bot } from "grammy";
import { env } from "../config";
import { logger } from "../logger";

export const bot = new Bot(env.TELEGRAM_BOT_TOKEN);

bot.command("start", async (ctx) => {
  await ctx.reply("Hi! Use /subscribe, /trending, /prefs.");
});

bot.command("subscribe", async (ctx) => {
  // TODO: persist user chat in DB
  await ctx.reply("Subscribed! You'll receive domain updates here.");
});

bot.command("trending", async (ctx) => {
  await ctx.reply("Top trending domains:\n• example.xyz (87)\n• example.ai (84)");
});

export async function telegramSend(chatId: string, text: string) {
  return bot.api.sendMessage(chatId, text);
}

export function mountTelegramWebhook(app: express.Express) {
  app.use(express.json());
  const path = `/tg/${env.TELEGRAM_WEBHOOK_SECRET}`;
  app.post(path, (req, res) => {
    bot.handleUpdate(req.body);
    res.sendStatus(200);
  });
  logger.info({ path }, "Telegram webhook mounted");
  return { path };
}
