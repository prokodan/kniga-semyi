// А5-2 (флаг staff_v1; #1120, ADR 0003 §5 п. 3–4): сводка доступов к данным семей за сутки — только числа.
// Чистый модуль (без server-only и базы): строки access_log (действие и семья) → числа → одна строка сводки бота.
// Принцип приватности №1: в сводке нет id семей, псевдонимов, причин, номеров обращений и сотрудников; семей — с порогом k
// (меньше K_MIN показываем «<3», как остальные группы бота).
import { kCount } from "./privacy";
import { escapeHtml } from "./telegram";

/** Строка журнала для сводки: что сделано и в какой семье (больше ничего из журнала не читаем). */
export type AccessRow = { action: string; family_id: string | null };

export type AccessSummary = {
  /** grant_request: запросов break-glass. */
  requests: number;
  /** grant_open: сколько раз доступ открыт (подтверждён). */
  opened: number;
  /** read: чтений данных семьи с открытым доступом (по странице админки). */
  reads: number;
  /** reveal: «Показать данные семьи» по запасному PIN (на 15 мин; пока в staff нет суперадмина). */
  reveals: number;
  /** Сколько разных семей затронуто (открытие или чтение). */
  families: number;
};

/** Действия журнала, которые считаются «доступом к данным семьи». */
const OPEN = new Set(["grant_open", "read", "reveal"]);

export function summarizeAccess(rows: readonly AccessRow[]): AccessSummary {
  const out: AccessSummary = { requests: 0, opened: 0, reads: 0, reveals: 0, families: 0 };
  const families = new Set<string>();
  for (const r of rows) {
    if (r.action === "grant_request") out.requests++;
    else if (r.action === "grant_open") out.opened++;
    else if (r.action === "read") out.reads++;
    else if (r.action === "reveal") out.reveals++;
    if (OPEN.has(r.action) && r.family_id) families.add(r.family_id.toLowerCase());
  }
  out.families = families.size;
  return out;
}

/**
 * Блок сводки бота (HTML Telegram). Всегда два числа-строки, даже если доступов не было: «ноль» тоже сведение для команды.
 * Данные семей — только числа; число семей — с порогом k.
 */
export function accessBlock(s: AccessSummary): string[] {
  const quiet = s.requests + s.opened + s.reads + s.reveals === 0;
  const head = "<b>🔐 Доступ к данным семей за сутки</b>";
  if (quiet) return [head, "Обращений нет — данные семей никто не открывал."];
  const parts = [
    `запросов break-glass ${s.requests}`,
    `открыто ${s.opened}`,
    `чтений ${s.reads}`,
    ...(s.reveals ? [`по PIN ${s.reveals}`] : []),
    `семей ${escapeHtml(kCount(s.families))}`,
  ];
  return [head, parts.join(" · ")];
}

/**
 * Вставить блок перед последним абзацем сводки («Пульт — /menu · /status»), если он такой; иначе — в конец.
 * Сводка не меняется, когда блока нет (флаг выключен или журнал не ответил).
 */
export function withAccessBlock(text: string, block: readonly string[] | null): string {
  if (!block || block.length === 0) return text;
  const html = block.join("\n");
  const at = text.lastIndexOf("\n\n");
  if (at === -1 || !text.slice(at + 2).startsWith("Пульт")) return `${text}\n\n${html}`;
  return `${text.slice(0, at)}\n\n${html}${text.slice(at)}`;
}
