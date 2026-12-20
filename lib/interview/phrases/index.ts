// Л1a: каталог фраз движка интервью — API. Источник правды по фразам движка на всех языках (ru, kk, ko, en, uk, tr).
//   phrase("engine:skip", "kk")                       → «Жарайды, басқа нәрсе туралы сөйлесейік.»
//   phrase("name:R3:home", "kk", { home: "апа" })     → «Сіз оны апа деп атайтын едіңіз, …»
//   localize(русская выдача движка, "kk", { … })      → та же выдача на языке рассказа (флаг interview_lang_full)
// Без server-only: каталог читают движок (сервер) и библиотека голоса.
import { fillKo, JOSA_PAIRS } from "../ko-josa";
import { fillTr } from "@/lib/i18n/tr-suffix";
import type { LifeBlock } from "@/lib/types";
import { BLOCK_NAMES, CATALOG } from "./catalog";
import { PHRASE_LANGS, type PhraseDef, type PhraseLang } from "./types";

export { BLOCK_NAMES, CATALOG } from "./catalog";
export { PHRASE_LANGS, isPhraseLang, type PhraseDef, type PhraseKind, type PhraseLang } from "./types";
export { inLang, russianSentences } from "./guard";

const BY_ID = new Map(CATALOG.map((p) => [p.id, p]));

/** Плейсхолдеры текста: «{name}» → name, без повторов, в порядке появления. */
export function placeholders(text: string): string[] {
  return [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!))];
}

export function phraseDef(id: string): PhraseDef {
  const p = BY_ID.get(id);
  if (!p) throw new Error(`phrases: нет фразы «${id}»`);
  return p;
}

/** Фраза на языке с подстановками. Неизвестный id или пропущенная подстановка — ошибка (это ошибка кода, не данных). */
export function phrase(id: string, lang: PhraseLang, vars: Readonly<Record<string, string>> = {}): string {
  const text = phraseDef(id).text[lang];
  const missing = (k: string): never => {
    throw new Error(`phrases: «${id}» ждёт подстановку {${k}}`);
  };
  // Л5a (#1361): ko — частица после подстановки по 받침 («{name}이에요» → «…예요» после гласной)
  if (lang === "ko") return fillKo(text, vars, missing);
  // ТР2 (#1540): tr — суффикс после подстановки через апостроф по гармонии гласных («{name}'in» → «Ayşe'nin»)
  if (lang === "tr") return fillTr(text, vars, missing);
  return text.replace(/\{(\w+)\}/g, (_m, k: string) => vars[k] ?? missing(k));
}

/** Фразы группы (`filler`, `wait`, `ack`, `neutral`, …) в порядке каталога. */
export function group(prefix: string): PhraseDef[] {
  return CATALOG.filter((p) => p.id.startsWith(`${prefix}:`));
}

// ---------------- русская выдача → язык рассказа ----------------

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Фраза без подстановок — по точному русскому тексту (первая по каталогу: фразы глав раньше общих шаблонов). */
const EXACT = new Map<string, PhraseDef>();
for (const p of CATALOG) if (placeholders(p.text.ru).length === 0 && !EXACT.has(norm(p.text.ru))) EXACT.set(norm(p.text.ru), p);

/** Фраза с подстановками — регулярка по русскому тексту. */
const TEMPLATES = CATALOG.filter((p) => placeholders(p.text.ru).length > 0).map((p) => {
  const names = placeholders(p.text.ru);
  const source = escape(norm(p.text.ru)).replace(/\\\{(\w+)\\\}/g, "(.+?)");
  return { p, names: [...p.text.ru.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!), unique: names, re: new RegExp(`^${source}$`, "u") };
});

/** Какой фразой каталога является русский текст целиком (и чем заполнены подстановки). null — не фраза каталога. */
export function matchRu(text: string): { def: PhraseDef; vars: Record<string, string> } | null {
  const t = norm(text);
  const exact = EXACT.get(t);
  if (exact) return { def: exact, vars: {} };
  for (const tpl of TEMPLATES) {
    const m = t.match(tpl.re);
    if (!m) continue;
    const vars: Record<string, string> = {};
    tpl.names.forEach((n, i) => (vars[n] = m[i + 1]!));
    return { def: tpl.p, vars };
  }
  return null;
}

/** Русский предлог перед догадкой в переспросе (names.ts → confirmText: «Правильно ли я поняла: из Уштобе?»). */
const RU_PREP = /^(?:из-под|из-за|из|под|в|во|на|до|около|возле|у|с|со|за|к|ко|по|от|через)\s+/iu;
const BLOCK_BY_RU = new Map(Object.entries(BLOCK_NAMES).map(([b, t]) => [t.ru, b as LifeBlock]));

/** Подстановки, которые каталог переводит сам: название главы, догадка без русского предлога, домашнее слово семьи как есть. */
function defaultResolve(name: string, value: string, lang: PhraseLang): string | null {
  if (name === "title") {
    const b = BLOCK_BY_RU.get(value.trim());
    return b ? BLOCK_NAMES[b][lang] : null;
  }
  if (name === "guess") return value.replace(RU_PREP, "").trim() || null;
  if (name === "home") return value.trim() || null;
  if (name === "cue") return value.trim() || null; // Ф2 (#1649): цитата рассказчика — его слова, как сказаны
  return null;
}

