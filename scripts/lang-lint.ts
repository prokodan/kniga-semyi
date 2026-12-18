// Л3c: языковые проверки kk / ko / en / uk / tr без ИИ — один сквозной линтер для всех слоёв текста.
//   npx tsx scripts/lang-lint.ts            — отчёт «язык × слой» и находки (выход 1, если есть ошибки)
//   npx tsx scripts/lang-lint.ts --items kk — все строки языка «слой · адрес · ru · текст» (для вычитки глазами)
// Тест scripts/lang-lint.test.ts держит ноль ошибок в CI. Правила (решение Данила 17.12):
//   • регистр: kk — только «сіз» (без «сен» и форм на -сың / -сің); ko — 해요체 к рассказчику (не 합쇼체, не 한다체, не 반말);
//     uk — «ви» (без «ти / твій»); en — без канцелярита; tr — «Siz» (без «sen / senin / sana», ТР1);
//   • письмо: в ko / en / tr нет кириллицы; регистр tr — с локалью tr (İ i / I ı, lib/i18n/case.ts); в uk нет русских ы э ъ ё и «и» как союза; в kk / uk нет русских служебных слов
//     и непереведённых русских строк (кроме заимствований глоссария: колхоз, бригадир, фронт…);
//   • плейсхолдеры `{name}` совпадают с ru; фраза для озвучки не длиннее самой длинной русской фразы своего слоя;
//   • вопросы банка и пулы откликов — без двойников; нормы глоссария (kk «рақмет», «әрі қарай»; uk апостроф ’ …).
// Слой «книга»: обращение к внукам — 해라체 — это текст главы, его держат prompts/assemble.ko.md и eval (kr-check).
import { CULTURE_PACKS, applyPacks } from "@/content/packs";
import { GENERAL_QUESTIONS, GENERAL_QUESTIONS_V2 } from "@/content/packs/general/questions";
import { KZ_GLOSSARY } from "@/content/packs/kz/glossary";
import { BLOCKS } from "@/content/questions/blocks";
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { ANY_PDF_TEXT } from "@/lib/book/pdf/any";
import { OTHER_TITLE, STORY_TITLE, chapterLabel } from "@/lib/book/display";
import { BEHEST_TITLES } from "@/lib/book/level/behest";
import { RECIPE_LABELS, RECIPE_TITLE, RECIPES_TITLE } from "@/lib/book/level/recipe";
import { en } from "@/lib/i18n/dict/en";
import { PHRASES_EN } from "@/lib/i18n/dict/en/phrases";
import { kk } from "@/lib/i18n/dict/kk";
import { PHRASES_KK } from "@/lib/i18n/dict/kk/phrases";
import { ko } from "@/lib/i18n/dict/ko";
import { PHRASES_KO } from "@/lib/i18n/dict/ko/phrases";
import { ru } from "@/lib/i18n/dict/ru";
import { tr } from "@/lib/i18n/dict/tr";
import { PHRASES_TR } from "@/lib/i18n/dict/tr/phrases";
import { lowerIn } from "@/lib/i18n/case";
import { uk } from "@/lib/i18n/dict/uk";
import { PHRASES_UK } from "@/lib/i18n/dict/uk/phrases";
import { BLOCK_NAMES, CATALOG } from "@/lib/interview/phrases/catalog";
import { N2_STRINGS } from "@/app/review/_lib/n2/strings";
import { checkDictionary } from "@/app/review/_lib/checks-strings";
import { dictionary } from "@/app/review/_lib/strings";
import { V2_STRINGS } from "@/app/review/_lib/v2/strings";

export const LINT_LANGS = ["kk", "ko", "en", "uk", "tr"] as const;
export type LintLang = (typeof LINT_LANGS)[number];
/** Слои вычитки (таблица PR «язык × слой»). */
export const LINT_LAYERS = ["bank", "phrases", "ui", "book", "review"] as const;
export type LintLayer = (typeof LINT_LAYERS)[number];
/**
 * ТР1: слои, где языка ещё нет — банк вопросов и фразы движка tr придут с ТР2 (рассказ по-турецки), страница носителя — с ТР4.
 * Тест требует, чтобы эти слои были пусты: заполнили слой — уберите его отсюда, и он сразу попадёт под «каждый язык в каждом слое».
 */
export const LINT_PENDING: Readonly<Partial<Record<LintLang, readonly LintLayer[]>>> = { tr: ["bank", "phrases", "review"] };
export const LAYER_TITLES: Record<LintLayer, string> = {
  bank: "Банк вопросов и пакеты",
  phrases: "Фразы движка",
  ui: "Словарь интерфейса",
  book: "Главы и подписи книги",
  review: "Страница носителя",
};

