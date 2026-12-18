// В3b (#1509): конфиг живого прогона Короткой (eval/editions/live.eval.ts). Отдельно от vitest.config.ts: файл не *.test.ts
// (в обычный прогон и CI не попадает), а AI_MODE берётся из окружения (в CI — gemini), а не mock.
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { environment: "node", include: ["eval/editions/live.eval.ts"], testTimeout: 3 * 60 * 60_000 },
});
