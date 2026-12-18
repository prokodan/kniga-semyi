// Л1e (#1273, флаг review_v2): проверка носителями v2 — чистая логика ядра. Без server-only и без node:* — модуль читают
// страница носителя (клиент), админка, разбор находок и тесты.
//
// Задание = целевой язык (ru, kk, ko, en, uk, tr — ТР4) + тип (phrases | ui | book) + размер (S / M / L). Хранится в review_links
// (#232 / #353): pair = «ru-<язык>», kind = тип, ui_lang = язык носителя, items_set = «v2:<размер>:<карточек>».
// Карточка — строка review_items: persona = «v2:<ref>» (ref — что именно проверяем: файл и ключ, никогда не семья),
// title = группа, source_text = русский исходник, model_text = текст на целевом языке, prompt_version = «control:ok|fix» у
// контрольной карточки. Ответ — review_feedback (paragraph = -1): terms.v2 = { v, fix?, voice?, dictated? }, skipped — «Не уверен».
import type { TranscribeHint } from "@/lib/ai/types";
import {
  REVIEW_TASK_LANGS,
  REVIEW_TASK_SIZES,
  REVIEW_TASK_TYPES,
  REVIEW_VOICE_MARKS,
  type ReviewTaskLang,
  type ReviewTaskSize,
  type ReviewTaskType,
  type ReviewVerdict,
  type ReviewVoiceMark,
} from "@/lib/types";

export const isTaskLang = (v: unknown): v is ReviewTaskLang => typeof v === "string" && (REVIEW_TASK_LANGS as readonly string[]).includes(v);
export const isTaskType = (v: unknown): v is ReviewTaskType => typeof v === "string" && (REVIEW_TASK_TYPES as readonly string[]).includes(v);
export const isTaskSize = (v: unknown): v is ReviewTaskSize => v === "S" || v === "M" || v === "L";
export const isVoiceMark = (v: unknown): v is ReviewVoiceMark => typeof v === "string" && (REVIEW_VOICE_MARKS as readonly string[]).includes(v);

/** Ссылка v2 — по типу задания в review_links.kind (у старых ссылок text | terms | null). */
export const isV2Kind = (kind: unknown): kind is ReviewTaskType => isTaskType(kind);

/** Пара задания: исходник всегда ru. */
export const pairOf = (lang: ReviewTaskLang) => `ru-${lang}`;
export function langOfPair(pair: string): ReviewTaskLang | null {
  const m = /^ru-([a-z]{2})$/.exec(pair);
  return m && isTaskLang(m[1]) ? m[1] : null;
}

export const itemsSetOf = (size: ReviewTaskSize, cards: number) => `v2:${size}:${cards}`;
export function sizeOfItemsSet(itemsSet: string): ReviewTaskSize | null {
  const m = /^v2:([SML]):/.exec(itemsSet);
  return m && isTaskSize(m[1]) ? m[1] : null;
}
export const isV2ItemsSet = (itemsSet: string) => itemsSet.startsWith("v2:");

/** Сколько займёт: ≈ 30 с на карточку, округление до 5 минут, не меньше 5. */
export function sessionMinutes(cards: number): number {
  return Math.max(5, Math.round((cards * 0.5) / 5) * 5);
}

// ---------------- карточки каталога ----------------

/** Тип строки review_items для типа задания. */
export type CardKind = "phrase" | "ui_string" | "chapter";
export const CARD_KIND: Readonly<Record<ReviewTaskType, CardKind>> = {
  phrases: "phrase",
  ui: "ui_string",
  book: "chapter",
};

/**
 * Карточка каталога — то, что можно показать носителю. ref — адрес правки: «phrase:<источник>:<id>», «ui:<ключ словаря>»,
 * «book:<id материала>». Тексты — только каталог и вымышленные (банк, движок, словарь, банк качества); не семьи.
 */
export interface CatalogCard {
  ref: string;
  kind: CardKind;
  /** Группа: вид фразы (question, bridge, …), раздел словаря (ui:record) или заголовок текста книги */
  group: string;
  /** Русский исходник (для ru-задания — тот же текст) */
  source: string;
  /** Что проверяет носитель — на целевом языке */
  text: string;
  /** Скриншот экрана (тип «Интерфейс») — путь в репозитории docs/design/v3/screens/… */
  screen?: string | null;
  /** Есть ли голос студийной библиотеки (тип «Фраза») */
  audio?: boolean;
  /** id материала банка качества (тип «Книга») */
  itemRef?: string | null;
}

