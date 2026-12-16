import type { FlagInfo } from "../info";

export default {
  description:
    "Фон без pg_cron (чат А2б, docs/JOBS.md): все фоновые действия — задания очереди jobs (реестр lib/jobs), их разбирает " +
    "одна ручка /api/cron/tick (Vercel Cron, pg_cron с адресом тика, cron контейнера); сборка глав, сказки, тревоги и сводки " +
    "бота, очистка кэша — через очередь с повторами, а не самовызовами функций. Старые ручки pg_cron (kick, digest, weekly, " +
    "quality-digest, alerts, таймер assemble / tale) — 200 и ничего. Решается окружением (FLAGS_ON), не семьёй. Выключен — как было.",
  owner: "Данил",
  issue: 953,
  scope: "global",
} satisfies FlagInfo;
