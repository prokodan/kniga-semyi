// Отдельный тестовый проект vitest — контракт ObjectStore на НАСТОЯЩЕМ S3 (#956, А3б): MinIO в job e2e и Supabase Storage по
// S3-протоколу (workflow storage-s3-check, #957). Основной `npm test` его не видит (файлы `*.s3test.ts`, не `*.test.ts`), чтобы
// обычные прогоны не зависели от сети и docker. Запуск: `npm run test:s3` с S3_TEST_ENDPOINT / S3_TEST_ACCESS_KEY / S3_TEST_SECRET_KEY
// (остальное — в шапке lib/db/storage/s3-real.s3test.ts). Без S3_TEST_ENDPOINT проект падает, а не «пропускает»: зелёный
// прогон без S3 ничего бы не доказывал.
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["lib/db/storage/**/*.s3test.ts"],
    exclude: ["node_modules/**", ".next/**"],
    env: { AI_MODE: "mock" },
    testTimeout: 120_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
