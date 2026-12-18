// [Л8c] A-21 (#1411): год словами на казахском, корейском, английском и украинском (ТР2 — и турецком) — для parseYear (spine.ts). Русский —
// в spine.ts как был; эти правила зовутся, только если русский путь года не нашёл (ru-путь байт в байт). Только XX век.
// Как в русском, год, а не возраст и не срок: нужен порядковый («қырық бірінші», «сорок першому», «forty-first») или
// примета года («жылы», «році», «in forty-one», «nineteen forty-one», «사십일 년에», «천구백사십일 년»). «Қырық жыл»,
// «forty years», «사십 년 동안», «у сорок років» — не год.

import { foldKk } from "./policy";

// ── kk (по свёрнутому тексту: ә→а, қ→к, ы / і→и …) ──
const KK_TENS: readonly [string, number][] = [
  ["жиирма", 20], ["отиз", 30], ["кирик", 40], ["кирк", 40], ["елу", 50], ["алпис", 60], ["жетпис", 70], ["сексен", 80], ["токсан", 90],
];
const KK_UNITS: readonly [string, number][] = [
  ["бир", 1], ["еки", 2], ["уш", 3], ["торт", 4], ["бес", 5], ["алти", 6], ["жети", 7], ["сегиз", 8], ["тогиз", 9],
];
const KK_YEAR = new Set(["жили", "жилдари", "жилгы", "жилда"]);
const ordinalKk = (rest: string) => /^(?:с?и?нши|и?нши)/u.test(rest);

function kkYear(text: string): number | null {
  const toks = foldKk(text).match(/\p{L}+/gu) ?? [];
  for (let i = 0; i < toks.length; i++) {
    const tens = KK_TENS.find(([s]) => toks[i]!.startsWith(s));
    if (!tens) continue;
    let value = tens[1];
    let rest = toks[i]!.slice(tens[0].length);
    let at = i;
    const unit = !rest && toks[i + 1] ? KK_UNITS.find(([s]) => toks[i + 1]!.startsWith(s)) : undefined;
    if (unit) {
      value += unit[1];
      at = i + 1;
      rest = toks[at]!.slice(unit[0].length);
    }
    if (ordinalKk(rest) || (rest === "" && KK_YEAR.has(toks[at + 1] ?? ""))) return 1900 + value;
  }
  return null;
}