export interface LintItem {
  lang: LintLang;
  layer: LintLayer;
  /** Адрес строки: файл-источник и ключ */
  ref: string;
  text: string;
  /** Русский исходник (если есть) — для плейсхолдеров и «не переведено» */
  ru?: string;
  /** Звучит голосом — проверяем длину */
  speech?: "question" | "phrase";
  /** Пул, внутри которого тексты должны быть разными (вопросы набора пакетов, отклики, ожидания) */
  pool?: string;
}

export interface Finding {
  rule: string;
  lang: LintLang;
  layer: LintLayer;
  ref: string;
  text: string;
  message: string;
}

// ---------------- сбор строк ----------------

const isLintLang = (v: string): v is LintLang => (LINT_LANGS as readonly string[]).includes(v);

/** Вложенный объект строк → плоские пары «путь → текст». */
function flatten(value: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => flatten(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) flatten(v, path ? `${path}.${k}` : k, out);
  return out;
}

/** ТР1: строка языка из записи «язык → текст», где языка может ещё не быть (tr в банке и фразах до ТР2). */
const textIn = (t: object, l: LintLang): string | undefined => (t as Partial<Record<LintLang, string>>)[l];

export function collectItems(): LintItem[] {
  const items: LintItem[] = [];
  const push = (it: Omit<LintItem, "text"> & { text: string | undefined }) => {
    // ТР1: слой языка, которого ещё нет в источнике (tr в банке / фразах до ТР2), — просто без строк
    if (it.text?.trim()) items.push(it as LintItem);
  };

  // банк: костяк (v1 + v2), слои-патчи, рецепт
  const general = new Map([...GENERAL_QUESTIONS, ...GENERAL_QUESTIONS_V2].map((q) => [q.id, q]));
  for (const q of general.values()) for (const l of LINT_LANGS) if (textIn(q.text, l)) push({ lang: l, layer: "bank", ref: `general:${q.id}`, text: textIn(q.text, l), ru: q.text.ru, speech: "question" });
  for (const pack of Object.values(CULTURE_PACKS)) {
    for (const op of pack.ops) {
      const q = op.op === "add" ? op.question : op.op === "reword" ? { id: op.id, text: op.text } : null;
      if (!q) continue;
      for (const l of LINT_LANGS) if (textIn(q.text, l)) push({ lang: l, layer: "bank", ref: `${pack.id}:${q.id}`, text: textIn(q.text, l), ru: q.text.ru, speech: "question" });
    }
  }
  // двойники: внутри каждого набора пакетов (костяк v2 + слой) тексты вопросов языка должны различаться
  for (const pack of ["", ...Object.keys(CULTURE_PACKS).filter((p) => p !== "general")]) {
    const layers = pack ? [CULTURE_PACKS[pack]!] : [];
    for (const q of applyPacks(GENERAL_QUESTIONS_V2, layers))
      for (const l of LINT_LANGS) if (textIn(q.text, l)) push({ lang: l, layer: "bank", ref: `bank(${pack || "general"}):${q.id}`, text: textIn(q.text, l), pool: `bank:${pack || "general"}` });
  }
  const recipe: [string, { ru: string; kk: string; ko: string }][] = [
    ...Object.values(RECIPE_QUESTIONS).map((q) => [`recipe:${q.item}`, q.text] as [string, { ru: string; kk: string; ko: string }]),
    ...Object.entries(RECIPE_CLARIFY).map(([k, v]) => [`recipe:clarify:${k}`, v] as [string, { ru: string; kk: string; ko: string }]),
    ...Object.entries(RECIPE_PHRASES).map(([k, v]) => [`recipe:phrase:${k}`, v] as [string, { ru: string; kk: string; ko: string }]),
  ];
  for (const [ref, line] of recipe) for (const l of ["kk", "ko"] as const) push({ lang: l, layer: "bank", ref, text: line[l], ru: line.ru, speech: "question" });

  // фразы движка
  for (const p of CATALOG) {
    const pool = /^(filler|wait|ack|neutral):/.exec(p.id)?.[1];
    for (const l of LINT_LANGS)
      push({ lang: l, layer: "phrases", ref: `catalog:${p.id}`, text: textIn(p.text, l), ru: p.text.ru, ...(p.kind === "screen" ? {} : { speech: p.kind === "question" ? ("question" as const) : ("phrase" as const) }), ...(pool ? { pool: `catalog:${pool}` } : {}) });
  }

  // интерфейс: словари и фразы из данных
  const dicts: Record<LintLang, Partial<Record<string, string>>> = { kk, ko, en, uk, tr };
  const ruDict: Record<string, string> = ru;
  for (const l of LINT_LANGS) for (const [key, text] of Object.entries(dicts[l])) if (text) push({ lang: l, layer: "ui", ref: `dict:${key}`, text, ru: ruDict[key] });
  const phrases: Record<LintLang, Readonly<Record<string, string>>> = { kk: PHRASES_KK, ko: PHRASES_KO, en: PHRASES_EN, uk: PHRASES_UK, tr: PHRASES_TR };
  for (const l of LINT_LANGS) for (const [src, text] of Object.entries(phrases[l])) push({ lang: l, layer: "ui", ref: `dict/phrases:${src.slice(0, 40)}`, text, ru: src });

  // книга: названия глав, подписи PDF, вставки
  for (const b of BLOCKS) for (const l of LINT_LANGS) push({ lang: l, layer: "book", ref: `blocks:${b.id}`, text: textIn(b, l), ru: b.ru });
  for (const [b, t] of Object.entries(BLOCK_NAMES)) for (const l of LINT_LANGS) push({ lang: l, layer: "book", ref: `catalog:block:${b}`, text: textIn(t, l), ru: t.ru });
  const book: [string, Readonly<Record<string, unknown>>][] = [
    ["display:other", OTHER_TITLE],
    ["display:story", STORY_TITLE],
    ["pdf:any", ANY_PDF_TEXT],
    ["recipe:title", RECIPE_TITLE],
    ["recipe:titles", RECIPES_TITLE],
    ["recipe:labels", RECIPE_LABELS],
    ["behest:title", BEHEST_TITLES],
  ];
  for (const [ref, byLang] of book) {
    const src = new Map(flatten(byLang.ru, ""));
    for (const l of LINT_LANGS) for (const [path, text] of flatten(byLang[l], "")) push({ lang: l, layer: "book", ref: path ? `${ref}.${path}` : ref, text, ru: src.get(path) });
  }
  for (const l of LINT_LANGS) push({ lang: l, layer: "book", ref: "display:chapterLabel", text: chapterLabel(3, l), ru: chapterLabel(3, "ru") });

  // страница носителя: v2, Н2 и прежние экраны (ko, kk)
  for (const [name, set] of [["review/v2", V2_STRINGS], ["review/n2", N2_STRINGS]] as const) {
    const src = new Map(flatten(set.ru, ""));
    for (const l of LINT_LANGS) for (const [path, text] of flatten((set as Partial<Record<LintLang, unknown>>)[l], "")) push({ lang: l, layer: "review", ref: `${name}:${path}`, text, ru: src.get(path) });
  }
  for (const l of ["ko", "kk"] as const) {
    for (const [path, text] of flatten(dictionary(l), "")) if (path.endsWith(".native")) push({ lang: l, layer: "review", ref: `review/v1:${path.replace(/\.native$/, "")}`, text, ru: flatten(dictionary(l), "").find(([p]) => p === path.replace(/\.native$/, ".ru"))?.[1] });
    const checks = flatten(checkDictionary(l, l), "");
    const ruOf = new Map(checks.filter(([p]) => p.endsWith(".ru")).map(([p, t]) => [p.replace(/\.ru$/, ""), t]));
    for (const [path, text] of checks) if (path.endsWith(".native")) push({ lang: l, layer: "review", ref: `review/checks:${path.replace(/\.native$/, "")}`, text, ru: ruOf.get(path.replace(/\.native$/, "")) });
  }
  return items.filter((it) => isLintLang(it.lang));
}

