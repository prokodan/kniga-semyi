// Л2b-1 (#1307, флаг book_any_lang; решения Данила 16.12): ручные правки семьи в главе — на любом языке книги.
// Правка — абзац целиком на языке строки book_chapters; хранится отдельно от текста сборщика (колонка book_chapters.manual),
// поэтому пересборка и перевод её не перетирают: сборщик и перевод пишут text, показ накладывает правки (applyManual).
//   • Правка помнит, к какому абзацу оригинала она относится (хэш абзаца главной строки на момент правки). Оригинал
//     изменился (пересборка, правка оригинала) — правка остаётся, флажок check: «ваша правка сохранена — проверьте».
//   • Правка оригинала → переводы главы заново (job.ts: ключ manualKey во входе перевода), кроме ручных абзацев перевода:
//     они так и накладываются при показе (с флажком, если их абзац оригинала изменился).
// Чистые функции, без server-only: их зовут сборка (job.ts), показ (Л2c) и тесты. Запись — saveManualEdit (порт BookRepo).
import type { BookChapter, BookLang } from "@/lib/types";

/** Абзацы текста главы — как chapterParas (back.ts), без её импортов (модуль читает и показ главы). */
export const chapterParas = (text: string): string[] =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

export interface ManualEdit {
  /** Абзац главы (с 0) на языке строки — по абзацам текста строки (chapterParas) */
  paragraph: number;
  /** Текст семьи */
  text: string;
  /** Хэш абзаца оригинала (главной строки, с её ручными правками) на этом месте в момент правки */
  origin: string;
  at: string;
}

/** Абзац для показа: текст и пометки. manual — правка семьи; check — оригинал изменился после правки. */
export interface ShownParagraph {
  text: string;
  manual: boolean;
  check: boolean;
}

/**
 * Хэш абзаца (без лишних пробелов) — короткий, для сравнения «тот же абзац оригинала». FNV-1a двумя проходами: без
 * node:crypto, чтобы модуль читал и клиентский показ главы (Л2c).
 */
export function paraHash(text: string): string {
  const s = text.replace(/\s+/g, " ").trim();
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c ^ (i & 0xff), 0x01000193) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

/** Разбор колонки manual: мусор — пусто, правки по возрастанию номера абзаца, на абзац — одна (последняя). */
export function readManual(raw: unknown): ManualEdit[] {
  if (!Array.isArray(raw)) return [];
  const by = new Map<number, ManualEdit>();
  for (const x of raw) {
    const e = (x ?? {}) as Partial<ManualEdit>;
    if (typeof e.paragraph !== "number" || !Number.isInteger(e.paragraph) || e.paragraph < 0 || typeof e.text !== "string" || !e.text.trim()) continue;
    by.set(e.paragraph, { paragraph: e.paragraph, text: e.text.trim(), origin: typeof e.origin === "string" ? e.origin : "", at: typeof e.at === "string" ? e.at : "" });
  }
  return [...by.values()].sort((a, b) => a.paragraph - b.paragraph);
}

/**
 * Где правка сейчас: абзац, чей оригинал тот же, что при правке (сначала свой номер, потом поиск — пересборка сдвинула
 * абзацы); не нашли — свой номер (не дальше последнего абзаца) и check: оригинал изменился.
 */
function placeOf(edit: ManualEdit, originParas: readonly string[], count: number): { at: number; check: boolean } | null {
  if (!count) return null;
  const hashes = originParas.map(paraHash);
  if (hashes[edit.paragraph] === edit.origin) return { at: edit.paragraph, check: false };
  const moved = hashes.indexOf(edit.origin);
  if (moved >= 0 && moved < count) return { at: moved, check: false };
  return { at: Math.min(edit.paragraph, count - 1), check: true };
}

/**
 * Наложить ручные правки на абзацы строки. originParas — абзацы оригинала, с которыми сверяется правка: у главной строки —
 * её собственный текст сборщика, у перевода — текст оригинала с его ручными правками (то, что переводили).
 */
export function applyManual(paras: readonly string[], edits: readonly ManualEdit[], originParas: readonly string[]): ShownParagraph[] {
  const out: ShownParagraph[] = paras.map((text) => ({ text, manual: false, check: false }));
  for (const e of edits) {
    const p = placeOf(e, originParas, out.length);
    if (!p) continue;
    out[p.at] = { text: e.text, manual: true, check: p.check || Boolean(out[p.at]!.manual && out[p.at]!.check) };
  }
  return out;
}

