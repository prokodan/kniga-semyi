import type { FlagInfo } from "../info";

export default {
  description:
    "Repository на обычном Postgres (А3в, ADR 0001 §2.1): области из lib/db/sql/areas.ts с prod: false ходят в базу через " +
    "Kysely + pg (DATABASE_URL — пулер Supabase), а не через supabase-js / PostgREST. Пилот — хранилище бота (bot_users, " +
    "bot_settings). Семьи разницы не видят. Решается окружением. В FLAGS_ON Production не ставить: область переводится в " +
    "прод своим PR (prod: true). Выключен или нет DATABASE_URL — прежний путь supabase-js.",
  owner: "Данил",
  issue: 952,
  scope: "global",
} satisfies FlagInfo;
