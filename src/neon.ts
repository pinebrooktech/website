import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  preview: {
    realtime: { allowedOrigins: ["https://pinebrooktechnologies.com", "https://id.pinebrooktechnologies.com", "http://localhost:3000"] },
  },
  auth: false,
  branch: (branch) => {
    if (branch.isDefault) return {};
    if (!branch.exists) return { ttl: "7d" };
    return {};
  },
});
