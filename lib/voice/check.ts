// Г2: автопроверка дубля библиотеки — чистые функции без сети (их зовут lib/voice/check-run.ts, library-job и тесты).
// Брак, который ловим: фраза en / uk / tr / ko / kk звучит по-русски или с вставкой из инструкции стиля, теряет и
// добавляет слова. Дубль распознаётся нашим шагом расшифровки (transcribe), здесь — сравнение распознанного с текстом:
//  - язык распознанного = язык фразы (по письму и буквам языка, тем же правилом и для текста фразы);
//  - совпадение слов с текстом не ниже CHECK_MIN_MATCH (без пунктуации и регистра; корейский — по слогам, без пробелов);
//  - лишних слов нет (в том числе слов инструкции стиля); число, сказанное словами, — не лишнее.
// Оценка «звучит как носитель» (1–5) — поле check_score, когда в роутере будет шаг, принимающий аудио (описано в PR Г2).
import type { PhraseLang } from "@/lib/interview/phrases/types";

export type CheckStatus = "ok" | "fail" | "error";

/** Результат проверки в строке voice_clips (миграция Г2). */
export interface ClipCheck {
  check_status: CheckStatus | null;
  /** «Звучит как носитель» 1–5; null — оценки нет (нет шага с аудио в роутере) */
  check_score: number | null;
  /** Причина и распознанный текст (библиотечные фразы — данных семей нет) */
  check_note: string | null;
}

/** Совпадение слов с текстом фразы — не ниже (доля). */
export const CHECK_MIN_MATCH = 0.9;
/** Оценка носителя (когда будет) — не ниже. */
export const CHECK_MIN_SCORE = 3;
/** Попыток на слот дубля: первая + повторы (новым дублем). */
export const CHECK_ATTEMPTS = 3;
/** Номер дубля повтора: базовый номер слота + RETAKE_STRIDE × n (n = 1, 2) — хэш новый, раунд и слот те же. */
export const RETAKE_STRIDE = 100_000;
const NOTE_MAX = 400;

export type DetectedLang = PhraseLang | "other";

const KK_ONLY = /[әғқңөұүһ]/iu;
const UK_ONLY = /[їєґ]/iu;
const RU_ONLY = /[ыэъё]/iu;
const TR_ONLY = /[çğışİ]/u;
const HANGUL = /\p{Script=Hangul}/u;
const CYR = /\p{Script=Cyrillic}/u;
const LAT = /\p{Script=Latin}/u;

/**
 * Язык текста по письму и буквам: хангыль → ko; латиница → tr (буквы ç ğ ı ş İ) или en; кириллица → kk (ә ғ қ ң ө ұ ү һ),
 * uk (ї є ґ, или і без ы э ъ ё), иначе ru. Пусто — other. Короткая фраза без своих букв может выглядеть как соседний язык —
 * поэтому язык распознанного сравниваем с языком ТЕКСТА фразы тем же правилом (sameLang), а не с пометкой языка.
 */
export function detectLang(text: string): DetectedLang {
  let h = 0;
  let c = 0;
  let l = 0;
  for (const ch of text) {
    if (HANGUL.test(ch)) h++;
    else if (CYR.test(ch)) c++;
    else if (LAT.test(ch)) l++;
  }
  const n = h + c + l;
  if (!n) return "other";
  if (h / n >= 0.5) return "ko";
  if (l > c) return TR_ONLY.test(text) ? "tr" : "en";
  if (KK_ONLY.test(text)) return "kk";
  if (UK_ONLY.test(text) || (/і/iu.test(text) && !RU_ONLY.test(text))) return "uk";
  return "ru";
}

/**
 * Язык распознанного совпадает с языком фразы: то же письмо; а где у текста фразы есть свои буквы языка (kk, uk, tr) —
 * они есть и в распознанном (русская речь вместо казахской их теряет). Буквы чужого языка в распознанном (ы э ъ ё у фразы
 * uk; ә ғ қ … у фразы uk / ru) — тоже несовпадение.
 */
export function sameLang(expected: string, heard: string, lang: PhraseLang): { ok: boolean; heardLang: DetectedLang } {
  const want = detectLang(expected);
  const got = detectLang(heard);
  if (got === want) return { ok: true, heardLang: got };
  // у фразы нет своих букв: kk / uk без особых букв выглядят как ru, tr без особых — как en; тогда хватает того же письма
  const script = (x: DetectedLang) => (x === "ko" ? "hang" : x === "en" || x === "tr" ? "lat" : x === "other" ? "other" : "cyr");
  if (script(got) !== script(want)) return { ok: false, heardLang: got };
  if (lang === "uk" && RU_ONLY.test(heard) && !RU_ONLY.test(expected)) return { ok: false, heardLang: "ru" };
  if ((lang === "uk" || lang === "ru") && KK_ONLY.test(heard) && !KK_ONLY.test(expected)) return { ok: false, heardLang: "kk" };
  // фраза без своих букв, распознанное — с буквами своего же языка (kk / uk / tr) — тот же язык
  if (got === lang) return { ok: true, heardLang: got };
  // фраза со своими буквами, а распознанное без них — подмена (ru вместо kk / uk, en вместо tr)
  return { ok: want !== lang, heardLang: got };
}

