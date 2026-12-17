// #529 (флаг book_assembler): имена в корейском — строго по словарю семьи. Проверка КОДОМ после перевода.
//
// Что было (eval PR #511, pak): брата «Гешка» переводчик в первой истории написал 겐시 («Генси») — слог потерян. Словарь
// семьи запоминает написание первой истории для всей книги (learnSpellings), поэтому ошибка разошлась по главам, а судья
// обратного перевода поставил два major. Во втором случае словарь знал 겐슈카, а в истории имя стояло иначе, и переводчик
// не сообщил о нём в names (или повторил там словарь) — applySpellings заменить вариант не мог.
//
// Что делаем:
//   plausibleKo / guardSpelling — написание, которое переводчик предлагает запомнить, сверяется с транслитерацией имени
//     по правилам (hangulizeRu): потерян согласный или расхождение в двух и больше — в словарь идёт транслитерация;
//   enforceDictNames — после перевода: имя есть в русском тексте → его словарное написание должно быть в корейском.
//     Однозначное расхождение (в тексте ровно один вариант, похожий на словарное написание) — заменяем по словарю.
//     Неоднозначное (варианта нет, их несколько, имя короткое или из нескольких слов) — замечание для ОДНОГО повтора
//     перевода (retry_note → prompts/translate.retry.md);
//   dictNameNote — текст замечания (детерминирован: те же расхождения → тот же вход → тот же ключ ai_cache).
// Чистые функции. Их вызывают перевод главы целиком (lib/book/assemble/translate.ts) и перевод истории с флагом
// (lib/pipeline/steps/translate.ts, eval/sim/run.ts). Без флага ничего отсюда не вызывается.
import { KORYO_GLOSSARY } from "@/content/packs/koryo/glossary";
import { fitParticle, hangulizeRu } from "./cyrillic";
import { sameEntity } from "./entities";
import { validKo, type NamePair, type SpellingFix, type Translated } from "./names";
import { withGlossarySurname } from "./surname-ko";
import { foldKk } from "./kk";
import type { BookLang } from "@/lib/types";

// ── хангыль по буквам ────────────────────────────────────────────────────────

const BASE = 0xac00;
const isSyllable = (ch: string) => {
  const c = ch.charCodeAt(0) - BASE;
  return c >= 0 && c < 11172;
};

interface Jamo {
  /** начальная согласная 0–18 (11 — ㅇ, «без согласной») */
  l: number;
  /** гласная 0–20 */
  v: number;
  /** конечная 0–27 (0 — нет) */
  t: number;
}

function jamoOf(ch: string): Jamo {
  const c = ch.charCodeAt(0) - BASE;
  return { l: Math.floor(c / 588), v: Math.floor((c % 588) / 28), t: c % 28 };
}

/** Буквы слога одной строкой — для расстояния между написаниями. */
function letters(word: string): string[] {
  const out: string[] = [];
  for (const ch of word) {
    if (!isSyllable(ch)) continue;
    const j = jamoOf(ch);
    out.push(`l${j.l}`, `v${j.v}`);
    if (j.t) out.push(`t${j.t}`);
  }
  return out;
}

// Классы согласных: звонкая / глухая / придыхательная пара — один звук для сверки (Ким → 김 и 킴; Сун Дя → 순자).
// начальные: ㄱ0 ㄲ1 ㄴ2 ㄷ3 ㄸ4 ㄹ5 ㅁ6 ㅂ7 ㅃ8 ㅅ9 ㅆ10 ㅇ11 ㅈ12 ㅉ13 ㅊ14 ㅋ15 ㅌ16 ㅍ17 ㅎ18
const L_CLASS = ["g", "g", "n", "d", "d", "l", "m", "b", "b", "s", "s", "", "d", "d", "d", "g", "d", "b", "h"];
// конечные: 1 ㄱ 2 ㄲ 3 ㄳ 4 ㄴ 5 ㄵ 6 ㄶ 7 ㄷ 8 ㄹ 9 ㄺ 10 ㄻ 11 ㄼ 12 ㄽ 13 ㄾ 14 ㄿ 15 ㅀ 16 ㅁ 17 ㅂ 18 ㅄ 19 ㅅ 20 ㅆ 21 ㅇ 22 ㅈ 23 ㅊ 24 ㅋ 25 ㅌ 26 ㅍ 27 ㅎ
const T_CLASS = ["", "g", "g", "g", "n", "n", "n", "d", "l", "l", "l", "l", "l", "l", "l", "l", "m", "b", "b", "s", "s", "n", "d", "d", "g", "d", "b", "h"];

