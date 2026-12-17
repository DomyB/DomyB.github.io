import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    globalSetup: "./tests/global-setup.ts",
    env: { DATABASE_URL: "file:./data/test.db", STRIPE_SECRET_KEY: "", RESEND_API_KEY: "" },
  },
});
