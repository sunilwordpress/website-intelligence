import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"]
  },
  resolve: {
    alias: {
      "@website-intelligence/event-schema": "/packages/event-schema/src/index.ts",
      "@website-intelligence/sdk": "/packages/sdk/src/index.ts",
      "@website-intelligence/ui": "/packages/ui/src/index.ts"
    }
  }
});