export const PERSONA_PREFIX = "v2:";
export const personaOf = (ref: string) => `${PERSONA_PREFIX}${ref}`.slice(0, 300);
export const refOfPersona = (persona: string): string | null => (persona.startsWith(PERSONA_PREFIX) ? persona.slice(PERSONA_PREFIX.length) : null);

/** Контрольная карточка: известный ответ. ok — показан принятый текст (ждём 👍), fix — показан старый неверный (ждём ✏️ / ❓). */
export type ControlExpect = "ok" | "fix";
export const CONTROL_PREFIX = "control:";
export const controlTag = (e: ControlExpect) => `${CONTROL_PREFIX}${e}`;
export function controlOf(promptVersion: string | null | undefined): ControlExpect | null {
  if (promptVersion === "control:ok") return "ok";
  if (promptVersion === "control:fix") return "fix";
  return null;
}
export interface ControlCard extends CatalogCard {
  expect: ControlExpect;
}

/** Принятая правка перевода по словам (находка «Качества»: глоссарий, промпт, имена…): было → стало. */
export interface WordFix {
  wrong: string;
  right: string;
}

/** Короче — слишком часто встречается частью других слов, контрольная вышла бы ложной. */
const WORD_FIX_MIN = 3;

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Слово (или словосочетание) целиком: не часть другого слова. */
const wordRe = (w: string, flags = "u") => new RegExp(`(?<![\\p{L}\\p{N}])${escRe(w)}(?![\\p{L}\\p{N}])`, flags);

/**
 * Л4c (#1287): контрольные «Книги» — абзац с известной принятой правкой (правки перевода — по словам, а не по тексту
 * карточки). Ждём ✏️ / ❓ (fix):
 *   • в переводе абзаца уже стоит старое неверное слово правки — абзац как есть;
 *   • в переводе стоит принятое слово — абзац со словом, заменённым обратно на неверное (известная ошибка).
 * «👍»-контрольных по правкам нет: верное слово ещё не значит, что верен весь абзац (их даёт согласие носителей).
 * Каждой правке — одна карточка, каждой карточке — одна правка. Чистая функция.
 */
export function bookFixControls(cards: readonly CatalogCard[], fixes: readonly WordFix[]): ControlCard[] {
  const out: ControlCard[] = [];
  const used = new Set<string>();
  const norm = (s: string) => s.replace(/\s+/g, " ").trim();
  for (const f of fixes) {
    const wrong = norm(f.wrong);
    const right = norm(f.right);
    if (wrong.length < WORD_FIX_MIN || right.length < WORD_FIX_MIN || wrong.toLowerCase() === right.toLowerCase()) continue;
    const has = (c: CatalogCard, w: string) => wordRe(w, "iu").test(c.text);
    const asIs = cards.find((c) => !used.has(c.ref) && has(c, wrong));
    if (asIs) {
      out.push({ ...asIs, expect: "fix" });
      used.add(asIs.ref);
      continue;
    }
    const withRight = cards.find((c) => !used.has(c.ref) && has(c, right));
    if (withRight) {
      out.push({ ...withRight, text: withRight.text.replace(wordRe(right, "iu"), wrong), expect: "fix" });
      used.add(withRight.ref);
    }
  }
  return out;
}

// ---------------- ответ на карточку ----------------

export const ANSWER_KEY = "v2";
export const FIX_MAX = 600;

export interface CardAnswer {
  v: ReviewVerdict;
  /** ✏️ — как правильно (текстом или надиктовано и поправлено) */
  fix?: string | null;
  /** Отметки голоса (тип «Фраза») */
  voice?: ReviewVoiceMark[];
  /** Правку надиктовали (запись → расшифровка) */
  dictated?: boolean;
}

export class AnswerError extends Error {}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Тело сохранения ответа: { item_id, skipped?: true } — «Не уверен — пропустить»; { item_id, v, fix?, voice?, dictated? } —
 * ответ. ✏️ без текста правки, но с отметками голоса — можно (голос неверный, текст верный).
 */
