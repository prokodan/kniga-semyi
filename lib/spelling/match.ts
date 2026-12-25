// Флаг name_spelling: слой написания имён при показе — без ИИ, без пересборки, тексты в базе не меняются.
// Семья поправила имя человека / места в древе или словаре → замена «было → стало» хранится (family_spellings), а глава,
// рассказ, разворот RU | KR, PDF и сказки показываются уже с новым написанием. Чистые функции — тестируются напрямую.
//
// Русский (и казахский текст — та же кириллица): только целые слова, падежное окончание сохраняется. Слово узнаётся тем же
// сравнением, что «Перечень имён» и проверка главы (F1 / F2, lib/book/assemble/metrics.ts: fold — регистр, ё, казахские
// буквы; основа без последней гласной; у имени с заглавной — только слово с заглавной). Окончание — только из списка
// падежных окончаний (русские и казахские): «Светлая» — не «Света», «Галина» — не «Галя».
//   Күлшат / Күлшатты → Күләш / Күләшты; Галю Тэнг → Галю Тен; Вовы → Володи (а ↔ я — по таблице, как в словаре #104).
// Корейский: целое слово, после — ничего или частица (тот же список частиц, что у словаря).
// Цепочки «А → Б, Б → В» схлопываются в «А → В»; «А → Б, Б → А» — правок нет. Все замены — за один проход по тексту.
import { fold } from "@/lib/book/assemble/metrics";
import { KO_PARTICLES, normName, obliqueBase } from "@/lib/entities/replace";
import { replaceNames } from "@/lib/book/names";
import { GOVERNS, redecline } from "./decline";

/** Одна правка семьи: русское и / или корейское написание (что поменялось). */
export interface SpellingEdit {
  from_ru?: string | null;
  to_ru?: string | null;
  from_ko?: string | null;
  to_ko?: string | null;
}

/** Правило одного языка после схлопывания цепочек. */
export interface SpellingRule {
  from: string;
  to: string;
}

export interface SpellingRules {
  ru: SpellingRule[];
  ko: SpellingRule[];
}

const LETTER = "\\p{L}\\p{M}\\p{N}";
const VOWEL_END = /[аяоеёиыйь]$/iu;

/** Русские падежные окончания (ед. и мн. ч.) — как у замены словаря (lib/entities/replace.ts). */
const RU_ENDINGS = [
  "а", "я", "у", "ю", "е", "ы", "и", "о", "ой", "ей", "ом", "ем", "ым", "им", "ов", "ев", "ам", "ям", "ами", "ями", "ах", "ях", "ою", "ею",
  "ого", "его", "ому", "ему",
];
/** Казахские падежные окончания и множественное число (Күлшатты, Күлшатқа, Алматыда, Ерланның, Ерланмен…). */
const KK_ENDINGS = [
  "ты", "ті", "ды", "ді", "ны", "ні", "ға", "ге", "қа", "ке", "на", "не", "а", "е", "да", "де", "та", "те", "нда", "нде",
  "дан", "ден", "тан", "тен", "нан", "нен", "ның", "нің", "дың", "дің", "тың", "тің", "мен", "бен", "пен", "лар", "лер",
  "дар", "дер", "тар", "тер", "ға", "ке",
];
// сравниваем по fold (как основу): «ның» и «нын» — одно окончание
const KK_FOLDED = new Set(KK_ENDINGS.map(fold));
const ENDINGS = new Set([...RU_ENDINGS, ...KK_ENDINGS].map(fold));

/** Окончания первого склонения: твёрдый вариант («Вова») → мягкий («Володя»), и обратно. */
const HARD_TO_SOFT: Record<string, string> = { а: "я", ы: "и", у: "ю", е: "е", ой: "ей", ою: "ею", ам: "ям", ами: "ями", ах: "ях" };
const SOFT_TO_HARD: Record<string, string> = { ...Object.fromEntries(Object.entries(HARD_TO_SOFT).map(([h, s]) => [s, h])), е: "е", и: "ы" };

