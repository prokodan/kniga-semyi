import "server-only";
// #452: хранение решений семьи (таблица family_decisions, миграция 20261203010000). Без базы (локально, mock) — память
// процесса. До migrate таблицы нет: чтение отдаёт пусто, запись — «не получилось» (блок «Решения» виден, кнопки ответят
// сообщением). Строка = (семья, вид, подпись вопроса): choice — решение семьи, payload — данные рядом (перевод рецепта).
import { decisionsDb, type StoredDecision } from "@/lib/db/decisions";
import type { DecisionKind } from "./shared";

export type { StoredDecision };

const g = globalThis as { __familyDecisions?: Map<string, StoredDecision[]> };
const memory = (): Map<string, StoredDecision[]> => (g.__familyDecisions ??= new Map<string, StoredDecision[]>());

export async function loadDecisions(familyId: string): Promise<StoredDecision[]> {
  const db = decisionsDb();
  if (!db) return structuredClone(memory().get(familyId) ?? []);
  return db.loadDecisions(familyId);
}

/**
 * Записать решение и / или данные. Поля, которых нет в patch, не трогаем: решение семьи и перевод рецепта пишут разные
 * места одной строки и друг друга не затирают.
 */
export async function saveDecision(familyId: string, kind: DecisionKind, key: string, patch: { choice?: string | null; payload?: Record<string, unknown> }): Promise<boolean> {
  const now = new Date().toISOString();
  const db = decisionsDb();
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
  return db.saveDecision(familyId, kind, key, patch);
}
