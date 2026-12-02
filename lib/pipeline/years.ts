// #496 (решение Данила 01.12, флаг book_assembler): годы в речи рассказчика — без ИИ.
//   • сказанное сокращение («в сорок третьем», «в пятьдесят третьем году») остаётся как сказано: если модель записала его
//     цифрами («в 1943-м»), возвращаем слова рассказчика (yearsAsSaid);
//   • полный год словами («тысяча девятьсот пятьдесят второй») — цифрами («1952-й», «в 1952 году») (fullYearsToDigits);
//   • год истории для хронологии главы и сверки фактов понимает оба написания (yearsRu, spokenYears).
// Чистые функции: их зовут edit v2 (lib/pipeline/edit-v2.ts), сборщик (lib/book/assemble), ko-guard и eval.

const UNIT_STEMS: [string, number][] = [
  ["перв", 1],
  ["втор", 2],
  ["трет", 3],
  ["четв[её]рт", 4],
  ["пят", 5],
  ["шест", 6],
  ["седьм", 7],
  ["восьм", 8],
  ["девят", 9],
];
const TENS_ORD_STEMS: [string, number][] = [
  ["десят", 10],
  ["двадцат", 20],
  ["тридцат", 30],
  ["сороков", 40],
  ["пятидесят", 50],
  ["шестидесят", 60],
  ["семидесят", 70],
  ["восьмидесят", 80],
  ["девяност", 90],
];
const TEEN_ORD_STEMS: [string, number][] = [
  ["одиннадцат", 11],
  ["двенадцат", 12],
  ["тринадцат", 13],
  ["четырнадцат", 14],
  ["пятнадцат", 15],
  ["шестнадцат", 16],
  ["семнадцат", 17],
  ["восемнадцат", 18],
  ["девятнадцат", 19],
];
const TENS_CARD: [string, number][] = [
  ["двадцать", 20],
  ["тридцать", 30],
  ["сорок", 40],
  ["пятьдесят", 50],
  ["шестьдесят", 60],
  ["семьдесят", 70],
  ["восемьдесят", 80],
  ["девяносто", 90],
];

/** Окончания порядкового числительного в единственном числе мужского рода («год»): им., род., дат., предл., твор. */
const END = "(ый|ой|ий|ого|ьего|ому|ьему|ом|ьем|ым|ьим)";
const alt = (xs: [string, number][]) => xs.map(([s]) => s).join("|");
const B = "(?<![\\p{L}\\d])";
const E = "(?![\\p{L}\\d])";
const YEAR_WORD = "(?:\\s+(году|года|годом|годе|год)(?![\\p{L}]))?";

/** Две последние цифры года: «сорок третьем» | «сороковом» | «девятнадцатом» | «пятом» (последнее — только в полном годе). */
const LAST2 = `(?:(${alt(TENS_CARD)})\\s+(${alt(UNIT_STEMS)})${END}|(${alt(TENS_ORD_STEMS)})${END}|(${alt(TEEN_ORD_STEMS)})${END}|(${alt(UNIT_STEMS)})${END})`;
/**
 * #528: «две тысячи» в речи склоняют («до двух тысяч восьмого», «к двум тысячам десятому») и говорят «тысячи девятьсот…» —
 * год тот же. Склоняется по правилам только последнее слово, но рассказчик (и модель за ним) говорит как говорит.
 */
const THOUSAND = "(тысяча|тысячи|тысячу)";
const TWO_THOUSAND = "(две|двух|двум|двумя)\\s+(?:тысячи|тысяч|тысячам|тысячами)";
const FULL_RE = new RegExp(`${B}(?:${THOUSAND}\\s+(девятьсот|восемьсот)\\s+${LAST2}|${TWO_THOUSAND}\\s+${LAST2}|(двухтысячн)${END})${E}${YEAR_WORD}`, "giu");
/** Не год: «двадцать пятого декабря», «в тридцать втором доме», «сорок первый раз», «двадцать первого века». */
const NOT_YEAR = "(?!\\s+(?:январ|феврал|март|апрел|мая|июн|июл|август|сентябр|октябр|ноябр|декабр|числа|класс|этаж|дом|раз|ряд|день|дня|номер|километр|век|съезд|школ|бригад|квартир))";
/** Сокращение: «сорок третьем», «сороковом» — без «тысяча девятьсот» перед ним. */
const SHORT_RE = new RegExp(`${B}(?:(${alt(TENS_CARD)})\\s+(${alt(UNIT_STEMS)})${END}|(${alt(TENS_ORD_STEMS.slice(1))})${END})${E}${NOT_YEAR}${YEAR_WORD}`, "giu");

export type YearCase = "nom" | "gen" | "dat" | "prep" | "ins";

function caseOf(ending: string): YearCase {
  const e = ending.toLowerCase();
  if (/^(ого|ьего)$/.test(e)) return "gen";
  if (/^(ому|ьему)$/.test(e)) return "dat";
  if (/^(ом|ьем)$/.test(e)) return "prep";
  if (/^(ым|ьим)$/.test(e)) return "ins";
  return "nom";
}