/** Ключ написания для правил: без регистра, ё = е. Казахские буквы различаются: «Сауле» → «Сәуле» — настоящая правка. */
const key = (s: string) => normName(s).toLowerCase().replace(/ё/g, "е");

// ---------------- правила: цепочки ----------------

/**
 * Правки семьи (по времени, старые первыми) → правила «было → стало» по языкам. Одно и то же «было» правили дважды —
 * действует последняя правка; «А → Б, Б → В» → «А → В» и «Б → В»; петля («А → Б, Б → А») и правило в самого себя — нет.
 */
export function spellingRules(edits: readonly SpellingEdit[]): SpellingRules {
  return { ru: collapse(edits.map((e) => pair(e.from_ru, e.to_ru))), ko: collapse(edits.map((e) => pair(e.from_ko, e.to_ko))) };
}

function pair(from: string | null | undefined, to: string | null | undefined): SpellingRule | null {
  const f = from ? normName(from) : "";
  const t = to ? normName(to) : "";
  return f && t && f !== t ? { from: f, to: t } : null;
}

function collapse(list: readonly (SpellingRule | null)[]): SpellingRule[] {
  // по каждому «было» — последняя правка (её номер по времени)
  const last = new Map<string, { rule: SpellingRule; at: number }>();
  list.forEach((r, at) => {
    if (r) last.set(key(r.from), { rule: r, at });
  });
  const out: SpellingRule[] = [];
  for (const [k, { rule, at }] of last) {
    // цепочка — только по правкам позже этой: «А → Б», потом «Б → В» — это «А → В»; «Б → В» раньше «А → Б» — новое «Б»
    let to = rule.to;
    let when = at;
    const seen = new Set<string>([k]);
    for (let n = last.get(key(to)); n && n.at > when && !seen.has(key(n.rule.from)); n = last.get(key(to))) {
      seen.add(key(n.rule.from));
      to = n.rule.to;
      when = n.at;
    }
    if (key(to) !== k) out.push({ from: rule.from, to });
  }
  // длинные имена первыми: «Галя Тэнг» раньше «Галя»
  return out.sort((a, b) => words(b.from).length - words(a.from).length || b.from.length - a.from.length);
}

// ---------------- русский: слово с падежом ----------------

function words(name: string): string[] {
  return name.match(new RegExp(`[${LETTER}]+`, "gu")) ?? [];
}

/** Разделители между словами имени: пробел или дефис («Иссык-Куль»). */
function separators(name: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`[${LETTER}]+([^${LETTER}]*)`, "gu");
  for (const m of name.matchAll(re)) out.push(m[1] ?? "");
  return out.slice(0, -1);
}

const isUpper = (c: string) => c !== c.toLowerCase() && c === c.toUpperCase();

/** Регистр как в найденном слове: первая буква, а слово целиком заглавными — заглавными. */
function withCase(found: string, repl: string): string {
  if (found.length > 1 && [...found].every((c) => !/\p{L}/u.test(c) || isUpper(c))) return repl.toUpperCase();
  const first = found.charAt(0);
  const r = repl.charAt(0);
  return (isUpper(first) ? r.toUpperCase() : r.toLowerCase()) + repl.slice(1);
}

/**
 * Слово текста — форма слова имени from? Тогда — та же форма слова to; нет (или форму не знаем) — null.
 * Основа сравнивается по fold (регистр, ё, казахские буквы), окончание — из списка падежных.
 */
