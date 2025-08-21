import pino from "pino";
export const logger = pino({
  name: "domains-bot",
  level: process.env.NODE_ENV === "production" ? "info" : "debug"
});
