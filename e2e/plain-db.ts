// С2: доступ тестов к базе, когда сайт работает без Supabase — обычный Postgres (DATABASE_URL) и S3 (workflow kz1).
// С локальным Supabase (job e2e) не используется: там прежний createClient.
import { Client } from "pg";

/** Сайт теста — на обычном Postgres: Supabase не задан, файлы в S3 (то же правило, что isPlainPostgres в lib/env.ts). */
export const plainDb = (): boolean => !process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.STORAGE_DRIVER === "s3" && Boolean(process.env.DATABASE_URL);

export async function pgQuery<T extends object>(text: string, params: unknown[] = []): Promise<T[]> {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    return (await c.query<T>(text, params)).rows;
  } finally {
    await c.end();
  }
}

/** Вставить истории (имена колонок — из кода теста). */
export async function pgInsertStories(rows: readonly Record<string, unknown>[]): Promise<void> {
  for (const row of rows) {
    const cols = Object.keys(row);
    const marks = cols.map((_, i) => "$" + (i + 1));
    await pgQuery("insert into public.stories (" + cols.join(", ") + ") values (" + marks.join(", ") + ")", Object.values(row));
  }
}