const APOS = /[’'ʼ`´‘]/gu;

/** Слова для сравнения: NFKC, нижний регистр языка, ё → е, без пунктуации; апостроф внутри слова — один знак. */
export function tokens(text: string, lang: PhraseLang): string[] {
  let t = text.normalize("NFKC").replace(/\[[^\]]*\]/gu, " ").replace(APOS, "'");
  t = lang === "tr" ? t.toLocaleLowerCase("tr") : t.toLowerCase();
  t = t.replace(/ё/gu, "е").replace(/[-‐‑–—/]/gu, " ");
  if (lang === "ko") {
    // корейский: распознавание ставит пробелы по-своему — сравниваем по слогам / символам, без пробелов
    return [...t.replace(/[^\p{L}\p{N}]/gu, "")];
  }
  return t
    .split(/\s+/u)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").replace(/[^\p{L}\p{N}']/gu, ""))
    .filter(Boolean);
}

/** Длина наибольшей общей подпоследовательности и какие слова распознанного в неё не вошли. */
function lcs(a: readonly string[], b: readonly string[]): { len: number; extraIdx: number[] } {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const used = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      used.add(j);
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++;
    else j++;
  }
  return { len: dp[0]![0]!, extraIdx: Array.from({ length: n }, (_, k) => k).filter((k) => !used.has(k)) };
}

export interface CompareResult {
  ok: boolean;
  /** Доля слов текста, найденных в распознанном (0–1) */
  match: number;
  /** Лишние слова распознанного (числа словами — не лишние) */
  extra: string[];
  /** Из них — слова инструкции стиля */
  fromStyle: string[];
  langOk: boolean;
  heardLang: DetectedLang;
  /** Распознанное пусто */
  empty: boolean;
  /** Причина одной строкой (пусто, если прошло) */
  reason: string;
}

const isNum = (w: string) => /^\p{N}+$/u.test(w);

/**
 * Сравнить распознанное с текстом фразы. Числа: цифра текста может прозвучать словами — цифры убираем из обеих сторон,
 * а до двух несовпавших слов распознанного на каждое число текста лишними не считаем.
 */
export function compareHeard(expected: string, heard: string, lang: PhraseLang, style = ""): CompareResult {
  const want = tokens(expected, lang);
  const got = tokens(heard, lang);
  const nums = want.filter(isNum).length;
  const a = want.filter((w) => !isNum(w));
  const b = got.filter((w) => !isNum(w));
  const { len, extraIdx } = lcs(a, b);
  const match = a.length ? len / a.length : got.length ? 0 : 1;
  const extraAll = extraIdx.map((k) => b[k]!);
  const allowance = lang === "ko" ? nums * 4 : nums * 2;
  const extra = extraAll.length > allowance ? extraAll : [];
  const styleWords = new Set(tokens(style, lang).filter((w) => w.length > 2));
  const fromStyle = extra.filter((w) => styleWords.has(w));
  const empty = !heard.trim() || got.length === 0;
  const { ok: langOk, heardLang } = empty ? { ok: false, heardLang: "other" as DetectedLang } : sameLang(expected, heard, lang);
  const reasons: string[] = [];
  if (empty) reasons.push("распознано пусто");
  else {
    if (!langOk) reasons.push(`язык: ${heardLang} вместо ${lang}`);
    if (match < CHECK_MIN_MATCH) reasons.push(`совпадение ${Math.round(match * 100)} %`);
    if (extra.length) {
      const shown = extra.slice(0, 6).map((w) => `«${w}»`).join(", ");
      reasons.push(`лишние слова: ${shown}${extra.length > 6 ? "…" : ""}${fromStyle.length ? " (есть из инструкции стиля)" : ""}`);
    }
  }
  return { ok: reasons.length === 0, match, extra, fromStyle, langOk, heardLang, empty, reason: reasons.join("; ") };
}

/** Итог проверки для строки клипа. score — оценка носителя (1–5) или null. */
export function checkOf(r: CompareResult, heard: string, score: number | null = null): ClipCheck {
  const scoreBad = score !== null && score < CHECK_MIN_SCORE;
  const ok = r.ok && !scoreBad;
  const head = ok ? `ok · совпадение ${Math.round(r.match * 100)} %` : [r.reason, scoreBad ? `носитель: ${score} из 5` : ""].filter(Boolean).join("; ");
  const note = `${head} · распознано: «${heard.replace(/\s+/g, " ").trim()}»`;
  return { check_status: ok ? "ok" : "fail", check_score: score, check_note: note.length > NOTE_MAX ? `${note.slice(0, NOTE_MAX - 1)}…` : note };
}

/** Проверка не прошла технически (распознавание недоступно) — не брак дубля, повторим позже. */
export function checkError(code: string): ClipCheck {
  return { check_status: "error", check_score: null, check_note: `проверка не выполнена: ${code}`.slice(0, NOTE_MAX) };
}

/** Причина без распознанного текста — для значка в /admin/voice. */
export const checkReason = (note: string | null | undefined) => (note ?? "").split(" · распознано: ")[0] ?? "";

/** Распознанный текст из заметки. */
export const checkHeard = (note: string | null | undefined) => /· распознано: «([\s\S]*)»$/u.exec(note ?? "")?.[1] ?? null;

/** Номер повтора дубля в слоте (0 — первая попытка): по номеру дубля и базовому номеру слота. */
export function retakeIndex(take: number, baseTake: number): number {
  const n = Math.round((take - baseTake) / RETAKE_STRIDE);
  return n > 0 && n < CHECK_ATTEMPTS ? n : n >= CHECK_ATTEMPTS ? CHECK_ATTEMPTS - 1 : 0;
}

/** Номер дубля для n-го повтора слота. */
export const retakeNumber = (baseTake: number, n: number) => baseTake + RETAKE_STRIDE * n;
