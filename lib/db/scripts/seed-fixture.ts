// А3-9: запись данных фикстуры скриптом seed-fixture (scripts/seed-fixture.ts) — вставки в таблицы семей фикстуры на supabase-js, перенесены без
// изменений (раньше `db.from(…)` стояли прямо в скрипте). Скрипт сам выбирает базу (prod / staging — по секретам workflow) и передаёт
// клиент, поэтому путь Kysely (DATABASE_URL приложения) здесь не применяется. Без server-only: скрипт запускает tsx.
// Возвращается «сырой» ответ supabase-js ({ error }), как раньше: проверяет его `must(…)` в скрипте.
import type { SupabaseClient } from "@supabase/supabase-js";

/** Таблицы, куда пишет сидер (закрытый список). */
export type SeedTable = "families" | "storytellers" | "sessions" | "stories" | "family_entities" | "extras" | "books";

/** Вставка строки / строк демо-данных. */
export function seedInsert(db: SupabaseClient, table: SeedTable, rows: object | object[]) {
  return db.from(table).insert(rows as never);
}

/** Удаление демо-семей по id (каскадом уходит всё остальное). */
export function seedDeleteFamilies(db: SupabaseClient, ids: readonly string[]) {
  return db.from("families").delete().in("id", [...ids]);
}
