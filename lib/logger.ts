import Pino from "pino";

export const logger = Pino({
  name: "onboarding",
  level: process.env.LOG_LEVEL || "debug",
});
