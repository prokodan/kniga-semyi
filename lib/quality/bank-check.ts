// #465 (контур качества B): проверка текста банка ДО показа носителю. Первый носитель RU → KZ: 2 из 5 текстов были
// бракованные — противоречивые даты и служебная фраза «меня в данных не записали». Брак — в архив, носителю не идёт.
// Проверки без ИИ: длина 100–250 слов, служебные слова (данные, персона, JSON…), даты и возраст не противоречат,
// «звучит как живая речь пожилого человека» (канцелярит, длина фраз). Оценщик ИИ «живая речь» (#478, шаг
// quality_bank_check) — lib/quality/bank-judge.ts: после этих проверок, в quality-run перед прогоном и в «Сгенерировать N».
// Без server-only: тот же код у /admin/quality, scripts/quality-run.ts и тестов.

export type BankIssueCode = "length" | "service" | "dates" | "age" | "speech";

export interface BankIssue {
  code: BankIssueCode;
  /** По-русски для админки: что не так */
  ru: string;
}

export const BANK_WORDS_MIN = 100;
export const BANK_WORDS_MAX = 250;

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// `\b` в JS не видит кириллицу — границы слова через просмотр вокруг
const W = (src: string, flags = "iu") => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, flags);

// служебные слова генератора и модели — в речи рассказчика их не бывает
const SERVICE: readonly [RegExp, string][] = [
  [W("данн(?:ые|ых|ым|ыми)"), "«данные»"],
  [W("персон(?:а|ы|е|у|ой|аж\\p{L}*)"), "«персона / персонаж»"],
  [/json|[{}[\]<>]|(?<![\p{L}])(?:null|undefined)(?![\p{L}])/iu, "служебные знаки / JSON"],
  [W("промпт\\p{L}*|нейросет\\p{L}*|языков\\p{L}* модел\\p{L}*|ассистент\\p{L}*|ИИ", "u"), "про ИИ / модель"],
  [W("не указан[оаы]?|в данных не записал[иа]?|прочерк|неизвестн\\p{L}* (?:дата|год|имя)"), "«не указано»"],
  [W("тег(?:и|ов|ам|ами)?|нюанс(?:ы|ов|ами)?|пример текста|вымышленн\\p{L}*"), "слова из задания генератору"],
];

// канцелярит — так пожилой человек о своей жизни не рассказывает
const BUREAU = W(
  "осуществля\\p{L}*|являл(?:ся|ась|ись)|в рамках|данн(?:ый|ая|ое|ого)|вышеуказанн\\p{L}*|в целях|в связи с|производил\\p{L}*|функционирова\\p{L}*|в количестве|согласно",
);
const ME = W("я|мне|меня");

const NUM_WORDS: Record<string, number> = {
  один: 1, два: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10,
  одиннадцать: 11, двенадцать: 12, тринадцать: 13, четырнадцать: 14, пятнадцать: 15, шестнадцать: 16,
  семнадцать: 17, восемнадцать: 18, девятнадцать: 19, двадцать: 20,
};
const ageOf = (raw: string): number | null => {
  const n = Number(raw);
  if (Number.isFinite(n) && n > 0) return n;
  return NUM_WORDS[raw.toLowerCase()] ?? null;
};

/** Годы, упомянутые цифрами (1880–2030): «в 1949 году», «1949-м». */
export function yearsIn(text: string): number[] {
  return [...text.matchAll(/(?<!\d)(1[89]\d\d|20[0-3]\d)(?!\d)/g)].map((m) => Number(m[1]));
}

/**
 * Противоречия дат и возраста в одном тексте:
 *   «родился в 1949» + «родился в 1951»; «в 1960 мне было 5 лет» → 1955 при рождении 1949 (расхождение > 2 лет);
 *   год рождения личности (если известен) — с теми же правилами; событие рассказчика раньше его рождения.
 */