export function convertWord(word: string, from: string, to: string): string | null {
  if (isUpper(from.charAt(0)) && !isUpper(word.charAt(0))) return null; // «светлая», «с верой» — не имена
  const w = fold(word);
  const f = fold(from);
  const toVowel = VOWEL_END.test(to);
  if (w === f) return withCase(word, to); // та же форма, что в словаре
  if (!VOWEL_END.test(from)) {
    // «Күлшат», «Тэнг»: основа — всё слово
    if (!w.startsWith(f)) return null;
    const ending = word.slice(from.length);
    if (ending && !ENDINGS.has(fold(ending))) return null;
    if (!ending) return withCase(word, to);
    return toVowel ? null : withCase(word, to + ending.toLowerCase());
  }
  // казахская форма имени на гласную целиком: «Алматыда», «Әлиямен» — окончание после всего слова
  if (w.startsWith(f) && w.length > f.length && KK_FOLDED.has(w.slice(f.length))) {
    return toVowel ? withCase(word, to + word.slice(from.length).toLowerCase()) : null;
  }
  // «Галя», «Сергей», «Игорь»: основа без последней буквы, окончание обязательно
  const stem = f.slice(0, -1);
  if (stem.length < 2 || !w.startsWith(stem) || w.length === stem.length) return null;
  const ending = fold(word.slice(from.length - 1));
  if (!ENDINGS.has(ending)) return null;
  const last = f.slice(-1);
  if (ending === last) return withCase(word, to); // та же форма, что в словаре
  if (!toVowel) return null; // «Галя» → «Гал»: склонение не угадываем
  const toLast = fold(to).slice(-1);
  let next: string | undefined;
  if (toLast === last) next = ending;
  else if (last === "а" && toLast === "я") next = HARD_TO_SOFT[ending];
  else if (last === "я" && toLast === "а") next = SOFT_TO_HARD[ending];
  return next === undefined ? null : withCase(word, to.slice(0, -1) + next);
}

interface Token {
  text: string;
  start: number;
  end: number;
}

function tokens(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(new RegExp(`[${LETTER}]+`, "gu"))) out.push({ text: m[0], start: m.index, end: m.index + m[0].length });
  return out;
}

/** Между словами имени в тексте — тот же разделитель: дефис у «Иссык-Куль», пробелы (без перевода строки) у «Галя Тен». */
const gapOk = (gap: string, sep: string) => (/-/.test(sep) ? /^[-\u2010\u2011]$/.test(gap) : /^[ \t\u00a0]+$/.test(gap));

interface PreparedRu {
  from: string[];
  to: string[];
  seps: string[];
  /** Число слов совпадает — каждое слово склоняется своим окончанием; нет — только точная фраза */
  aligned: boolean;
  rule: SpellingRule;
}

function prepareRu(rules: readonly SpellingRule[]): PreparedRu[] {
  return rules.map((rule) => {
    const from = words(rule.from);
    const to = words(rule.to);
    return { from, to, seps: separators(rule.from), aligned: from.length === to.length, rule };
  });
}

/** Слово перед i-м — вместе с «из-» у «из-под». */
function prevWord(text: string, toks: readonly Token[], i: number): string {
  const p = toks[i - 1];
  if (!p || !/^[ \t\u00a0]+$/.test(text.slice(p.end, toks[i]!.start))) return "";
  const before = toks[i - 2];
  const dash = before && text.slice(before.end, p.start) === "-" ? `${before.text}-` : "";
  return `${dash}${p.text}`.toLowerCase();
}

/** «Ерлан» → «Ерлан Касымов», а в тексте уже «Ерлана Касымова»: дописывать фамилию второй раз нельзя. */
function alreadyFull(text: string, toks: readonly Token[], i: number, p: PreparedRu): boolean {
  if (p.from.length !== 1 || p.to.length < 2) return false;
  const at = p.to.findIndex((w) => key(w) === key(p.from[0]!));
  if (at < 0) return false;
  const near = (j: number, w: string | undefined) => {
    const t = toks[j];
    return Boolean(t && w && fold(t.text).startsWith(fold(VOWEL_END.test(w) ? w.slice(0, -1) : w)) && !/[.!?\n]/.test(text.slice(Math.min(t.end, toks[i]!.end), Math.max(t.start, toks[i]!.start))));
  };
  return near(i + 1, p.to[at + 1]) || near(i - 1, p.to[at - 1]);
}

