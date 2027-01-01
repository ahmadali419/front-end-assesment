import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": path("./src"), "server-only": path("./tests/mocks/server-only.ts") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    env: { MOCK_LATENCY_MS: "0", SIMULATOR_INTERVAL_MS: "0" },
    restoreMocks: true,
    unstubGlobals: true,
    testTimeout: 20_000,
  },
});