export function dateIssues(text: string, birthYear?: number | null): BankIssue[] {
  const out: BankIssue[] = [];
  const births = [...text.matchAll(/родил(?:ся|ась|ись)[^.!?\d]{0,40}?(1[89]\d\d|20[0-2]\d)/giu)].map((m) => Number(m[1]));
  const implied: number[] = [];
  // «в 1960 году мне было пять лет», «мне было 5 лет, это 1960»
  for (const m of text.matchAll(/(1[89]\d\d|20[0-2]\d)[^.!?]{0,60}?мне (?:было|исполнилось)\s+(\d{1,2}|[а-яё]+)\s+(?:год|лет)/giu)) {
    const a = ageOf(m[2]!);
    if (a) implied.push(Number(m[1]) - a);
  }
  for (const m of text.matchAll(/мне (?:было|исполнилось)\s+(\d{1,2}|[а-яё]+)\s+(?:год|лет)[^.!?]{0,60}?(1[89]\d\d|20[0-2]\d)/giu)) {
    const a = ageOf(m[1]!);
    if (a) implied.push(Number(m[2]) - a);
  }
  const all = [...(birthYear ? [birthYear] : []), ...births];
  const distinctBirths = [...new Set(births)];
  if (distinctBirths.length > 1) out.push({ code: "dates", ru: `разные годы рождения в одном тексте: ${distinctBirths.join(" и ")}` });
  const base = all[0];
  if (base) {
    const bad = implied.filter((y) => Math.abs(y - base) > 2);
    if (bad.length) out.push({ code: "age", ru: `возраст не сходится с годом рождения ${base}: выходит ${[...new Set(bad)].join(", ")}` });
    const early = yearsIn(text).filter((y) => y < base - 1 && ME.test(text) && !births.includes(y));
    // событие рассказчика задолго до рождения — подозрительно только если рядом «я / мне» (о предках — норма)
    // «я … в 1940» в одной части фразы (до запятой); «Ата погиб в 1943, я его не видела» — о предке, не о себе
    const own = early.filter((y) => new RegExp(`(?<![\\p{L}])(?:я|мне|меня)(?![\\p{L}])[^.!?,;]{0,40}${y}`, "iu").test(text));
    if (own.length) out.push({ code: "dates", ru: `рассказчик в ${[...new Set(own)].join(", ")} — раньше своего рождения (${base})` });
  } else if (implied.length > 1) {
    const spread = Math.max(...implied) - Math.min(...implied);
    if (spread > 2) out.push({ code: "age", ru: `возраст и годы противоречат друг другу: год рождения выходит ${[...new Set(implied)].join(" и ")}` });
  }
  const future = yearsIn(text).filter((y) => y > new Date().getFullYear());
  if (future.length) out.push({ code: "dates", ru: `год в будущем: ${future.join(", ")}` });
  return out;
}

/** «Живая речь пожилого человека» без ИИ: не канцелярит и не длинные книжные фразы. */
export function speechIssues(text: string): BankIssue[] {
  const out: BankIssue[] = [];
  const bureau = text.match(BUREAU);
  if (bureau) out.push({ code: "speech", ru: `канцелярит («${bureau[0]}») — так о своей жизни не рассказывают` });
  const sentences = text.split(/[.!?…]+/).map((s) => words(s)).filter((n) => n > 0);
  const avg = sentences.length ? sentences.reduce((a, b) => a + b, 0) / sentences.length : 0;
  if (avg > 26) out.push({ code: "speech", ru: `фразы длинные и книжные (в среднем ${Math.round(avg)} слов)` });
  return out;
}

/** Все проверки текста банка. Пусто — годен к показу носителю. */
export function checkBankText(text: string, opts: { birthYear?: number | null } = {}): BankIssue[] {
  const out: BankIssue[] = [];
  const n = words(text);
  if (n < BANK_WORDS_MIN || n > BANK_WORDS_MAX) out.push({ code: "length", ru: `${n} слов — нужно ${BANK_WORDS_MIN}–${BANK_WORDS_MAX}` });
  for (const [re, label] of SERVICE) {
    const m = text.match(re);
    if (m) out.push({ code: "service", ru: `служебное: ${label} («${m[0]}»)` });
  }
  out.push(...dateIssues(text, opts.birthYear), ...speechIssues(text));
  return out;
}

/** Год рождения из биографии личности банка: «Родилась: 1949», «1949 г.р.», «родился в 1938 году». */
export function birthYearOf(bio: string | null | undefined): number | null {
  if (!bio) return null;
  const m =
    bio.match(/Родил(?:ся|ась):\s*(1[89]\d\d)/u) ??
    bio.match(/(1[89]\d\d)\s*г\.\s*р\./u) ??
    bio.match(/родил(?:ся|ась)[^.\d]{0,30}(1[89]\d\d)/iu);
  return m ? Number(m[1]) : null;
}

export const bankIssuesLine = (xs: readonly BankIssue[]) => xs.map((x) => x.ru).join("; ");