// ---------------- правила ----------------

const placeholders = (s: string): string[] => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!))].sort();
/** Текст без подстановок, ссылок и почты — то, что проверяем на буквы. */
const bare = (s: string): string => s.replace(/\{\w+\}/g, " ").replace(/https?:\/\/\S+|\S+@\S+/g, " ");
/** ТР1: строчные — по правилам языка строки (tr: «ISPARTA» → «ısparta», а не «isparta»). */
const lower = (s: string, lang?: LintLang) => lowerIn(s, lang).replace(/[ʼ`']/g, "’");
const wordsOf = (s: string, lang?: LintLang): string[] => lower(bare(s), lang).match(/[\p{L}\p{N}]+(?:[’-][\p{L}\p{N}]+)*/gu) ?? [];
/** Длина фразы «в словах»: для корейского — 어절 (куски между пробелами), как у остальных языков. */
export const wordCount = (s: string): number => wordsOf(s).length;
const norm = (s: string, lang?: LintLang): string => wordsOf(s, lang).join(" ");

/** Заимствования и реалии, которые в kk / uk пишутся как по-русски (глоссарий kz, раздел «советское») + имена собственные. */
export const LOANWORDS: ReadonlySet<string> = new Set([
  ...KZ_GLOSSARY.filter((t) => t.section === "soviet").flatMap((t) => [t.kk.toLowerCase(), ...t.ru]),
  "колхоз", "совхоз", "бригадир", "фронт", "трудодень", "трудодні", "pdf", "qr", "google", "telegram", "whatsapp", "email", "стандарт",
]);

/** Русские служебные слова, которых нет в казахском (без «он», «от», «не», «да», «бар», «той», «ал» — это и казахские слова). */
const RU_IN_KK = new Set(
  ("что это этот эта эти как или если когда где для чтобы уже ещё еще очень можно нужно вы вас вам вами мы они она его её был была было были " +
    "есть нет по на из с к у о в и но спасибо пожалуйста здравствуйте хорошо сейчас потом тоже только будет все всё вопрос вопросы ответ " +
    "рассказ семья семьи дальше здесь который свой без ваш ваша ваши меня мне себя книга книги глава главы").split(" "),
);
/** Русские слова, которых нет в украинском (общие «в», «на», «по», «до», «про», «для», «уже», «так», «все», «книга» не берём). */
const RU_IN_UK = new Set(
  ("что это этот эта эти как или если когда где чтобы ещё еще очень можно нужно вы мы они она он его её был была было были есть нет " +
    "из и но спасибо пожалуйста здравствуйте хорошо сейчас потом тоже только будет всё вопрос вопросы ответ рассказ семья семьи дальше " +
    "здесь который свой меня мне себя глава главы год года лет время").split(" "),
);

const KK_INFORMAL = /(?<![\p{L}])(?:сен|сенің|саған|сені|сенде|сенен|сенімен|сендер\p{L}*|өзің|өзіңнің|өзіңе)(?![\p{L}])|[\p{L}]{2,}(?:сың|сің)(?![\p{L}])/iu;
const UK_INFORMAL = /(?<![\p{L}’])(?:ти|тебе|тобі|тобою|твій|твоя|твоє|твої|твого|твоєї|твоїх|твоєму|твоїм|твоїми|твою)(?![\p{L}’])/iu;
/**
 * ТР1: tr — к рассказчику и семье только «Siz»: местоимения «sen» во всех падежах и «-sana / -sene» («baksana»).
 * Глагольные формы 2 л. ед. ч. без местоимения (-sın / -sin) не ловим: те же окончания у «olsun», «gelsin» (3 л.).
 */
const TR_INFORMAL = /(?<![\p{L}’'])(?:sen|seni|sana|senin|sende|senden|seninle|senle|kendin|kendine|kendini|kendinin)(?![\p{L}’'])|[\p{L}]{2,}(?:sana|sene)(?![\p{L}])/iu;

/** Канцелярит и «юридический» английский — в тёплом интерфейсе для семьи им не место. */
const EN_OFFICIALESE =
  /\b(?:kindly|utili[sz]e|pursuant|herein|hereby|aforementioned|aforesaid|please be advised|prior to|commence|in accordance with|do not hesitate|in the event that|with regard to|in order to|at this time|subsequently|notwithstanding|the undersigned|thereof|shall be)\b/i;

/**
 * Где кириллица в корейской или английской строке — по делу: слова семьи в своей графике («әже, апа» — так и останутся
 * в книге), слово корё мар рядом с переводом и русская цитата в примере для проверяющего перевод ru → ko.
 */
const CYRILLIC_OK: ReadonlySet<string> = new Set(["dict:v3home.langs.1.text", "dict:v3home.langs.2.text", "review/checks:example.why"]);

/** Корейские формулы вежливости, которые остаются в 합쇼체 и в разговоре на 해요체 («감사합니다»). */
const KO_SET_PHRASE = /(?:감사합니다|고맙습니다|죄송합니다|반갑습니다|환영합니다|축하합니다|부탁드립니다|감사드립니다)[.!?…~]*$/u;
const KO_TRAIL = /[.!?…~”"'’)\]』」\s]+$/u;

/** Предложения текста (по . ! ? …), вместе с конечным знаком. */
const sentences = (s: string): string[] => s.split(/(?<=[.!?…])\s+/u).map((x) => x.trim()).filter(Boolean);

function koRegister(text: string): string | null {
  for (const raw of sentences(text.replace(/\{\w+\}/g, "가"))) {
    if (!/[.!?]["”’)]*$/u.test(raw)) continue; // подписи и заголовки без точки — не предложения
    const s = raw.replace(KO_TRAIL, "");
    if (!/[가-힣]$/u.test(s) || KO_SET_PHRASE.test(raw)) continue;
    if (/(?:니다|니까|시오)$/u.test(s)) return `합쇼체 вместо 해요체: «${raw}»`;
    if (/(?:요|죠)$/u.test(s)) continue;
    if (/다$/u.test(s)) return `한다체 вместо 해요체: «${raw}»`;
    if (/\?["”’)]*$/u.test(raw)) return `вопрос не в 해요체: «${raw}»`;
  }
  return null;
}

/** «Сіз» с заглавной в середине фразы: в вычитанном носителем банке внутри фразы — строчная («сізге», «сізді»). */
function kkCapitalSiz(text: string): boolean {
  for (const m of text.matchAll(/Сіз\p{L}*/gu)) {
    const before = text.slice(0, m.index).replace(/[\s«“"(]+$/u, "");
    if (before && !/[.!?…:—]$/u.test(before)) return true;
  }
  return false;
}

/** Нормы одного стиля (глоссарий и вычитанный носителем банк): [язык, что искать, что писать]. */
const NORMS: [LintLang, RegExp, string][] = [
  ["kk", /рахмет/iu, "«рақмет» (орфографический словарь; так в банке и каталоге)"],
  ["kk", /(?<![\p{L}])ары қарай/iu, "«әрі қарай» (как в вычитанном банке)"],
  ["kk", /(?<![\p{L}])туыл(?:ды|ған|дыңыз)/iu, "«туды / туған / тудыңыз» (как в вычитанном банке)"],
  ["uk", /[\p{L}]['ʼ`][\p{L}]/u, "апостроф ’ (как в банке вопросов)"],
  ["uk", /(?<![\p{L}])книжк/iu, "«книга» (продукт — «Книга родини»)"],
  ["ko", /곧이요/u, "«잠시만요» / «금방이요»"],
  ["ko", /고마워요/u, "«고맙습니다» / «감사합니다» / «감사해요» — к старшему"],
  ["en", /[A-Za-z]’[A-Za-z]/u, "апостроф ' (как в словаре интерфейса; кавычки — “ ”)"],
  // ТР1: tr — апостроф перед аффиксом имени ASCII «'» (Ahmet'in, Kızılorda'da), как в en; бренд — «Aile Kitabı» с «ı»
  ["tr", /[\p{L}]’[\p{L}]/u, "апостроф ' перед аффиксом (Ahmet'in, Ayşe'ye)"],
  ["tr", /(?<![\p{L}])[Kk]itabi(?![\p{L}])/u, "«Kitabı» (с ı без точки: «Aile Kitabı»)"],
];