export interface LocalizeOptions {
  /**
   * Подстановка на языке рассказа (например, текст вопроса банка: {question}). null / нет — как решит каталог
   * (название главы, догадка, домашнее слово); не нашлось — короткий вариант фразы без подстановки.
   */
  resolve?: (name: string, value: string) => string | null | undefined;
  /** Кусок, которого нет в каталоге (мостик или уточнение модели), — чем заменить; null — убрать. По умолчанию — убрать. */
  unknown?: (text: string) => string | null;
}

/** Предложения (для склейки фраз движка через пробел: «мостик модели» + «переход раздела»). */
function sentences(text: string): string[] {
  return norm(text)
    .split(/(?<=[.!?…])\s+(?=[^\s»“"])/u)
    .filter(Boolean);
}

function render(hit: { def: PhraseDef; vars: Record<string, string> }, lang: PhraseLang, opts: LocalizeOptions): string | null {
  const names = placeholders(hit.def.text.ru);
  if (names.length === 0) return hit.def.text[lang];
  const vars: Record<string, string> = {};
  for (const n of names) {
    const v = opts.resolve?.(n, hit.vars[n]!) ?? defaultResolve(n, hit.vars[n]!, lang);
    if (!v) return hit.def.short ? phrase(hit.def.short, lang) : null;
    vars[n] = v;
  }
  return phrase(hit.def.id, lang, vars);
}

/**
 * Русская выдача движка → язык рассказа. Текст режется на фразы каталога (несколько фраз подряд через пробел —
 * как их склеивает движок); всё, чего в каталоге нет (мостик или уточнение модели), — через `opts.unknown`.
 * ru — как есть.
 */
export function localize(text: string, lang: PhraseLang, opts: LocalizeOptions = {}): string {
  if (lang === "ru" || !text.trim()) return text;
  const parts = sentences(text);
  const out: string[] = [];
  let pending: string[] = [];
  const flush = () => {
    if (!pending.length) return;
    const r = opts.unknown?.(pending.join(" ")) ?? null;
    if (r) out.push(r);
    pending = [];
  };
  for (let i = 0; i < parts.length; ) {
    let done = false;
    for (let j = parts.length; j > i; j--) {
      const hit = matchRu(parts.slice(i, j).join(" "));
      if (!hit) continue;
      const r = render(hit, lang, opts);
      if (r === null) continue;
      flush();
      out.push(r);
      i = j;
      done = true;
      break;
    }
    if (!done) pending.push(parts[i++]!);
  }
  flush();
  return out.join(" ");
}

/** Детерминированный выбор из списка по тексту (одна и та же реплика модели — одна и та же замена). */
export function pickFor(text: string, ids: readonly string[]): string {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return ids[h % ids.length]!;
}

/** Все тексты языка без подстановок — то, что можно записать студийным клипом. */
export function fixedTexts(lang: PhraseLang): { def: PhraseDef; text: string }[] {
  return CATALOG.filter((p) => p.kind !== "screen" && placeholders(p.text[lang]).length === 0).map((p) => ({ def: p, text: p.text[lang] }));
}

/** Тексты языка с подстановками — регулярками (живой синтез узнаёт язык фразы: kk без замены казахских букв). */
export function templatePatterns(lang: PhraseLang): RegExp[] {
  return CATALOG.filter((p) => placeholders(p.text[lang]).length > 0).map(
    (p) => {
      let src = escape(norm(p.text[lang])).replace(/\\\{(\w+)\\\}/g, ".+?");
      // Л5a (#1361): ko — частица после подстановки выбирается по 받침, в регулярке — любая из пары
      if (lang === "ko") src = src.replace(KO_PARTICLE_AFTER_VAR, (_m, q: string, j: string) => `.+?${q}(?:${josaAlt(j)})`);
      // ТР2 (#1540): tr — суффикс после подстановки через апостроф и частица mı / mi / mu / mü по гармонии (fillTr), в регулярке — любые
      if (lang === "tr") src = src.replace(/\.\+\?['’]\p{L}+/gu, ".+?['’]\\p{L}+").replace(/\.\+\? m[ıiuü](?!\p{L})/gu, ".+? m(?:ı|i|u|ü)");
      return new RegExp(`^${src}$`, "u");
    },
  );
}

const KO_PARTICLE_AFTER_VAR = new RegExp(
  `\\.\\+\\?([」』”"»)]*)(${JOSA_PAIRS.flat().sort((a, b) => b.length - a.length).join("|")})(?![가-힣])`,
  "gu",
);
const josaAlt = (j: string): string => (JOSA_PAIRS.find((p) => (p as readonly string[]).includes(j)) ?? [j]).join("|");

export const LANGS_OTHER_THAN_RU = PHRASE_LANGS.filter((l) => l !== "ru");