/** Абзацы оригинала с его ручными правками — то, что переводится (и с чем сверяются правки переводов). */
export function originWithManual(main: Pick<BookChapter, "text">, edits: readonly ManualEdit[]): string[] {
  const paras = chapterParas(main.text ?? "");
  return applyManual(paras, edits, paras).map((p) => p.text);
}

/** Ключ ручных правок оригинала: изменился — переводы главы заново (job.ts хранит его в scores.manualKey перевода). */
export function manualKey(edits: readonly ManualEdit[]): string {
  return edits.length ? paraHash(edits.map((e) => `${e.paragraph}:${e.text}`).join("\n")) : "";
}

/** Есть ли у строки правка, которую надо проверить (оригинал изменился) — для флажка «ваша правка сохранена — проверьте». */
export function needsCheck(shown: readonly ShownParagraph[]): boolean {
  return shown.some((p) => p.manual && p.check);
}

/** Текст флажка (Л2c показывает рядом с абзацем). */
export const MANUAL_CHECK_NOTE = "Ваша правка сохранена — проверьте: рассказ в этом месте изменился";

/**
 * Записать правку абзаца (text пустой — убрать правку, абзац снова как у сборщика). Возвращает новый список правок
 * строки; хэш оригинала — по абзацам оригинала, с которыми строка сверяется (originParas, как у applyManual).
 */
export function recordEdit(edits: readonly ManualEdit[], i: { paragraph: number; text: string; originParas: readonly string[]; at: string }): ManualEdit[] {
  const rest = edits.filter((e) => e.paragraph !== i.paragraph);
  const text = i.text.trim();
  if (!text) return rest;
  const origin = paraHash(i.originParas[i.paragraph] ?? "");
  return [...rest, { paragraph: i.paragraph, text, origin, at: i.at }].sort((a, b) => a.paragraph - b.paragraph);
}

// ---------- запись (порт BookRepo) ----------

export interface ManualRepo {
  blockChapters(key: ManualKey): Promise<BookChapter[]>;
  chapterManual(key: ManualKey): Promise<Partial<Record<string, unknown>>>;
  saveChapterManual(key: ManualKey, lang: BookLang, manual: ManualEdit[]): Promise<void>;
}
type ManualKey = { familyId: string; storytellerId: string; block: BookChapter["block"] };

export class ManualEditError extends Error {}

/** Главная строка главы (язык оригинала): scores.origin = её язык; иначе — русская, если она не перевод. */
export function mainRowOf(rows: readonly BookChapter[]): BookChapter | null {
  const s = (r: BookChapter) => (r.scores ?? {}) as { origin?: unknown; from?: unknown };
  return rows.find((r) => s(r).origin === r.lang) ?? rows.find((r) => r.lang === "ru" && (typeof s(r).from !== "string" || s(r).from === "ru")) ?? null;
}

/**
 * Л2b-1: правка семьи — абзац `paragraph` главы на языке `lang`. Пишет только колонку manual этой строки (текст сборщика
 * не трогает). Правка оригинала — переводы соберутся заново при следующем заходе сборщика (manualKey), кроме их ручных
 * абзацев. Права и флаг проверяет ручка (Л2c: requireFamily(token, "edit") и book_any_lang).
 */
export async function saveManualEdit(repo: ManualRepo, key: ManualKey, i: { lang: BookLang; paragraph: number; text: string; now?: Date }): Promise<{ edits: ManualEdit[]; origin: boolean }> {
  const rows = await repo.blockChapters(key);
  const row = rows.find((r) => r.lang === i.lang);
  const main = mainRowOf(rows);
  if (!row?.text?.trim() || !main?.text?.trim()) throw new ManualEditError("Главы на этом языке ещё нет");
  const paras = chapterParas(row.text);
  if (!Number.isInteger(i.paragraph) || i.paragraph < 0 || i.paragraph >= paras.length) throw new ManualEditError("Такого абзаца в главе нет");
  const manual = await repo.chapterManual(key);
  const own = readManual(manual[i.lang]);
  const isMain = row.lang === main.lang;
  const originParas = isMain ? chapterParas(main.text) : originWithManual(main, readManual(manual[main.lang]));
  const edits = recordEdit(own, { paragraph: i.paragraph, text: i.text, originParas, at: (i.now ?? new Date()).toISOString() });
  await repo.saveChapterManual(key, i.lang, edits);
  return { edits, origin: isMain };
}