export function parseAnswer(body: unknown): {
  itemId: string;
  skipped: boolean;
  answer: CardAnswer | null;
} {
  if (!body || typeof body !== "object") throw new AnswerError("тело");
  const b = body as Record<string, unknown>;
  const itemId = typeof b.item_id === "string" ? b.item_id : "";
  if (!/^[0-9a-f-]{36}$/i.test(itemId)) throw new AnswerError("item_id");
  if (b.skipped === true) return { itemId, skipped: true, answer: null };
  const v = b.v;
  if (v !== "ok" && v !== "fix" && v !== "unclear") throw new AnswerError("v");
  const answer: CardAnswer = { v };
  if (b.voice !== undefined) {
    if (!Array.isArray(b.voice) || !b.voice.every(isVoiceMark)) throw new AnswerError("voice");
    const marks = REVIEW_VOICE_MARKS.filter((m) => (b.voice as unknown[]).includes(m));
    if (marks.length) answer.voice = marks;
  }
  if (v === "fix") {
    if (b.fix !== undefined && b.fix !== null && typeof b.fix !== "string") throw new AnswerError("fix");
    const fix = typeof b.fix === "string" ? clean(b.fix) : "";
    if (fix.length > FIX_MAX) throw new AnswerError(`fix: длиннее ${FIX_MAX} символов`);
    if (!fix && !answer.voice?.length) throw new AnswerError("fix: напишите, как правильно, или отметьте, что не так с голосом");
    if (fix) answer.fix = fix;
    if (b.dictated === true && fix) answer.dictated = true;
  } else if (v === "unclear" && typeof b.fix === "string" && clean(b.fix)) {
    // ❓ с пояснением «что непонятно» — тоже полезно разбору
    answer.fix = clean(b.fix).slice(0, FIX_MAX);
  }
  return { itemId, skipped: false, answer };
}

/** Ответ из review_feedback.terms; нет / битый — null. */
export function readAnswer(terms: unknown): CardAnswer | null {
  const raw = terms && typeof terms === "object" ? (terms as Record<string, unknown>)[ANSWER_KEY] : undefined;
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  if (a.v !== "ok" && a.v !== "fix" && a.v !== "unclear") return null;
  return {
    v: a.v,
    ...(typeof a.fix === "string" && a.fix ? { fix: a.fix } : {}),
    ...(Array.isArray(a.voice) ? { voice: a.voice.filter(isVoiceMark) } : {}),
    ...(a.dictated === true ? { dictated: true } : {}),
  };
}

// ---------------- подбор карточек ----------------

/** Последняя проверка карточки: какой текст видел носитель и когда. */
export interface Checked {
  text: string;
  at: string;
}

/** Контрольных в сессии: S — 1, M — 2, L — 4 (≈ каждая десятая). */
export const CONTROLS: Readonly<Record<ReviewTaskSize, number>> = {
  S: 1,
  M: 2,
  L: 4,
};

export interface Picked {
  card: CatalogCard;
  control: ControlExpect | null;
}

/** Порядок без случайности, но разный у разных ссылок: сдвиг по зерну (у второго носителя — другие карточки первыми). */
function rotate<T>(list: readonly T[], seed: number): T[] {
  if (!list.length) return [];
  const k = ((seed % list.length) + list.length) % list.length;
  return [...list.slice(k), ...list.slice(0, k)];
}

/**
 * Подбор (решение 16.12): не проверенные → изменённые после проверки → контрольные. Добор, если первых двух не хватает, —
 * давно проверенные (старые первыми). Контрольные вставляются равномерно, а не в конец: иначе их видно по месту.
 */
