import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
    env: { AI_MODE: "mock" },
    // Т8: на медленном раннере CI (общая ВМ, PGlite в WASM) тесты падали по таймауту 5 с по умолчанию; в CI — 15 с,
    // локально — прежние значения vitest (тест 5 с, хуки 10 с), чтобы зависание по-прежнему было заметно сразу.
    ...(process.env.CI ? { testTimeout: 15_000, hookTimeout: 15_000 } : {}),
  },
});