/** Согласные слова по порядку, по классам; одинаковые подряд — один раз (Елена → 엘레나: ㄹㄹ = ㄹ). */
export function koSkeleton(word: string): string[] {
  const out: string[] = [];
  const push = (c: string | undefined) => {
    if (c && out.at(-1) !== c) out.push(c);
  };
  for (const ch of word) {
    if (!isSyllable(ch)) continue;
    const j = jamoOf(ch);
    push(L_CLASS[j.l]);
    push(T_CLASS[j.t]);
  }
  return out;
}

function distance<T>(a: readonly T[], b: readonly T[]): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]!;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length]!;
}

// ── написание, которое запоминает словарь ────────────────────────────────────

/** Корейские фамилии пишутся корейским слогом (Тен → 정, Ли → 이), а не по звукам русской записи — их не сверяем. */
const SURNAMES = new Set(KORYO_GLOSSARY.filter((t) => t.section === "surname").flatMap((t) => t.ru.map((r) => r.toLowerCase())));
const RU_ONLY = /^[а-яё]+$/;
/** «дж» / «дз» — один звук (Джамбул → 잠불): для транслитерации по правилам читаем как «ж» / «з». */
const ruSound = (w: string) => w.toLowerCase().replace(/дж/g, "ж").replace(/дз/g, "з");

/** Транслитерация имени по правилам записи русских слов хангылем: «Гешка» → 게슈카, «Анна Петровна» → 안나 페트로브나. */
export function hangulizeName(ru: string): string {
  const ko = ru
    .trim()
    .split(/\s+/)
    .map((w) => w.split("-").map((p) => hangulizeRu(ruSound(p))).join(""))
    .filter(Boolean)
    .join(" ");
  // фамилия корё-сарам — по глоссарию, не транслитерацией: «Ким Пётр Санхович» → 김 표트르 산호비치 (surname-ko.ts)
  return withGlossarySurname(ru, ko);
}

/** Одно слово: написание переводчика похоже на транслитерацию по правилам. Что судить не берёмся — считаем похожим. */
function plausibleWord(ru: string, ko: string): boolean {
  const w = ru.toLowerCase();
  if (w.length < 4 || !RU_ONLY.test(w) || SURNAMES.has(w)) return true;
  const want = koSkeleton(hangulizeRu(ruSound(w)));
  const got = koSkeleton(ko);
  if (!want.length || !got.length) return true;
  const d = distance(want, got);
  // расхождение в двух согласных и больше или потерянный согласный (겐시 без «к» из «Гешка») — не то имя
  return d === 0 || (d === 1 && got.length >= want.length);
}

/**
 * Написание имени, которое предлагает переводчик, годится для словаря семьи: согласные те же, что в русском имени.
 * Имена не из русских букв (Күләш), короткие (до трёх букв) и корейские фамилии не судим. Имя из нескольких слов —
 * по словам, если слов столько же.
 */
export function plausibleKo(ru: string, ko: string): boolean {
  const r = ru.trim().split(/[\s-]+/).filter(Boolean);
  const k = ko.trim().split(/\s+/).filter(Boolean);
  if (!r.length || !k.length) return true;
  if (r.length !== k.length) {
    if (r.some((w) => SURNAMES.has(w.toLowerCase()) || !RU_ONLY.test(w.toLowerCase()))) return true;
    return plausibleWord(r.join(""), k.join(""));
  }
  return r.every((w, i) => plausibleWord(w, k[i]!));
}

/** Топонимы и фамилии глоссария корё-сарам: «Приморье» → 연해주, «Кзыл-Орд*» → 크질오르다 (звёздочка — любое окончание). */
const GLOSSARY_NAMES = KORYO_GLOSSARY.filter((t) => t.section === "place" || t.section === "surname").flatMap((t) =>
  t.ru.map((r) => ({ stem: r.replace(/\*$/, "").toLowerCase(), prefix: r.endsWith("*"), ko: t.ko[0]!.replace(/\([^)]*\)/g, "").trim() })),
);