const numOf = (table: [string, number][], word: string | undefined): number | null => {
  if (!word) return null;
  const w = word.toLowerCase();
  const hit = table.find(([stem]) => new RegExp(`^(?:${stem})`, "u").test(w));
  return hit ? hit[1] : null;
};

/** Разбор групп LAST2 (9 групп: десятки, единицы, окончание | десятки порядк., окончание | 11–19, окончание | единицы, окончание). */
function last2(g: (string | undefined)[]): { value: number; ending: string } | null {
  const [tc, u, e1, to, e2, teen, e3, unit, e4] = g;
  if (tc && u && e1) return { value: numOf(TENS_CARD, tc)! + numOf(UNIT_STEMS, u)!, ending: e1 };
  if (to && e2) return { value: numOf(TENS_ORD_STEMS, to)!, ending: e2 };
  if (teen && e3) return { value: numOf(TEEN_ORD_STEMS, teen)!, ending: e3 };
  if (unit && e4) return { value: numOf(UNIT_STEMS, unit)!, ending: e4 };
  return null;
}

export interface SpokenYear {
  /** Как сказано, без слова «год»: «сорок третьем» */
  phrase: string;
  /** Две последние цифры года (сокращение) или год целиком (полный год словами) */
  value: number;
  full: boolean;
  kase: YearCase;
  /** Слово «году / года / год» сразу после — как сказано; нет — пусто */
  yearWord: string;
  index: number;
  length: number;
}

/** Полные годы словами: «тысяча девятьсот пятьдесят втором году», «две тысячи пятом», «до двух тысяч восьмого», «двухтысячном». */
export function fullSpokenYears(text: string): SpokenYear[] {
  const out: SpokenYear[] = [];
  for (const m of text.matchAll(FULL_RE)) {
    const g = m.slice(1);
    let value: number | null = null;
    let ending = "";
    if (g[0]) {
      const l = last2(g.slice(2, 11));
      if (l) {
        value = (/восемьсот/i.test(g[1] ?? "") ? 1800 : 1900) + l.value;
        ending = l.ending;
      }
    } else if (g[11]) {
      const l = last2(g.slice(12, 21));
      // «из двух тысяч первый вернулся» — количество, а не год: после «двух тысяч» год стоит в том же косвенном падеже
      if (l && !(g[11].toLowerCase() !== "две" && caseOf(l.ending) === "nom")) {
        value = 2000 + l.value;
        ending = l.ending;
      }
    } else if (g[21]) {
      value = 2000;
      ending = g[22] ?? "";
    }
    if (value === null) continue;
    const yearWord = g[23] ?? "";
    const phrase = yearWord ? m[0].slice(0, m[0].length - yearWord.length).trimEnd() : m[0];
    out.push({ phrase, value, full: true, kase: caseOf(ending), yearWord, index: m.index, length: m[0].length });
  }
  return out;
}

/** Сокращения: «в сорок третьем», «в пятьдесят третьем году», «в сороковом» — без тех, что внутри полного года словами. */
export function shortSpokenYears(text: string): SpokenYear[] {
  const full = fullSpokenYears(text);
  const out: SpokenYear[] = [];
  for (const m of text.matchAll(SHORT_RE)) {
    if (full.some((f) => m.index >= f.index && m.index < f.index + f.length)) continue;
    const [tc, u, e1, to, e2, yearWord] = m.slice(1);
    const value = tc && u ? numOf(TENS_CARD, tc)! + numOf(UNIT_STEMS, u)! : numOf(TENS_ORD_STEMS, to)!;
    const phrase = yearWord ? m[0].slice(0, m[0].length - yearWord.length).trimEnd() : m[0];
    out.push({ phrase, value, full: false, kase: caseOf((e1 ?? e2)!), yearWord: yearWord ?? "", index: m.index, length: m[0].length });
  }
  return out;
}

