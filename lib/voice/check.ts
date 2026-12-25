// Г2: автопроверка дубля библиотеки — чистые функции без сети (их зовут lib/voice/check-run.ts, library-job и тесты).
// Брак, который ловим: фраза en / uk / tr / ko / kk звучит по-русски или с вставкой из инструкции стиля, теряет и
// добавляет слова. Дубль распознаётся нашим шагом расшифровки (transcribe), здесь — сравнение распознанного с текстом:
//  - язык распознанного = язык фразы (по письму и буквам языка, тем же правилом и для текста фразы);
//  - совпадение с текстом по буквам без пробелов не ниже CHECK_MIN_MATCH (без пунктуации и регистра; корейский — по буквам
//    чамо): «бір неше» и «бірнеше», одна не так записанная буква — не брак ([П3]);
//  - лишних и подменённых слов нет (в том числе слов инструкции стиля); число, сказанное словами, — не лишнее;
//  - расхождение только в культурном слове (lib/voice/cultural.ts: Nauryz, toi, asyandi…) — «проверить на слух», не брак;
//  - высота голоса дубля — у нормы диктора (lib/voice/pitch.ts): голос съехал в мужской — брак.
// Оценка «звучит как носитель» (1–5) — поле check_score, когда в роутере будет шаг, принимающий аудио (описано в PR Г2).
import type { PhraseLang } from "@/lib/interview/phrases/types";
import { isCultural } from "./cultural";
import { dropSpelled } from "./numerals";

export type CheckStatus = "ok" | "fail" | "error";

/** Результат проверки в строке voice_clips (миграция Г2). */
export interface ClipCheck {
  check_status: CheckStatus | null;
  /** «Звучит как носитель» 1–5; null — оценки нет (нет шага с аудио в роутере) */
  check_score: number | null;
  /** Причина и распознанный текст (библиотечные фразы — данных семей нет) */
  check_note: string | null;
}

/** Совпадение букв с текстом фразы — не ниже (доля); лишних букв — не больше остатка. */
export const CHECK_MIN_MATCH = 0.9;
/** Оценка носителя (когда будет) — не ниже. */
export const CHECK_MIN_SCORE = 3;
/** Слово с одинаковыми буквами меньше этой доли — другое слово (father вместо mother), а не разница в записи. */
export const CHECK_WORD_MATCH = 0.7;
/** Попыток на слот дубля: первая + повторы (новым дублем). [П3]: было 3 — у забракованных слотов ещё две попытки. */
export const CHECK_ATTEMPTS = 5;
/**
 * Версия правил проверки ([П3]: 2 — буквы без пробелов, «на слух», высота голоса; 3 — междометия; 4 — число словами,
 * распознанное цифрами) — в audio.check_v клипа. Проверенный
 * прежними правилами дубль проверяется ещё раз: распознанный текст берётся из заметки, нового распознавания не нужно.
 */
export const CHECK_RULES = 4;
/** Номер дубля повтора: базовый номер слота + RETAKE_STRIDE × n (n = 1, 2…) — хэш новый, раунд и слот те же. */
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
  let got = detectLang(heard);
  // «і» есть и в казахском: без букв ї є ґ это не украинский («Сізге…»)
  if (lang === "kk" && got === "uk" && !UK_ONLY.test(heard)) got = "kk";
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

/** Наибольшая общая подпоследовательность: длина, пары совпавших мест и что из распознанного в неё не вошло. */
function lcs(a: readonly string[], b: readonly string[]): { len: number; pairs: (readonly [number, number])[]; extraIdx: number[] } {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const used = new Set<number>();
  const pairs: (readonly [number, number])[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      used.add(j);
      pairs.push([i, j]);
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++;
    else j++;
  }
  return { len: dp[0]![0]!, pairs, extraIdx: Array.from({ length: n }, (_, k) => k).filter((k) => !used.has(k)) };
}

export interface CompareResult {
  ok: boolean;
  /** Доля букв текста, найденных в распознанном по порядку (0–1), без пробелов */
  match: number;
  /** Лишние слова распознанного (числа словами — не лишние) */
  extra: string[];
  /** Из них — слова инструкции стиля */
  fromStyle: string[];
  /** Слова распознанного, которые звучат вместо других слов текста */
  wrong: string[];
  langOk: boolean;
  heardLang: DetectedLang;
  /** Распознанное пусто */
  empty: boolean;
  /** [П3] Не совпало только культурное слово или междометие (что ждали → что распознано) — проверить на слух, это не брак */
  listen: string | null;
  /** Причина одной строкой (пусто, если прошло) */
  reason: string;
}

