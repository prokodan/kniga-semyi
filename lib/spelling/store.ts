import "server-only";
// Флаг name_spelling: хранение правок написания (таблица family_spellings, миграция 20261205150000). Без базы (локально,
// mock) — память процесса. До migrate таблицы нет: чтение отдаёт пусто (тексты как раньше), запись — false.
import { getDbOrNull } from "@/lib/db";
import type { FamilySpelling } from "@/lib/types";
import type { SpellingEdit } from "./match";

export type NewSpelling = SpellingEdit & Pick<FamilySpelling, "entity_id" | "source">;

const g = globalThis as { __familySpellings?: Map<string, FamilySpelling[]> };
const memory = (): Map<string, FamilySpelling[]> => (g.__familySpellings ??= new Map<string, FamilySpelling[]>());

/** Таблицы ещё нет (до migrate) — PostgREST: 42P01 / PGRST205. */
const missingTable = (e: { code?: string; message?: string } | null) => Boolean(e && (e.code === "42P01" || e.code === "PGRST205" || /family_spellings/.test(e.message ?? "")));

/** Правки семьи по времени (старые первыми). Сбой чтения — пусто: показ как раньше, страница не падает. */
export async function loadSpellings(familyId: string): Promise<FamilySpelling[]> {
  const db = getDbOrNull();
  if (!db) return structuredClone(memory().get(familyId) ?? []);
  const { data, error } = await db.from("family_spellings").select("*").eq("family_id", familyId).order("created_at", { ascending: true }).order("id", { ascending: true });
  if (error) {
    if (!missingTable(error)) console.warn(`[spelling] ${familyId.slice(0, 8)}: чтение — ${error.message}`);
    return [];
  }
  return (data ?? []) as FamilySpelling[];
}

/** Сохранить правку «было → стало». Пустая пара (ничего не поменялось) — не пишем. */
export async function saveSpelling(familyId: string, row: NewSpelling): Promise<boolean> {
  const ru = Boolean(row.from_ru && row.to_ru);
  const ko = Boolean(row.from_ko && row.to_ko);
  if (!ru && !ko) return false;
  const values = {
    entity_id: row.entity_id ?? null,
    from_ru: ru ? row.from_ru! : null,
    to_ru: ru ? row.to_ru! : null,
    from_ko: ko ? row.from_ko! : null,
    to_ko: ko ? row.to_ko! : null,
    source: row.source,
  };
  const db = getDbOrNull();
  if (!db) {
    const list = memory().get(familyId) ?? [];
    // время строго растёт: 10 правок за секунду идут по порядку
    const prev = list.at(-1)?.created_at;
    const now = new Date(Math.max(Date.now(), prev ? Date.parse(prev) + 1 : 0)).toISOString();
    list.push({ id: crypto.randomUUID(), family_id: familyId, created_at: now, ...values });
    memory().set(familyId, list);
    return true;
  }
  const { error } = await db.from("family_spellings").insert({ family_id: familyId, ...values });
  if (error) {
    console.warn(`[spelling] ${familyId.slice(0, 8)}: запись — ${error.message}`);
    return false;
  }
  return true;
}