/** Написание имени по глоссарию (только топоним или фамилия целиком); нет — null. */
export function glossaryKo(ru: string): string | null {
  const w = ru.trim().toLowerCase();
  const hit = GLOSSARY_NAMES.find((g) => (g.prefix ? w.startsWith(g.stem) : w === g.stem));
  return hit?.ko || null;
}

/**
 * Что запомнить в словаре: топоним или фамилия глоссария — написание глоссария (переводчик мог написать
 * «Приморье» как 프리모리예, а по глоссарию — 연해주: словарь не должен требовать неверного); иначе написание переводчика,
 * если оно похоже на имя, иначе — транслитерация по правилам (в ней слов столько же, сколько в имени). fixed — заменено.
 */
export function guardSpelling(ru: string, ko: string): { ko: string; fixed: boolean } {
  const gl = glossaryKo(ru);
  if (gl) return { ko: gl, fixed: gl !== ko };
  // фамилия корё-сарам в имени из нескольких слов — по глоссарию (Ким Пётр → 김 표트르, не 킴 표트르)
  const sur = withGlossarySurname(ru, ko);
  if (plausibleKo(ru, sur)) return { ko: sur, fixed: sur !== ko };
  const own = validKo(hangulizeName(ru));
  return own ? { ko: own, fixed: own !== ko } : { ko, fixed: false };
}

// ── имена в переводе — по словарю ────────────────────────────────────────────

const RU_WORD = /[А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]+(?:-[А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]+)*/gu;
const compact = (s: string) => s.replace(/\s+/g, "");

/** Сколько раз имя названо в русском тексте: одно слово — в любом падеже; несколько слов — подряд, каждое в любом падеже. */
export function mentionsRu(text: string, name: string): number {
  const words = text.match(RU_WORD) ?? [];
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 0;
  let n = 0;
  for (let i = 0; i + parts.length <= words.length; i++) {
    if (parts.every((p, j) => sameEntity(words[i + j]!, p) || words[i + j]!.toLowerCase() === p.toLowerCase())) {
      n += 1;
      i += parts.length - 1;
    }
  }
  return n;
}

/**
 * Л6b (#1382): сколько раз имя словаря названо в оригинале на языке `from`. ru — mentionsRu, как всегда. kk — то же, но
 * казахские буквы сравниваются с русскими «двойниками» (Сәуле = Сауле); uk — как ru; en и другие — слово целиком (латиница
 * без падежей), с той же терпимостью к окончанию, что у sameEntity.
 */
