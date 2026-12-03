import "server-only";
// #452: хранение решений семьи (таблица family_decisions, миграция 20261203010000). Без базы (локально, mock) — память
// процесса. До migrate таблицы нет: чтение отдаёт пусто, запись — «не получилось» (блок «Решения» виден, кнопки ответят
// сообщением). Строка = (семья, вид, подпись вопроса): choice — решение семьи, payload — данные рядом (перевод рецепта).
import { getDbOrNull } from "@/lib/db";
import type { DecisionKind } from "./shared";

export interface StoredDecision {
  kind: DecisionKind;
  key: string;
  choice: string | null;
  payload: Record<string, unknown>;
  decided_at: string | null;
}

const g = globalThis as { __familyDecisions?: Map<string, StoredDecision[]> };
const memory = (): Map<string, StoredDecision[]> => (g.__familyDecisions ??= new Map<string, StoredDecision[]>());

/** Таблицы ещё нет (до migrate) — PostgREST: 42P01 / PGRST205. */
const missingTable = (e: { code?: string; message?: string } | null) => Boolean(e && (e.code === "42P01" || e.code === "PGRST205" || /family_decisions/.test(e.message ?? "")));

export async function loadDecisions(familyId: string): Promise<StoredDecision[]> {
  const db = getDbOrNull();
  if (!db) return structuredClone(memory().get(familyId) ?? []);
  const { data, error } = await db.from("family_decisions").select("kind, key, choice, payload, decided_at").eq("family_id", familyId);
  if (error) {
    if (!missingTable(error)) console.warn(`[decisions] ${familyId.slice(0, 8)}: чтение — ${error.message}`);
    return [];
  }
  return ((data ?? []) as StoredDecision[]).map((d) => ({ ...d, payload: d.payload && typeof d.payload === "object" ? d.payload : {} }));
}

/**
 * Записать решение и / или данные. Поля, которых нет в patch, не трогаем: решение семьи и перевод рецепта пишут разные
 * места одной строки и друг друга не затирают.
 */
export async function saveDecision(familyId: string, kind: DecisionKind, key: string, patch: { choice?: string | null; payload?: Record<string, unknown> }): Promise<boolean> {
  const now = new Date().toISOString();
  const db = getDbOrNull();
  if (!db) {
    const list = memory().get(familyId) ?? [];
    let row = list.find((d: StoredDecision) => d.kind === kind && d.key === key);
    if (!row) list.push((row = { kind, key, choice: null, payload: {}, decided_at: null }));
    if ("choice" in patch) {
      row.choice = patch.choice ?? null;
      row.decided_at = patch.choice ? now : null;
    }
    if (patch.payload) row.payload = structuredClone(patch.payload);
    memory().set(familyId, list);
    return true;
  }
  const values = {
    family_id: familyId,
    kind,
    key,
    ...("choice" in patch ? { choice: patch.choice ?? null, decided_at: patch.choice ? now : null } : {}),
    ...(patch.payload ? { payload: patch.payload } : {}),
  };
  const { error } = await db.from("family_decisions").upsert(values, { onConflict: "family_id,kind,key" });
  if (error) {
    console.warn(`[decisions] ${familyId.slice(0, 8)}: запись ${kind} — ${error.message}`);
    return false;
  }
  return true;
}
