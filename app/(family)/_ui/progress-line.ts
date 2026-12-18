// #101: строка прогресса интервью под полосой разделов — чистая функция, её проверяют тесты.
import { makeT, type T } from "@/lib/i18n/translate";
import type { LifeBlock } from "@/lib/types";

const RU = makeT("ru");

/** То, что отдаёт движок интервью в `progress` (lib/interview/engine.ts → Progress); всё необязательно — старые ответы. */
export interface InterviewProgressView {
  doneBlocks?: LifeBlock[];
  block?: { id: LifeBlock; position: number; total: number } | null;
  followups?: { asked: number; max: number };
  /** В1a (флаг book_editions): глава версии книги — «Глава 2 из 5»; без версии поля нет */
  chapter?: { id: string; number: number; total: number };
}

/**
 * «Вопрос 2 из 5 в разделе „Детство“ · уточнение 1 из 3».
 * Для уточнения без номера (переспрос имени) — просто «· уточнение». Нет данных — null (строку не показываем).
 */
export function progressLine(p: InterviewProgressView | null | undefined, kind: "question" | "followup", blockTitle: string, t: T = RU): string | null {
  const b = p?.block;
  const parts: string[] = [];
  if (b && b.total > 0) parts.push(t("iv.pl.q", { pos: b.position, total: b.total, title: blockTitle }));
  else parts.push(t("iv.pl.block", { title: blockTitle }));
  if (kind === "followup") {
    const f = p?.followups;
    parts.push(f && f.asked > 0 ? t("iv.pl.fu", { n: Math.min(f.asked, f.max), of: f.max }) : t("iv.pl.fu0"));
  }
  return parts.join(" · ");
}

/** Состояние раздела в полосе: пройден ✓, текущий (жёлтый акцент), будущий (приглушённо). */
export function blockState(id: LifeBlock, order: readonly LifeBlock[], current: LifeBlock | null, done: readonly LifeBlock[]): "done" | "current" | "future" {
  if (id === current) return "current";
  if (done.includes(id)) return "done";
  // Без данных движка (запасной путь по банку) разделы до текущего считаем пройденными: идём строго по порядку.
  if (current && done.length === 0 && order.indexOf(id) < order.indexOf(current)) return "done";
  return "future";
}

/** Запасной путь без движка (идём по банку сами): прогресс по локальному списку пройденных вопросов. */
export function localProgress(
  questions: readonly { id: string; block: LifeBlock }[],
  done: ReadonlySet<string>,
  current: { id: string; block: LifeBlock },
): InterviewProgressView {
  const inBlock = questions.filter((q) => q.block === current.block);
  const closed = inBlock.filter((q) => q.id !== current.id && done.has(q.id)).length;
  const blocks = [...new Set(questions.map((q) => q.block))];
  return {
    doneBlocks: blocks.filter((b) => questions.filter((q) => q.block === b).every((q) => done.has(q.id))),
    block: { id: current.block, position: Math.min(closed + 1, inBlock.length), total: inBlock.length },
    followups: { asked: 0, max: 3 },
  };
}

/**
 * Д3a (флаг design_v3): полоса вопросов текущей темы на экране записи v3 — по одному отрезку на вопрос темы:
 * до текущего — «done», текущий — «current», дальше — «future». Нет данных о теме — null (экран показывает полосу разделов).
 */
export function questionSteps(p: InterviewProgressView | null | undefined): ("done" | "current" | "future")[] | null {
  const b = p?.block;
  if (!b || !(b.total > 0)) return null;
  const total = Math.min(Math.floor(b.total), 40); // тема — не больше 40 вопросов; отрезки не мельче пальца
  const pos = Math.min(Math.max(Math.floor(b.position), 1), total);
  return Array.from({ length: total }, (_, i) => (i + 1 < pos ? "done" : i + 1 === pos ? "current" : "future"));
}