export function pickCards(
  catalog: readonly CatalogCard[],
  checked: ReadonlyMap<string, Checked>,
  controls: readonly ControlCard[],
  size: ReviewTaskSize,
  seed = 0,
): Picked[] {
  const n = REVIEW_TASK_SIZES[size];
  const fresh = rotate(
    catalog.filter((c) => !checked.has(c.ref)),
    seed,
  );
  const changed = catalog.filter((c) => {
    const was = checked.get(c.ref);
    return was && clean(was.text) !== clean(c.text);
  });
  const stale = catalog
    .filter((c) => {
      const was = checked.get(c.ref);
      return was && clean(was.text) === clean(c.text);
    })
    .sort((a, b) => checked.get(a.ref)!.at.localeCompare(checked.get(b.ref)!.at));
  const ctrl = controls.slice(0, Math.min(CONTROLS[size], controls.length));
  const main: CatalogCard[] = [];
  const used = new Set<string>();
  for (const c of [...fresh, ...changed, ...stale]) {
    if (main.length >= n - ctrl.length) break;
    if (used.has(c.ref)) continue;
    used.add(c.ref);
    main.push(c);
  }
  // мало материала — контрольных больше не становится: они только проверяют, а не заменяют работу
  const out: Picked[] = main.map((card) => ({ card, control: null }));
  ctrl.forEach((c, i) => {
    const at = Math.min(out.length, Math.round(((i + 1) * (out.length + ctrl.length)) / (ctrl.length + 1)) - 1);
    const { expect, ...card } = c;
    out.splice(Math.max(0, at), 0, { card, control: expect });
  });
  return out.slice(0, n);
}

// ---------------- надёжность проверяющего ----------------

export interface ControlResult {
  expect: ControlExpect;
  answer: CardAnswer | null;
  skipped: boolean;
}

export interface Reliability {
  /** Контрольных с ответом (пропуски не считаются) */
  controls: number;
  /** Совпало с известным ответом */
  hits: number;
  /** Вес 0…1: (совпало + 1) / (ответов + 2) — без контрольных 0,5; низкий — если ошибся на двух и больше */
  weight: number;
  /** Мало данных или вес < 0,5 при ≥ 2 контрольных */
  low: boolean;
}

export function reliability(results: readonly ControlResult[]): Reliability {
  const answered = results.filter((r) => !r.skipped && r.answer);
  const hits = answered.filter((r) => (r.expect === "ok" ? r.answer!.v === "ok" : r.answer!.v !== "ok")).length;
  const weight = (hits + 1) / (answered.length + 2);
  return {
    controls: answered.length,
    hits,
    weight: Number(weight.toFixed(2)),
    low: answered.length >= 2 && weight < 0.5,
  };
}

// ---------------- итог сессии ----------------

export interface SessionCard {
  id: string;
  control: ControlExpect | null;
  answer: CardAnswer | null;
  skipped: boolean;
}

export interface SessionSummary {
  total: number;
  answered: number;
  ok: number;
  fix: number;
  unclear: number;
  skipped: number;
  voice: number;
}

/** Итог «Что изменится благодаря вам» — без контрольных (их ответ ничего не меняет). */
export function sessionSummary(cards: readonly SessionCard[]): SessionSummary {
  const real = cards.filter((c) => !c.control);
  const s: SessionSummary = {
    total: cards.length,
    answered: 0,
    ok: 0,
    fix: 0,
    unclear: 0,
    skipped: 0,
    voice: 0,
  };
  for (const c of cards) if (c.skipped || c.answer) s.answered += 1;
  for (const c of real) {
    if (c.skipped) s.skipped += 1;
    else if (c.answer?.v === "ok") s.ok += 1;
    else if (c.answer?.v === "fix") s.fix += 1;
    else if (c.answer?.v === "unclear") s.unclear += 1;
    if (c.answer?.voice?.length) s.voice += 1;
  }
  return s;
}

/**
 * Подсказка расшифровки для надиктованной правки и «Нас понимают?» (вход transcribe). Л4c (#1343): en / uk — сам язык
 * (контракт transcribe знает их с #1328, промпты transcribe.en / .uk), а не mixed; ключ кэша en / uk меняется.
 * ТР4: tr — тоже сам язык (подсказка tr и prompts/transcribe.tr.md — ТР2, #1540).
 */
const OWN_HINTS = ["ru", "ko", "kk", "en", "uk", "tr"] as const satisfies readonly TranscribeHint[]; // core.ts идёт и в браузер — без zod
export function languageHint(lang: ReviewTaskLang): TranscribeHint {
  return (OWN_HINTS as readonly string[]).includes(lang) ? (lang as TranscribeHint) : "mixed";
}
