import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  preview: {
    // Browsers may only open live queries from these origins.
    realtime: { allowedOrigins: ["https://pinebrooktechnologies.com", "https://id.pinebrooktechnologies.com", "http://localhost:3000"] },
  },
  auth: false,
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) return {};
    // New non-default branches expire after a week. Run `neon checkout <name> --create` to make one.
    if (!branch.exists) return { ttl: "7d" };
    return {};
  },
});