const DIGIT_YEAR = /(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g;
/** Десятилетие: «в тридцатые», «шестидесятых» → 1930, 1960 (не год, но место истории во времени). */
const DECADE_RE = new RegExp(`${B}(${alt(TENS_ORD_STEMS.slice(1))})(ые|ых|ым|ыми)${E}`, "giu");

/** Названные годы: цифрами и словами («в тридцать седьмом», «тысяча девятьсот пятьдесят втором») — без десятилетий. */
export function exactYearsRu(text: string): Set<number> {
  const years = new Set<number>();
  for (const m of text.matchAll(DIGIT_YEAR)) years.add(Number(m[1]));
  for (const y of fullSpokenYears(text)) years.add(y.value);
  for (const y of shortSpokenYears(text)) years.add(1900 + y.value);
  return years;
}

/**
 * Годы русского текста: цифрами и словами («в тридцать седьмом», «в сороковом году», «тысяча девятьсот пятьдесят втором»,
 * десятилетие «в тридцатые» → 1930). Сокращение без века — 19XX: рассказчики книги родились в XX веке.
 */
export function yearsRu(text: string): Set<number> {
  const years = exactYearsRu(text);
  for (const m of text.matchAll(DECADE_RE)) years.add(1900 + numOf(TENS_ORD_STEMS, m[1])!);
  return years;
}

const withCase = (like: string, s: string) => (like[0] && like[0] !== like[0].toLowerCase() ? s[0]!.toUpperCase() + s.slice(1) : s);
const SUFFIX: Record<YearCase, string> = { nom: "-й", gen: "-го", dat: "-му", prep: "-м", ins: "-м" };

/**
 * Полный год словами → цифрами: «в тысяча девятьсот пятьдесят втором году» → «в 1952 году», «тысяча девятьсот пятьдесят
 * второй» → «1952-й». Сокращения («в пятьдесят втором») не трогаем — они остаются как сказаны.
 */
export function fullYearsToDigits(text: string): { text: string; fixed: number } {
  const found = fullSpokenYears(text);
  if (!found.length) return { text, fixed: 0 };
  let out = "";
  let at = 0;
  for (const y of found) {
    out += text.slice(at, y.index);
    out += y.yearWord ? `${y.value} ${y.yearWord}` : `${y.value}${SUFFIX[y.kase]}`;
    at = y.index + y.length;
  }
  return { text: out + text.slice(at), fixed: found.length };
}

/** «1943-м», «1943 году», «1943» — год цифрами в тексте, с падежным хвостом и словом «год». */
const WRITTEN_RE = /(?<!\d)((?:19|20)(\d\d))(?:-(ом|м|го|й|му|ому|ым))?(?:(\s+)(году|года|годом|годе|год)(?![\p{L}]))?(?![\d])/gu;

function writtenCase(suffix: string | undefined, yearWord: string | undefined): YearCase | null {
  if (suffix) {
    if (suffix === "го") return "gen";
    if (suffix === "й") return "nom";
    if (suffix === "му" || suffix === "ому") return "dat";
    if (suffix === "ым") return "ins";
    return "prep";
  }
  if (yearWord === "году" || yearWord === "годе") return "prep";
  if (yearWord === "года") return "gen";
  if (yearWord === "год") return "nom";
  if (yearWord === "годом") return "ins";
  return null;
}

/**
 * Сокращение года, сказанное рассказчиком, остаётся как сказано: в `source` (слова рассказчика) — «в сорок третьем», в
 * `text` — «в 1943-м» или «в 1943 году» → возвращаем «в сорок третьем». Только когда это однозначно: в source нет этого
 * года цифрами, сокращение с теми же двумя цифрами сказано в том же падеже (или сказано одно, а падеж в тексте не виден).
 * Слово «году» остаётся, только если рассказчик его сказал.
 */
export function yearsAsSaid(text: string, source: string): { text: string; fixed: number } {
  const said = shortSpokenYears(source);
  if (!said.length) return { text, fixed: 0 };
  const sourceDigits = new Set([...source.matchAll(DIGIT_YEAR)].map((m) => m[1]!));
  let fixed = 0;
  const out = text.replace(WRITTEN_RE, (m, year: string, yy: string, suffix: string | undefined, _gap: string | undefined, yearWord: string | undefined) => {
    if (sourceDigits.has(year)) return m;
    const same = said.filter((s) => s.value === Number(yy));
    if (!same.length) return m;
    const kase = writtenCase(suffix, yearWord);
    const forms = new Map(same.map((s) => [s.phrase.toLowerCase().replace(/\s+/g, " "), s]));
    const pick = kase ? same.find((s) => s.kase === kase || (kase === "prep" && s.kase === "ins") || (kase === "ins" && s.kase === "prep")) : forms.size === 1 ? same[0] : undefined;
    if (!pick) return m;
    fixed += 1;
    const phrase = pick.phrase.toLowerCase().replace(/\s+/g, " ");
    return withCase(m, `${phrase}${pick.yearWord ? ` ${pick.yearWord.toLowerCase()}` : ""}`);
  });
  // Год словами, но не так, как сказано: «в сорок девятым году» при сказанном «в сорок девятом году» (eval #498, глава
  // «Корни»: модель ошиблась в окончании). Если этот год рассказчик назвал одной формой — возвращаем её.
  const saidForms = (v: number) => [...new Set(said.filter((s) => s.value === v).map((s) => s.phrase.toLowerCase().replace(/\s+/g, " ")))];
  const written = shortSpokenYears(out).filter((y) => {
    const forms = saidForms(y.value);
    return forms.length === 1 && forms[0] !== y.phrase.toLowerCase().replace(/\s+/g, " ");
  });
  let result = out;
  for (const y of written.reverse()) {
    const form = saidForms(y.value)[0]!;
    // только то же число в другом окончании («девятым» ↔ «девятом»): другой падеж по смыслу («с сорок девятого») не трогаем
    const sameCaseGroup = (a: YearCase, b: YearCase) => a === b || (["prep", "ins"].includes(a) && ["prep", "ins"].includes(b));
    const target = said.find((s) => s.value === y.value)!;
    if (!sameCaseGroup(y.kase, target.kase)) continue;
    result = result.slice(0, y.index) + withCase(y.phrase, form) + result.slice(y.index + y.phrase.length);
    fixed += 1;
  }
  return { text: result, fixed };
}