/**
 * #777: правка одного слова, при которой меняется склонение, — когда падеж слова в тексте известен:
 *  • прежнее записано в косвенном падеже («из Посьета», запись «Посьета» → «Посьет»): окончание остаётся — «из Посьета»;
 *  • другое склонение («у Вовы» → «Владимир Петрович») — новое имя в том же падеже (decline.ts).
 */
function byCase(text: string, toks: readonly Token[], i: number, p: PreparedRu): string | null {
  if (p.from.length !== 1 || !isUpper(p.from[0]!.charAt(0)) || !isUpper(toks[i]!.text.charAt(0))) return null;
  const word = toks[i]!.text;
  const prev = prevWord(text, toks, i);
  if (p.to.length === 1 && !VOWEL_END.test(p.to[0]!)) {
    const base = obliqueBase(p.from[0]!, p.to[0]!);
    const oblique = base !== null && (/(?:[уюе]|[оеыи]м|ой|ей|ами|ями|ах|ях)$/iu.test(p.from[0]!) || (key(word) === key(p.from[0]!) && GOVERNS.has(prev)));
    if (oblique && fold(word).startsWith(fold(base))) {
      const ending = word.slice(base.length).toLowerCase();
      if (!ending || ENDINGS.has(fold(ending))) return withCase(word, p.to[0]! + ending);
    }
  }
  return key(word) === key(p.from[0]!) ? null : redecline(word, p.from[0]!, p.rule.to, prev);
}

/** Совпадение правила с текстом с токена i: замена фразы или null. */
function matchAt(text: string, toks: readonly Token[], i: number, p: PreparedRu): { end: number; repl: string; last: number } | null {
  const n = p.from.length;
  if (!n || i + n > toks.length) return null;
  for (let j = 1; j < n; j++) if (!gapOk(text.slice(toks[i + j - 1]!.end, toks[i + j]!.start), p.seps[j - 1] ?? " ")) return null;
  if (alreadyFull(text, toks, i, p)) return null;
  const cased = byCase(text, toks, i, p);
  if (cased !== null) {
    // таблицы ниже знают больше форм (казахские окончания, «Вовы» → «Володи») — им первое слово
    const known = p.aligned && key(toks[i]!.text) !== key(p.from[0]!) ? convertWord(toks[i]!.text, p.from[0]!, p.to[0]!) : null;
    if (known === null) return { end: toks[i]!.end, repl: cased, last: i };
  }
  if (p.aligned) {
    const parts: string[] = [];
    for (let j = 0; j < n; j++) {
      const c = convertWord(toks[i + j]!.text, p.from[j]!, p.to[j]!);
      if (c === null) return null;
      parts.push(c);
    }
    // разделители текста между словами сохраняем
    let repl = parts[0]!;
    for (let j = 1; j < n; j++) repl += text.slice(toks[i + j - 1]!.end, toks[i + j]!.start) + parts[j];
    return { end: toks[i + n - 1]!.end, repl, last: i + n - 1 };
  }
  // разное число слов («Галя» → «Галина Тен»): только именительная форма каждого слова
  for (let j = 0; j < n; j++) if (key(toks[i + j]!.text) !== key(p.from[j]!)) return null;
  if (isUpper(p.from[0]!.charAt(0)) && !isUpper(toks[i]!.text.charAt(0))) return null;
  return { end: toks[i + n - 1]!.end, repl: withCase(toks[i]!.text, p.rule.to), last: i + n - 1 };
}

export interface Spelled {
  text: string;
  count: number;
}