/** Одно слово, два написания: распознавание пишет, как слышит (в казахской речи «рақмет» и «рахмет» — одно слово). */
const SAME_WORD: Partial<Record<PhraseLang, readonly (readonly [RegExp, string])[]>> = { kk: [[/рахмет/giu, "рақмет"]] };
const sameWords = (text: string, lang: PhraseLang) => (SAME_WORD[lang] ?? []).reduce((t, [re, to]) => t.replace(re, to), text.normalize("NFC"));

/** Слова распознанного и текста без чисел; корейские — по пробелам, буквы — чамо (letters). */
function words(text: string, lang: PhraseLang): string[] {
  if (lang !== "ko") return tokens(text, lang).filter((w) => !isNum(w));
  const t = text.normalize("NFKC").replace(/\[[^\]]*\]/gu, " ").toLowerCase();
  return t.split(/[\s\p{N}]+/u).map((w) => w.replace(/[^\p{L}]/gu, "")).filter(Boolean);
}
/** Буквы слова; корейский слог — его чамо (힘드 и 힘들 отличаются одной буквой, а не слогом). */
const letters = (w: string, lang: PhraseLang): string[] => [...(lang === "ko" ? w.normalize("NFD") : w.replace(/'/gu, ""))];

/** Кусок между совпавшими словами: слова текста и слова распознанного на их месте. */
interface Gap {
  want: string[];
  got: string[];
}

/** Совпавшие слова и куски между ними (по наибольшей общей подпоследовательности слов). */
function align(a: readonly string[], b: readonly string[]): { same: string[]; gaps: Gap[] } {
  const { pairs } = lcs(a, b);
  const same: string[] = [];
  const gaps: Gap[] = [];
  let i = 0;
  let j = 0;
  for (const [x, y] of [...pairs, [a.length, b.length] as const]) {
    if (x > i || y > j) gaps.push({ want: a.slice(i, x), got: b.slice(j, y) });
    if (x < a.length) same.push(a[x]!);
    i = x + 1;
    j = y + 1;
  }
  return { same, gaps };
}

interface GapScore {
  want: number;
  got: number;
  hit: number;
  extra: string[];
  wrong: string[];
}

/** Сравнить кусок по буквам без пробелов: сколько букв совпало, какие слова лишние, какие — вместо других. */
function scoreGap(g: Gap, lang: PhraseLang): GapScore {
  const w = g.want.flatMap((x) => letters(x, lang));
  const h = g.got.flatMap((x) => letters(x, lang));
  // от одной-двух букв («а», «я», «어») слово лишним не считаем — они входят в долю лишних букв
  const min = lang === "ko" ? 4 : 3;
  const score: GapScore = { want: w.length, got: h.length, hit: 0, extra: [], wrong: [] };
  if (!w.length) return { ...score, extra: g.got.filter((x) => letters(x, lang).length >= min) };
  if (!h.length) return score;
  const { len, extraIdx } = lcs(w, h);
  score.hit = len;
  const miss = new Set(extraIdx);
  if (h.length - w.length >= min) {
    let at = 0;
    for (const x of g.got) {
      const n = letters(x, lang).length;
      const bad = Array.from({ length: n }, (_, k) => at + k).filter((k) => miss.has(k)).length;
      if (n >= min && bad / n > 0.5) score.extra.push(x);
      at += n;
    }
  }
  if (!score.extra.length && w.length > min && len / Math.max(w.length, h.length) < CHECK_WORD_MATCH) score.wrong = [...g.got];
  return score;
}

const isNum = (w: string) => /\p{N}/u.test(w);
const quoted = (list: readonly string[]) => `${list.slice(0, 6).map((w) => `«${w}»`).join(", ")}${list.length > 6 ? "…" : ""}`;

/**
 * Сравнить распознанное с текстом фразы — по буквам без пробелов ([П3]): совпавшие слова — опора, между ними сравниваются
 * буквы. Слитно или раздельно записанное слово и одна чужая буква — не брак; потерянное, лишнее и другое слово — брак.
 * Числа: цифра текста может прозвучать словами — цифры убираем из обеих сторон, а до двух слов распознанного на каждое число
 * текста лишними не считаем. Не совпало только культурное слово или междометие в начале — listen.
 */
export function compareHeard(expected: string, heard: string, lang: PhraseLang, style = ""): CompareResult {
  const r = comparePhrase(expected, heard, lang, style);
  return r.ok || r.empty ? r : (compareHummed(expected, heard, lang, style) ?? r);
}

/** Междометия, которые распознавание каждый раз пишет иначе («Mm-hm» — Mhm / Uhm / Ugh, «Hı hı» — Hmm) или пропускает. */
const HUM: Partial<Record<PhraseLang, RegExp>> = {
  en: /^(?:m+|h+m+|m+h+m+|u+h*m+|uh|ugh|ah|huh)$/u,
  tr: /^(?:hı|hıhı|hım|h+m+|m+|he|ah)$/u,
  uk: /^(?:м+|мгм|м+г+м+|угу|ага|гм+|хм+|а)$/u,
  kk: /^(?:ә|а|м+|хм+|әх|эм|ем)$/u,
};
/** Казахское «Ә…» слышится и как «Иә…»: в распознанном это то же междометие (во фразе «иә» — слово). */
const HUM_HEARD: Partial<Record<PhraseLang, RegExp>> = { kk: /^иә$/u };

/**
 * Фраза начинается с междометия, а целиком не прошла: сравнить остальное. Остальное совпало — дубль не брак: междометие то
 * же (Mm-hm = Mhm) — прошёл, другое или не расслышано — послушать. null — фраза не такая или не совпало само остальное.
 */
function compareHummed(expected: string, heard: string, lang: PhraseLang, style: string): CompareResult | null {
  const hum = HUM[lang];
  if (!hum) return null;
  const cut = (text: string, is: (w: string) => boolean) => {
    const all = tokens(text, lang);
    const at = all.findIndex((w) => !is(w));
    return at < 0 ? [all, []] : [all.slice(0, at), all.slice(at)];
  };
  const [sound, want] = cut(expected, (w) => hum.test(w)) as [string[], string[]];
  if (!sound.length) return null;
  const [got, rest] = cut(heard, (w) => hum.test(w) || Boolean(HUM_HEARD[lang]?.test(w))) as [string[], string[]];
  if (!want.length && (rest.length || !got.length)) return null;
  const r = want.length ? comparePhrase(want.join(" "), rest.join(" "), lang, style) : null;
  if (r && !r.ok && !r.listen) return null;
  const plain = (list: readonly string[]) => list.join("").replace(/(.)\1+/gu, "$1");
  const same = plain(sound) === plain(got);
  const said = same ? null : `${sound.join(" ")} → ${got.join(" ") || "не расслышано"}`;
  const listen = [r?.listen ?? "", said ?? ""].filter(Boolean).join(", ") || null;
  const base: CompareResult = r ?? { ok: true, match: 1, extra: [], fromStyle: [], wrong: [], langOk: true, heardLang: lang, empty: false, listen: null, reason: "" };
  return { ...base, ok: !listen, listen, reason: [r?.reason ?? "", said ? `междометие: ${said}` : ""].filter(Boolean).join("; ") };
}

function comparePhrase(expected: string, heard: string, lang: PhraseLang, style = ""): CompareResult {
  const exp = sameWords(expected, lang);
  const hrd = sameWords(heard, lang);
  const nums = tokens(exp, lang).filter(isNum).length;
  // …и наоборот (#1822): во фразе «doksanlı», распознано «90'lı» — то же число, не потерянное слово
  const said = nums > 0 ? words(exp, lang) : dropSpelled(words(exp, lang), tokens(hrd, lang), lang);
  const { same, gaps: found } = align(said, words(hrd, lang));
  // число прозвучало словами («Bölüm 3» — «Bölüm üç»): до двух слов на число, в корейском — до четырёх слогов
  const added = found.filter((g) => !g.want.length).flatMap((g) => g.got);
  const spelled = nums > 0 && (lang === "ko" ? added.join("").length <= nums * 4 : added.length <= nums * 2);
  const gaps = spelled ? found.filter((g) => g.want.length) : found;
  const styleWords = new Set(tokens(style, lang).filter((w) => w.length > 2));
  const sameLen = same.reduce((n, w) => n + letters(w, lang).length, 0);

  const judge = (list: readonly Gap[]) => {
    const scores = list.map((g) => scoreGap(g, lang));
    const sum = (f: (s: GapScore) => number) => scores.reduce((n, s) => n + f(s), 0);
    const want = sameLen + sum((s) => s.want);
    const match = want ? (sameLen + sum((s) => s.hit)) / want : hrd.trim() ? 0 : 1;
    const extra = scores.flatMap((s) => s.extra);
    const extraLetters = sum((s) => s.got - s.hit);
    const wrong = scores.flatMap((s) => s.wrong);
    const share = want ? extraLetters / want : 0;
    return { match, extra, wrong, share, ok: match >= CHECK_MIN_MATCH && !extra.length && !wrong.length && share <= 1 - CHECK_MIN_MATCH };
  };

  const all = judge(gaps);
  const empty = !heard.trim() || tokens(heard, lang).length === 0;
  const spoken = empty ? { ok: false, heardLang: "other" as DetectedLang } : sameLang(exp, hrd, lang);
  let langOk = spoken.ok;
  let heardLang: DetectedLang = spoken.heardLang;

  // культурное слово распознавание пишет по-своему: без него фраза проходит — послушать, а не браковать
  let listen: string | null = null;
  if (!empty && !(all.ok && langOk)) {
    const culture = gaps.filter((g) => culturalGap(g, lang));
    if (culture.length) {
      const rest = judge(gaps.filter((g) => !culture.includes(g)));
      const left = [...same, ...gaps.filter((g) => !culture.includes(g)).flatMap((g) => g.got)].join(" ");
      const lOk = langOk || sameLang([...same, ...gaps.filter((g) => !culture.includes(g)).flatMap((g) => g.want)].join(" "), left, lang).ok;
      if (rest.ok && lOk && same.length) {
        listen = culture.map((g) => `${g.want.join(" ")} → ${g.got.join(" ")}`).join(", ");
        langOk = true;
        heardLang = lang;
      }
    }
  }

  const reasons: string[] = [];
  if (empty) reasons.push("распознано пусто");
  else if (!listen) {
    if (!langOk) reasons.push(`язык: ${heardLang} вместо ${lang}`);
    if (all.match < CHECK_MIN_MATCH) reasons.push(`совпадение ${Math.round(all.match * 100)} %`);
    const fromStyle = all.extra.filter((w) => styleWords.has(w));
    if (all.extra.length) reasons.push(`лишние слова: ${quoted(all.extra)}${fromStyle.length ? " (есть из инструкции стиля)" : ""}`);
    if (all.wrong.length) reasons.push(`другие слова: ${quoted(all.wrong)}`);
    if (!all.extra.length && !all.wrong.length && all.share > 1 - CHECK_MIN_MATCH) reasons.push(`лишних букв ${Math.round(all.share * 100)} %`);
  }
  return {
    ok: reasons.length === 0 && !listen,
    match: all.match,
    extra: all.extra,
    fromStyle: all.extra.filter((w) => styleWords.has(w)),
    wrong: all.wrong,
    langOk,
    heardLang,
    empty,
    listen,
    reason: listen ? `культурное слово: ${listen}` : reasons.join("; "),
  };
}

/** Кусок, где не совпало культурное слово: оно прозвучало (не потеряно), рядом не наговорено лишнего и нет других потерь. */
function culturalGap(g: Gap, lang: PhraseLang): boolean {
  if (!g.got.length || !g.want.some((w) => isCultural(w, lang))) return false;
  const n = (list: readonly string[]) => list.reduce((s, w) => s + letters(w, lang).length, 0);
  const other = g.want.filter((w) => !isCultural(w, lang));
  if (n(g.got) > n(g.want) * 1.6 + 3 || n(g.got) < n(g.want) * 0.4) return false;
  if (!other.length) return true;
  const o = other.flatMap((w) => letters(w, lang));
  return lcs(o, g.got.flatMap((w) => letters(w, lang))).len / o.length >= CHECK_WORD_MATCH;
}

const LISTEN = "на слух: ";

/**
 * Итог проверки для строки клипа. score — оценка носителя (1–5) или null; tone — причина брака по звуку (голос съехал с нормы
 * диктора, шёпот); hint — по звуку не брак, но послушать (придыхание в конце).
 * «На слух» — check_status fail с пометкой в начале заметки: в колонке (миграция Г2) отдельного значения нет, а в прод такой
 * дубль сам не едет (voice-promote берёт только ok), пока его не послушали.
 */
export function checkOf(r: CompareResult, heard: string, score: number | null = null, tone: string | null = null, hint: string | null = null): ClipCheck {
  const scoreBad = score !== null && score < CHECK_MIN_SCORE;
  const ok = r.ok && !scoreBad && !tone && !hint;
  const bad = [r.listen ? "" : r.reason, tone ?? "", scoreBad ? `носитель: ${score} из 5` : ""].filter(Boolean);
  const byEar = [r.listen && !bad.length ? r.reason : "", hint ?? ""].filter(Boolean);
  const head = ok ? `ok · совпадение ${Math.round(r.match * 100)} %` : `${bad.length ? "" : LISTEN}${[...bad, ...byEar].join("; ")}`;
  const note = `${head} · распознано: «${heard.replace(/\s+/g, " ").trim()}»`;
  return { check_status: ok ? "ok" : "fail", check_score: score, check_note: note.length > NOTE_MAX ? `${note.slice(0, NOTE_MAX - 1)}…` : note };
}

/** [А4] Русский дубль без распознавания: отметка только по звуку. */
export const soundCheck = (v: { text: string; listen: boolean }): ClipCheck => ({ check_status: "fail", check_score: null, check_note: `${v.listen ? LISTEN : ""}${v.text}` });

/** [П3] Дубль не бракован, но его нужно послушать (культурное слово, междометие). */
export const isListen = (c: { check_status?: string | null; check_note?: string | null } | null | undefined): boolean =>
  c?.check_status === "fail" && Boolean(c.check_note?.startsWith(LISTEN));

const HEARD = "послушано: ";
const headOf = (note: string | null | undefined) => (note ?? "").split(" · распознано: ")[0] ?? "";

/** #1822: дубль одобрил человек («Звучит верно»). Проверка такой итог не меняет. */
export const isVouched = (c: { check_status?: string | null; check_note?: string | null } | null | undefined): boolean =>
  c?.check_status === "ok" && Boolean(c.check_note?.startsWith(HEARD));

/**
 * #1822: можно ли сказать «Звучит верно»: дубль «на слух» или брак по словам. Брак по звуку (голос съехал в мужской, шёпот) ухом не
 * отменяется — его надо переозвучить.
 */
export const canVouch = (c: { check_status?: string | null; check_note?: string | null } | null | undefined): boolean =>
  isListen(c) || (c?.check_status === "fail" && !/тембр: |дыхание: /u.test(headOf(c.check_note)));

/** Итог «послушал человек»: кто и когда; что распознала проверка — остаётся рядом. */
export function vouchedCheck(c: { check_score?: number | null; check_note?: string | null }, who: string, day: string): ClipCheck {
  const heard = /· распознано: «[\s\S]*$/u.exec(c.check_note ?? "")?.[0];
  return { check_status: "ok", check_score: c.check_score ?? null, check_note: `${HEARD}${who}, ${day}${heard ? ` ${heard}` : ""}`.slice(0, NOTE_MAX) };
}

/**
 * Г2: чистый дубль — прошёл автопроверку. Русская библиотека распознаванием не проверяется: чистый — всё, что не забраковано.
 * Одно правило на перенос в прод (scripts/voice-promote.plan.ts) и уборку staging (lib/voice/prune.ts).
 */
export const passedCheck = (lang: string | null | undefined, c: { check_status?: string | null } | null | undefined): boolean =>
  !lang || lang === "ru" ? c?.check_status !== "fail" : c?.check_status === "ok";

/** [П3] Итог проверки получен нынешними правилами (audio.check_v). Проверенный прежними — проверяется ещё раз. */
export const checkedNow = (c: { check_status?: string | null; audio?: Record<string, unknown> | null } | null | undefined): boolean =>
  (c?.check_status === "ok" || c?.check_status === "fail") && Number(c.audio?.check_v ?? 0) >= CHECK_RULES;

/** Проверка не прошла технически (распознавание недоступно) — не брак дубля, повторим позже. */
export function checkError(code: string): ClipCheck {
  return { check_status: "error", check_score: null, check_note: `проверка не выполнена: ${code}`.slice(0, NOTE_MAX) };
}

/** Причина без распознанного текста — для значка в /admin/voice. */
export const checkReason = (note: string | null | undefined) => headOf(note);

/** Распознанный текст из заметки. */
export const checkHeard = (note: string | null | undefined) => /· распознано: «([\s\S]*)»$/u.exec(note ?? "")?.[1] ?? null;

/** Номер повтора дубля в слоте (0 — первая попытка): по номеру дубля и базовому номеру слота. */
export function retakeIndex(take: number, baseTake: number): number {
  const n = Math.round((take - baseTake) / RETAKE_STRIDE);
  return n > 0 && n < CHECK_ATTEMPTS ? n : n >= CHECK_ATTEMPTS ? CHECK_ATTEMPTS - 1 : 0;
}

/** Номер дубля для n-го повтора слота. */
export const retakeNumber = (baseTake: number, n: number) => baseTake + RETAKE_STRIDE * n;