export function lintItem(it: LintItem): Finding[] {
  const out: Finding[] = [];
  const add = (rule: string, message: string) => out.push({ rule, lang: it.lang, layer: it.layer, ref: it.ref, text: it.text, message });
  const text = bare(it.text);
  const ws = wordsOf(it.text, it.lang);

  if (it.ru !== undefined && placeholders(it.ru).join() !== placeholders(it.text).join())
    add("placeholders", `подстановки {${placeholders(it.text).join(", ")}} ≠ ru {${placeholders(it.ru).join(", ")}}`);

  if (it.lang === "kk") {
    const m = KK_INFORMAL.exec(text);
    if (m) add("register", `«сен»-форма: «${m[0]}» — только «сіз»`);
    if (kkCapitalSiz(text)) add("norm", "«Сіз» с заглавной внутри фразы — строчная, как в вычитанном банке");
    const hit = ws.find((w) => RU_IN_KK.has(w));
    if (hit) add("russian", `русское слово «${hit}»`);
  }
  if (it.lang === "uk") {
    const m = UK_INFORMAL.exec(text);
    if (m) add("register", `«ти»-форма: «${m[0]}» — только «ви»`);
    const letter = /[ыэъё]/iu.exec(text);
    if (letter) add("letters", `русская буква «${letter[0]}» (в украинском — и, е, ’, йо / ьо)`);
    const hit = ws.find((w) => RU_IN_UK.has(w));
    if (hit) add("russian", `русское слово «${hit}»`);
  }
  if (it.lang === "ko" && it.layer !== "book") {
    const bad = koRegister(it.text);
    if (bad) add("register", bad);
  }
  if (it.lang === "en") {
    const m = EN_OFFICIALESE.exec(text);
    if (m) add("register", `канцелярит: «${m[0]}»`);
  }
  if (it.lang === "tr") {
    const m = TR_INFORMAL.exec(lowerIn(text, "tr"));
    if (m) add("register", `«sen»-форма: «${m[0]}» — только «Siz»`);
  }
  if (it.lang === "ko" || it.lang === "en" || it.lang === "tr") {
    const m = /[\u0400-\u04FF]+/u.exec(text);
    if (m && !CYRILLIC_OK.has(it.ref)) add("cyrillic", `кириллица: «${m[0]}»`);
  }
  // у украинского совпадение с русской строкой бывает законным («Ваш тариф») — там русское ловят буквы и служебные слова
  if (it.lang === "kk" && it.ru && norm(it.ru) === norm(it.text) && ws.filter((w) => /\p{L}/u.test(w)).length >= 2 && !ws.every((w) => LOANWORDS.has(w) || !/[а-яё]/u.test(w)))
    add("untranslated", "строка совпадает с русской — не переведена");
  for (const [lang, re, want] of NORMS) if (lang === it.lang && re.test(text)) add("norm", `норма: ${want}`);
  return out;
}