export function mentionsIn(text: string, name: string, from: BookLang = "ru"): number {
  if (from === "ru") return mentionsRu(text, name);
  if (from === "kk") return mentionsRu(foldKk(text), foldKk(name));
  if (from === "uk") return mentionsRu(text, name);
  // английское притяжательное «Tom's» — то же имя
  const words = (text.match(/\p{L}+(?:['’-]\p{L}+)*/gu) ?? []).map((w) => w.replace(/['’]s$/iu, ""));
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 0;
  let n = 0;
  for (let i = 0; i + parts.length <= words.length; i++) {
    if (parts.every((p, j) => words[i + j]!.toLowerCase() === p.toLowerCase() || sameEntity(words[i + j]!, p))) {
      n += 1;
      i += parts.length - 1;
    }
  }
  return n;
}

function countKo(text: string, ko: string): number {
  const t = compact(text);
  const k = compact(ko);
  if (!k) return 0;
  let n = 0;
  for (let i = t.indexOf(k); i >= 0; i = t.indexOf(k, i + k.length)) n += 1;
  return n;
}

/** Что может стоять сразу после имени в одном слове: частицы и связка (게슈카는, 게슈카였다, 게슈카라고). */
const AFTER_NAME = /^(?:이)?(?:은|는|이|가|을|를|와|과|의|에|에게|에게서|한테|한테서|께|께서|도|만|로|으로|랑|야|아|하고|처럼|보다|까지|부터|마저|조차|라고|라는|란|였다|이었다|이다|입니다|였고|이고|네|씨|님)?$/;
const HANGUL_RUN = /[가-힣]+/g;

/** Обычные слова, которые нельзя принять за вариант имени, даже если похожи: слова родства и частые слова рассказа. */
const NOT_NAMES = new Set(["아버지", "어머니", "할머니", "할아버지", "아주머니", "아저씨", "남동생", "여동생", "우리는", "그리고", "그러나", "그래서", "그때는"]);

/**
 * Варианты словарного написания в корейском тексте: начало слова длиной как у имени (± слог), после него — конец слова
 * или частица, первый слог начинается так же (согласная и гласная), согласные слова расходятся не больше чем в одной,
 * а буквы — не больше чем на 45 %. Только для имён из одного слова длиной от трёх слогов: короткое имя (미라) слишком похоже на обычные слова (미리).
 */
export function spellingVariants(
  textKo: string,
  dictKo: string,
  protect: ReadonlySet<string> = new Set(),
  /** Согласные ДРУГИХ имён оригинала (через «-»): слово с такими согласными — другое имя (마리나 рядом с 마리야), не вариант */
  otherNames: ReadonlySet<string> = new Set(),
): string[] {
  const d = dictKo.trim();
  const n = [...d].length;
  if (/\s/.test(d) || n < 3 || ![...d].every(isSyllable)) return [];
  const dLetters = letters(d);
  const dSkel = koSkeleton(d);
  const dFirst = L_CLASS[jamoOf(d[0]!).l];
  const maxLetters = Math.ceil(dLetters.length * 0.45);
  const own = dSkel.join("-");
  const first = jamoOf(d[0]!);
  const stop = [...NOT_NAMES];
  const found = new Set<string>();
  for (const m of textKo.matchAll(HANGUL_RUN)) {
    const run = m[0];
    // само словарное написание с частицей (게슈카는) и обычные слова (아버지는) — не варианты
    if (run.startsWith(d) || stop.some((w) => run.startsWith(w))) continue;
    // первый слог — тот же звук (согласная и гласная): 겐시 / 겟슈카 для 게슈카 — да, «얼마나» для 엘레나 — нет
    const head = jamoOf(run[0]!);
    if (L_CLASS[head.l] !== dFirst || head.v !== first.v) continue;
    const cands: { cand: string; dist: number; bare: boolean }[] = [];
    for (const len of [n - 1, n, n + 1]) {
      if (len < 2 || len > run.length) continue;
      const cand = run.slice(0, len);
      const rest = run.slice(len);
      if (protect.has(cand)) continue;
      if (rest && !AFTER_NAME.test(rest)) continue;
      const skel = koSkeleton(cand);
      if (distance(skel, dSkel) > 1) continue;
      if (skel.join("-") !== own && otherNames.has(skel.join("-"))) continue;
      const dist = distance(letters(cand), dLetters);
      if (dist > maxLetters) continue;
      cands.push({ cand, dist, bare: !rest });
    }
    // слово делится на «вариант + частица» (빅토 + 를) — берём такой разбор, а не слово целиком (빅토를 похоже на 빅토르)
    const withParticle = cands.filter((c) => !c.bare);
    const best = (withParticle.length ? withParticle : cands).sort((a, b) => a.dist - b.dist)[0];
    if (best) found.add(best.cand);
  }
  return [...found];
}

/** Заменить вариант на словарное написание — с начала слова, частицу после имени согласуем с новым окончанием. */
/**
 * Заменить вариант на словарное написание — только целым словом: вариант и после него ничего или частица / связка
 * (AFTER_NAME). Вариант, который оказался началом другого слова («빅토» внутри «빅토르가»), не трогаем — иначе получилось
 * бы «빅토르르가». Простую частицу согласуем с новым окончанием (빅토는 → 빅토르는, 게시카를 → 게슈카를).
 */
function replaceVariant(text: string, from: string, to: string): string {
  if (!text || from === to) return text;
  return text.replace(HANGUL_RUN, (run) => {
    if (!run.startsWith(from)) return run;
    const rest = run.slice(from.length);
    if (rest && !AFTER_NAME.test(rest)) return run;
    const simple = /^(?:으로|로|을|를|은|는|이|가|과|와)$/.test(rest) ? rest : undefined;
    return to + (simple ? fitParticle(to, simple === "이" ? "가" : simple) : rest);
  });
}

export interface DictNameIssue {
  /** Имя по-русски (как в словаре семьи) */
  ru: string;
  /** Написание словаря */
  ko: string;
  /** Что стоит в переводе вместо него (пусто — имени в переводе не нашли) */
  variants: string[];
}

export interface DictNamesResult<T extends Translated> {
  out: T;
  /** Заменено по словарю без ИИ */
  fixed: SpellingFix[];
  /** Имя названо в оригинале, а словарного написания в переводе нет, и однозначно исправить нельзя */
  open: DictNameIssue[];
}

/**
 * Имена перевода — по словарю семьи. ru — русский оригинал целиком (заголовок, текст, цитата), required — обязательные
 * написания словаря (requiredSpellings). Имя из оригинала есть в переводе словарным написанием столько же раз (или
 * больше) — всё в порядке. Иначе ищем в тексте вариант написания: ровно один — заменяем его везде (текст, заголовок,
 * цитата); ни одного или несколько — оставляем как есть и возвращаем в open (замечание для повтора перевода), если
 * словарного написания в переводе нет вовсе.
 */
export function enforceDictNames<T extends Translated>(
  ru: string,
  out: T,
  requiredIn: readonly NamePair[],
  /** Л6b (#1382): язык оригинала `ru` (история на языке рассказа); по умолчанию ru — как всегда */
  from: BookLang = "ru",
): DictNamesResult<T> {
  const fixed: SpellingFix[] = [];
  const open: DictNameIssue[] = [];
  let { text_ko, title_ko, quote_ko } = out;
  // фамилия глоссария никогда не меняется на транслитерацию (surname-ko.ts): сверяем с написанием, где она по глоссарию
  const required = requiredIn.map((r) => ({ ru: r.ru, ko: withGlossarySurname(r.ru, r.ko.trim()) }));
  const protect = new Set(required.map((r) => r.ko.trim()));
  // слова с заглавной буквы в оригинале — возможные другие имена и места (Марина рядом с Марией)
  // (Л6b: у оригинала не на русском — без этой подсказки: звучание слова по-русски там не угадать; kk — после «двойников»)
  const src = from === "kk" ? ru.replace(RU_WORD, (w) => (w[0] === w[0]!.toUpperCase() ? foldKk(w).replace(/^./, (c) => c.toUpperCase()) : foldKk(w))) : ru;
  const capitalized = from === "ru" || from === "kk" || from === "uk" ? [...new Set((src.match(RU_WORD) ?? []).filter((w) => /^[А-ЯЁ]/.test(w) && w.length >= 3 && RU_ONLY.test(w.toLowerCase())))] : [];
  for (const r of required) {
    const ko = r.ko.trim();
    if (!ko) continue;
    const said = from === "ru" ? mentionsRu(ru, r.ru) : mentionsIn(ru, r.ru, from);
    if (!said) continue;
    const all = () => `${title_ko}\n${text_ko}\n${quote_ko}`;
    if (countKo(all(), ko) >= said) continue;
    const others = new Set([...protect].filter((p) => p !== ko));
    // согласные каждого слова с заглавной буквы: совпали с согласными словарного имени — это оно само в падеже, иначе — другое имя
    const otherNames = new Set(capitalized.map((w) => koSkeleton(hangulizeRu(ruSound(w))).join("-")).filter(Boolean));
    const variants = spellingVariants(all(), ko, others, otherNames);
    if (variants.length === 1) {
      const from = variants[0]!;
      text_ko = replaceVariant(text_ko, from, ko);
      title_ko = replaceVariant(title_ko, from, ko);
      quote_ko = replaceVariant(quote_ko, from, ko);
      fixed.push({ ru: r.ru, from, to: ko });
    }
    if (countKo(all(), ko) === 0) open.push({ ru: r.ru, ko, variants: variants.length === 1 ? [] : variants });
  }
  if (!fixed.length) return { out, fixed, open };
  const names = out.names?.map((n) => {
    const f = fixed.find((x) => sameEntity(x.ru, n.ru));
    return f ? { ru: n.ru, ko: f.to } : n;
  });
  return { out: { ...out, text_ko, title_ko, quote_ko, ...(names ? { names } : {}) }, fixed, open };
}

/** Замечание к повтору перевода: какие имена написаны не по словарю семьи. */
export function dictNameNote(open: readonly DictNameIssue[]): string | null {
  if (!open.length) return null;
  const items = open
    .slice(0, 6)
    .map((i) => `«${i.ru}» по словарю семьи пишется ${i.ko}${i.variants.length ? ` (в переводе: ${i.variants.slice(0, 3).join(", ")})` : " — в переводе этого написания нет"}`);
  return `Имена не по словарю семьи: ${items.join("; ")}. Пиши эти имена ровно так, как в names, везде, где они есть в оригинале, и не заменяй имя словом родства.`.slice(0, 500);
}