// ── uk ──
const UK_TENS: readonly [RegExp, number][] = [
  [/^двадцят/u, 20], [/^тридцят/u, 30], [/^сорок/u, 40], [/^п'ятдесят/u, 50], [/^шістдесят/u, 60],
  [/^сімдесят/u, 70], [/^вісімдесят/u, 80], [/^дев'яност/u, 90],
];
const UK_UNIT_ORD: readonly [RegExp, number][] = [
  [/^перш(?:ий|ому|ого|ім|ої|ій)$/u, 1], [/^друг(?:ий|ому|ого|ім|ої|ій)$/u, 2], [/^трет(?:ій|ьому|ього|ім|ьої)$/u, 3],
  [/^четверт(?:ий|ому|ого|ім|ої|ій)$/u, 4], [/^п'ят(?:ий|ому|ого|ім|ої|ій)$/u, 5], [/^шост(?:ий|ому|ого|ім|ої|ій)$/u, 6],
  [/^сьом(?:ий|ому|ого|ім|ої|ій)$/u, 7], [/^восьм(?:ий|ому|ого|ім|ої|ій)$/u, 8], [/^дев'ят(?:ий|ому|ого|ім|ої|ій)$/u, 9],
];
const UK_TENS_ORD = /(?:ий|ому|ого|ім|ій|ої)$/u;

function ukYear(text: string): number | null {
  const t = text.toLowerCase().replace(/[’ʼ`]/g, "'");
  for (const m of t.matchAll(/(?<![\p{L}'])(?:в|у|во)\s+([\p{L}']+)(?:\s+([\p{L}']+))?/gu)) {
    const tens = UK_TENS.find(([r]) => r.test(m[1]!));
    if (!tens) continue;
    const unit = m[2] ? UK_UNIT_ORD.find(([r]) => r.test(m[2]!)) : undefined;
    // «у сорок років», «в п'ятдесят» — возраст: нужен порядковый («першому», «сороковому»)
    if (!unit && !UK_TENS_ORD.test(m[1]!)) continue;
    return 1900 + tens[1] + (unit ? unit[1] : 0);
  }
  return null;
}

// ── en ──
const EN_TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const EN_UNITS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9,
};
const EN_NUM = String.raw`(twenty|thirty|fou?rty|fifty|sixty|seventy|eighty|ninety)(?:[\s-]+(one|two|three|four|five|six|seven|eight|nine|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth))?`;
/** После числа — не год: «in forty years», «in forty-one days», «forty people». */
const EN_NOT_YEAR = String.raw`(?![\s-]*(?:years?|months?|weeks?|days?|hours?|minutes?|seconds?|percent|people|men|women|children|kids|kilomet\w*|km|miles?|met(?:er|re)s?|of\b|or\b|and\b|to\b|thousand|hundred|rubles?|roubles?|tenge|dollars?))`;
const EN_CENTURY = new RegExp(String.raw`\bnineteen(?:[\s-]+hundred(?:\s+and)?)?[\s-]+${EN_NUM}\b${EN_NOT_YEAR}`, "i");
const EN_IN = new RegExp(String.raw`\b(?:in|since|by|until|till|from)\s+(?:the\s+year\s+)?'?${EN_NUM}\b${EN_NOT_YEAR}`, "i");
const EN_APOS = /\b(?:in|since|by|until|till|from)\s+'(\d{2})\b/i;

function enYear(text: string): number | null {
  const t = text.replace(/[’ʼ`]/g, "'");
  for (const re of [EN_CENTURY, EN_IN]) {
    const m = t.match(re);
    if (m) return 1900 + EN_TENS[m[1]!.toLowerCase()]! + (m[2] ? EN_UNITS[m[2].toLowerCase()]! : 0);
  }
  const a = t.match(EN_APOS);
  return a ? 1900 + Number(a[1]) : null;
}

// ── ko (сино-корейские числительные) ──
const KO_DIGIT: Record<string, number> = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
const KO_YEAR = /(?<![가-힣])(천\s*구백\s*)?([이삼사오육칠팔구])?십\s*([일이삼사오육칠팔구])?\s*년(?!\s*(?:동안|간|째|전|후|이나|넘게|만에|쯤\s*(?:동안|전|후)))(에|도|생|부터|까지|에는|쯤|대)?/u;

function koYear(text: string): number | null {
  const m = text.match(KO_YEAR);
  if (!m) return null;
  // «사십 년» без «에 / 도 / 생…» и без «천구백» — скорее срок, чем год
  if (!m[1] && !m[4]) return null;
  if (m[4] === "대") return null; // «사십년대» — десятилетие, не год
  return 1900 + (m[2] ? KO_DIGIT[m[2]]! : 1) * 10 + (m[3] ? KO_DIGIT[m[3]]! : 0);
}

// ── tr (ТР2, #1540; по тексту в нижнем регистре с локалью tr) ──
// Год: «kırk birinde», «kırk birde», «kırkta», «altmış beş yılında», «kırk birinci yılda», «bin dokuz yüz kırk bir».
// Не год: «kırk yıl» (сорок лет), «kırk bir yaşında» (возраст), «elli kişi».
const TR_TENS: readonly [string, number][] = [
  ["yirmi", 20], ["otuz", 30], ["kırk", 40], ["elli", 50], ["altmış", 60], ["yetmiş", 70], ["seksen", 80], ["doksan", 90],
];
const TR_UNITS: readonly [string, number][] = [
  ["bir", 1], ["iki", 2], ["üç", 3], ["dört", 4], ["beş", 5], ["altı", 6], ["yedi", 7], ["sekiz", 8], ["dokuz", 9],
];
/** После числа: местный падеж («-de / -te / -(i)nde») или порядковый («-(i)nci»). */
const TR_YEAR_TAIL = /^(?:'?(?:n?d[ae]|t[ae]|[ıiuü]nd[ae]|[ıiuü]?nc[ıiuü](?:\s|$|\p{L}*)))$/u;
/** Следом — слово «год» в местном падеже или с притяжательным: «yılında», «yılı», «senesinde». */
const TR_YEAR_WORD = /^(?:yılında|yılı|yılda|senesinde|senesi|yılındaydı)$/u;

function trYear(text: string): number | null {
  const toks = text.toLocaleLowerCase("tr").replace(/[’ʼ`]/g, "'").match(/[\p{L}']+/gu) ?? [];
  for (let i = 0; i < toks.length; i++) {
    const tens = TR_TENS.find(([s]) => toks[i]!.startsWith(s));
    if (!tens) continue;
    let value = tens[1];
    let rest = toks[i]!.slice(tens[0].length);
    let at = i;
    const unit = !rest && toks[i + 1] ? TR_UNITS.find(([s]) => toks[i + 1]!.startsWith(s)) : undefined;
    if (unit) {
      value += unit[1];
      at = i + 1;
      rest = toks[at]!.slice(unit[0].length);
    }
    const century = toks[i - 1] === "yüz" && toks[i - 2] === "dokuz" && toks[i - 3] === "bin";
    if (century && /^(?:'?\p{L}*)$/u.test(rest) && !/^yaş/u.test(toks[at + 1] ?? "")) return 1900 + value;
    if (rest && TR_YEAR_TAIL.test(rest)) return 1900 + value;
    if (!rest && TR_YEAR_WORD.test(toks[at + 1] ?? "")) return 1900 + value;
  }
  return null;
}

/** Год словами на kk / uk / en / ko / tr; не нашли — null. Русский — в parseYear (spine.ts). */
export function parseYearOther(text: string): number | null {
  return kkYear(text) ?? ukYear(text) ?? enYear(text) ?? koYear(text) ?? trYear(text);
}
