import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    globalSetup: "./tests/global-setup.ts",
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL || "postgres://postgres:postgres@localhost:5432/el_even_test",
      DATABASE_URL_UNPOOLED: "",
      STRIPE_SECRET_KEY: "",
      RESEND_API_KEY: "",
    },
  },
});
