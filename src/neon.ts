import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  preview: {
    // Browsers may only open live queries from these origins.
    realtime: { allowedOrigins: ["https://pinebrooktechnologies.com", "https://id.pinebrooktechnologies.com", "http://localhost:3000"] },
  },
  auth: false,
  functions: {
    uptime: {
      name: "Uptime relay",
      source: "./functions/uptime.ts",
      env: {
        // Kept as deployed when unset locally, so a plain `neon deploy` never wipes them.
        APP_URL: { value: process.env.APP_URL, required: false, onUndefined: "skip" },
        CRON_SECRET: { value: process.env.CRON_SECRET, required: false, onUndefined: "skip" },
      },
    },
  },
  triggers: {
    "uptime-every-5-min": { type: "schedule", function: "uptime", cron: "*/5 * * * *" },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) return {};
    // New non-default branches expire after a week. Run `neon checkout <name> --create` to make one.
    if (!branch.exists) return { ttl: "7d" };
    return {};
  },
});