/** Русский (или казахский) текст с новым написанием имён. Пустой текст — как есть. */
export function spellRu(text: string, rules: readonly SpellingRule[]): Spelled {
  if (!text || !rules.length) return { text, count: 0 };
  const prepared = prepareRu(rules);
  const toks = tokens(text);
  let out = "";
  let at = 0;
  let count = 0;
  for (let i = 0; i < toks.length; i++) {
    for (const p of prepared) {
      const m = matchAt(text, toks, i, p);
      if (!m) continue;
      out += text.slice(at, toks[i]!.start) + m.repl;
      at = m.end;
      count++;
      i = m.last;
      break;
    }
  }
  return count ? { text: out + text.slice(at), count } : { text, count: 0 };
}

// ---------------- корейский: целое слово ----------------

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PARTICLES = `(?:${KO_PARTICLES.map(esc).join("|")})?`;

/** Корейский текст с новым написанием: имя целым словом (перед ним не буква, после — ничего или частица). */
export function spellKo(text: string, rules: readonly SpellingRule[]): Spelled {
  const list = rules.filter((r) => [...r.from].length >= 2);
  if (!text || !list.length) return { text, count: 0 };
  const byFrom = new Map(list.map((r) => [r.from, r.to]));
  const alt = [...byFrom.keys()].sort((a, b) => b.length - a.length).map(esc).join("|");
  const re = new RegExp(`(?<![${LETTER}])(${alt})(?=${PARTICLES}(?![${LETTER}]))`, "gu");
  let count = 0;
  const out = text.replace(re, (m: string) => {
    count++;
    return byFrom.get(m) ?? m;
  });
  return { text: out, count };
}

// ---------------- что показываем ----------------

export type SpellLang = "ru" | "ko" | "kk" | string;

/** Слой написания одной семьи: по языку текста. Без правил — тексты как есть (тот же объект). */
export interface Speller {
  /** Есть ли правки (нет — всё показывается как раньше) */
  readonly active: boolean;
  text<T extends string | null | undefined>(value: T, lang: SpellLang): T;
  /**
   * Л6a (#1382): текст-оригинал на языке рассказа (kk / ko / en / uk — строка story_texts с is_original, главная строка
   * главы на этом языке) — формы имени по правилам языка (lib/book/names.ts, правила Л5b): Асанға → Әлібекке, 영숙이 →
   * 영수가, Harold's → Harald's. Ищем те же написания, что словарь у оригинала: ko — корейское и основное, остальные —
   * основное (казахское написание словарь пишет основной заменой). ru — как text(). Нет метода — как text().
   */
  native?<T extends string | null | undefined>(value: T, lang: SpellLang): T;
}

export const NO_SPELLING: Speller = { active: false, text: (v) => v };

/** Л6a: оригинал на языке рассказа — правилами языка; у спеллера без native (заглушки, тесты) и для ru — как text(). */
export function spellNative<T extends string | null | undefined>(sp: Speller, value: T, lang: SpellLang): T {
  return lang !== "ru" && sp.native ? sp.native(value, lang) : sp.text(value, lang);
}

/**
 * `native` (Л6a, флаг book_any_lang): оригиналы на языке рассказа — формами по правилам языка (Speller.native). Без опции
 * — метода нет, оригиналы идут прежней заменой (text), как до Л6a.
 */
export function createSpeller(rules: SpellingRules, opts: { native?: boolean } = {}): Speller {
  if (!rules.ru.length && !rules.ko.length) return NO_SPELLING;
  const text = <T extends string | null | undefined>(value: T, lang: SpellLang): T => {
    if (typeof value !== "string" || !value) return value;
    // корейский — хангыль; остальные языки книги (ru, kk) — кириллица
    return (lang === "ko" ? spellKo(value, rules.ko).text : spellRu(value, rules.ru).text) as T;
  };
  if (!opts.native) return { active: true, text };
  return {
    active: true,
    text,
    native<T extends string | null | undefined>(value: T, lang: SpellLang): T {
      if (typeof value !== "string" || !value) return value;
      if (lang === "ru") return spellRu(value, rules.ru).text as T;
      const pairs = lang === "ko" ? [...rules.ko, ...rules.ru] : rules.ru;
      return replaceNames(value, pairs, lang).text as T;
    },
  };
}