/** Проверки, которым нужен весь набор: длина фраз для озвучки (N — как у ru) и двойники в пулах. */
export function lintAll(items: readonly LintItem[]): Finding[] {
  const out: Finding[] = items.flatMap(lintItem);
  const limit: Record<string, number> = {};
  for (const it of items) if (it.speech && it.ru) limit[it.speech] = Math.max(limit[it.speech] ?? 0, wordCount(it.ru));
  for (const it of items) {
    if (!it.speech) continue;
    const n = wordCount(it.text);
    if (n > limit[it.speech]!) out.push({ rule: "length", lang: it.lang, layer: it.layer, ref: it.ref, text: it.text, message: `${n} слов — длиннее самой длинной русской фразы (${limit[it.speech]})` });
  }
  const seen = new Map<string, LintItem>();
  for (const it of items) {
    if (!it.pool) continue;
    const key = `${it.lang}|${it.pool}|${norm(it.text, it.lang)}`;
    const first = seen.get(key);
    if (first) out.push({ rule: "duplicate", lang: it.lang, layer: it.layer, ref: it.ref, text: it.text, message: `двойник ${first.ref}` });
    else seen.set(key, it);
  }
  return out;
}

/** Таблица «язык × слой»: сколько строк проверено и сколько находок. */
export function summary(items: readonly LintItem[], findings: readonly Finding[]): string {
  const cell = (lang: LintLang, layer: LintLayer) => {
    const n = items.filter((it) => it.lang === lang && it.layer === layer && !it.ref.startsWith("bank(")).length;
    const bad = findings.filter((f) => f.lang === lang && f.layer === layer).length;
    return n ? `${n}${bad ? ` · ⚠ ${bad}` : ""}` : "—";
  };
  const head = `| Слой | ${LINT_LANGS.join(" | ")} |\n| --- | ${LINT_LANGS.map(() => "---").join(" | ")} |`;
  return [head, ...LINT_LAYERS.map((layer) => `| ${LAYER_TITLES[layer]} | ${LINT_LANGS.map((l) => cell(l, layer)).join(" | ")} |`)].join("\n");
}

if (process.argv[1] && /lang-lint\.ts$/.test(process.argv[1])) {
  const items = collectItems();
  const at = process.argv.indexOf("--items");
  if (at > 0) {
    const lang = process.argv[at + 1];
    const layer = process.argv[at + 2];
    for (const it of items) if (it.lang === lang && (!layer || it.layer === layer) && !it.ref.startsWith("bank(")) console.log(`${it.layer}\t${it.ref}\t${it.ru ?? ""}\t${it.text}`);
  } else {
    const findings = lintAll(items);
    console.log(summary(items, findings));
    for (const f of findings) console.log(`\n[${f.rule}] ${f.lang} · ${f.layer} · ${f.ref}\n  ${f.text}\n  → ${f.message}`);
    console.log(`\nСтрок: ${items.length}, находок: ${findings.length}`);
    process.exitCode = findings.length ? 1 : 0;
  }
}
