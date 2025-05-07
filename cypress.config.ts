import { loadEnvConfig } from "@next/env";
import { defineConfig } from "cypress";

loadEnvConfig(process.cwd());

export default defineConfig({
  e2e: {
    baseUrl: process.env.DOMAIN ?? "http://localhost:3000",
    video: false,
    screenshotOnRunFailure: true,
    viewportHeight: 1080,
    viewportWidth: 1920,
    defaultCommandTimeout: 6000,
    chromeWebSecurity: false,
    env: {
      ...process.env,
    },
  },
});
