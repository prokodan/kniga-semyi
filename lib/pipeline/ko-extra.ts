// #2017, #2018: чего в рассказе не было, а в корейском переводе появилось. Проверки БЕЗ ИИ и только бесспорные:
//   age    — возраст, которого в русском тексте нет ни цифрами, ни словами («а маме — семнадцать» → «열세 살이 아니었다…»);
//   mother — 엄마 / 어머니, хотя о маме в рассказе не сказано ни слова (бабушка-«аммай» стала мамой).
// Найденное идёт замечанием в ТОТ ЖЕ единственный повтор перевода, что годы и старшинство (#468, retryKoIfFlagged): второго
// повтора нет, замена текста без ИИ не делается. Добавленные места и предметы так не поймать — это обратная проверка
// (платный вызов) и носитель языка. Чистые функции.

const UNITS: [RegExp, number][] = [
  [/^(?:один|одн|перв)/, 1],
  [/^(?:два|две|двух|двум|двое|двои|двухлет|втор)/, 2],
  [/^(?:три|трех|трем|трое|трои|трет)/, 3],
  [/^(?:четыр|четвер)/, 4],
  [/^пят/, 5],
  [/^шест/, 6],
  [/^(?:семь$|семью$|семи|седьм|семер)/, 7],
  [/^(?:восем|восьм)/, 8],
  [/^девят/, 9],
  [/^десят/, 10],
];
const TEENS: [RegExp, number][] = [
  [/^одиннадцат/, 11],
  [/^двенадцат/, 12],
  [/^тринадцат/, 13],
  [/^четырнадцат/, 14],
  [/^пятнадцат/, 15],
  [/^шестнадцат/, 16],
  [/^семнадцат/, 17],
  [/^восемнадцат/, 18],
  [/^девятнадцат/, 19],
];
const TENS: [RegExp, number][] = [
  [/^двадцат/, 20],
  [/^тридцат/, 30],
  [/^сорок|^сороч/, 40],
  [/^пят(?:ь|и)десят/, 50],
  [/^шест(?:ь|и)десят/, 60],
  [/^сем(?:ь|и)десят/, 70],
  [/^вос(?:емь|ьми)десят/, 80],
  [/^девян/, 90],
  [/^(?:сто|ста|сотн)$/, 100],
];
const find = (list: [RegExp, number][], w: string) => list.find(([re]) => re.test(w))?.[1];

/** Все числа русского текста: цифрами и словами, в любом падеже, порядковые и «двенадцатилетняя» — тоже. */
export function numbersRu(ru: string): Set<number> {
  const out = new Set<number>([...ru.matchAll(/(?<!\d)\d{1,3}(?!\d)/g)].map((m) => Number(m[0])));
  const words = ru.toLowerCase().replace(/ё/g, "е").match(/[\p{L}]+/gu) ?? [];
  let tens: number | undefined;
  for (const w of words) {
    const teen = find(TEENS, w);
    const ten = teen === undefined ? find(TENS, w) : undefined;
    const unit = teen === undefined && ten === undefined ? find(UNITS, w) : undefined;
    if (/^полтор/.test(w)) [1, 2].forEach((n) => out.add(n));
    for (const n of [teen, ten, unit]) if (n !== undefined) out.add(n);
    if (tens !== undefined && unit !== undefined && unit < 10) out.add(tens + unit);
    if (tens === 100) for (const n of [teen, ten]) if (n !== undefined) out.add(100 + n);
    tens = ten;
  }
  return out;
}

const KO_TENS: Record<string, number> = { 열: 10, 스물: 20, 스무: 20, 서른: 30, 마흔: 40, 쉰: 50, 예순: 60, 일흔: 70, 여든: 80, 아흔: 90 };
const KO_UNITS: Record<string, number> = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9 };
/** «열세 살», «스무 살에», «17살», «13세» — не «둘이 살았다», «한 살림», «21세기» */
const KO_AGE = new RegExp(
  `(?:(?<![가-힣])(?:(${Object.keys(KO_TENS).join("|")})(${Object.keys(KO_UNITS).join("|")})?|(${Object.keys(KO_UNITS).join("|")}))\\s*살(?![았던고다아며면게기지려피구림])|(?<!\\d)(\\d{1,3})\\s*(?:살(?![았던고다아며면게기지려피구림])|세(?![가-힣]*(?:대|기|상|월))))`,
  "gu",
);

/** Возрасты корейского текста: число и как оно написано. */
export function agesKo(ko: string): { n: number; text: string }[] {
  return [...ko.matchAll(KO_AGE)].map((m) => ({
    n: m[4] ? Number(m[4]) : (KO_TENS[m[1] ?? ""] ?? 0) + (KO_UNITS[m[2] ?? m[3] ?? ""] ?? 0),
    text: m[0].trim(),
  }));
}

/** О маме сказано — любым словом: мама, мать, омани, апа, ене; тёща и свекровь по-корейски — тоже 어머니. */
const MOTHER_RU = /(?<!\p{L})(?:мам|мать|матер|матуш|мачех|ома[нй]|омма|аммон|апа|апам|апой|апе|ене|тещ|свекр|родител|нен[ья])/u;
/** 할머니, 시어머니, 큰어머니 — не сюда (слово не с начала); «아이 엄마» — это жена */
const MOTHER_KO = /(?<![가-힣])(?<!(?:아이|애|아이들|애들|아이의|아이들의)\s)(?:엄마|어머니|어머님)/u;

export interface KoExtraIssue {
  rule: "age" | "mother";
  detail: string;
}

type DictWord = { name_ru: string; description?: string | null };
const GRANNY = /^бабушк|^бабк|^прабабушк/iu;

/** Что в корейском лишнее относительно русского. `dict` — словарь семьи: им подсказываем, кто эта «аммай». */
export function koExtraIssues(ru: string, ko: string, dict: readonly DictWord[] = []): KoExtraIssue[] {
  const out: KoExtraIssue[] = [];
  // правила — русские: текст не кириллицей (рассказ на другом языке) ими не судим, лишний платный повтор ни к чему
  const letters = ru.match(/\p{L}/gu) ?? [];
  if (letters.filter((c) => /\p{Script=Cyrillic}/u.test(c)).length < letters.length * 0.8 || /엄마|어머니|어머님/u.test(ru)) return out;
  const have = numbersRu(ru);
  for (const a of agesKo(ko)) {
    // «годик», «ему и года не было» — один год бывает без числа
    if (a.n <= 1 || have.has(a.n)) continue;
    const detail = `возраста «${a.text}» (${a.n}) в оригинале нет`;
    if (!out.some((x) => x.detail === detail)) out.push({ rule: "age", detail });
  }
  const src = ru.toLowerCase().replace(/ё/g, "е");
  const mother = MOTHER_KO.exec(ko);
  if (mother && !MOTHER_RU.test(src)) {
    const granny = dict.find((d) => GRANNY.test((d.description ?? "").trim()) && src.includes(d.name_ru.toLowerCase().replace(/ё/g, "е")));
    out.push({ rule: "mother", detail: `в переводе «${mother[0]}», а о маме в оригинале не сказано${granny ? `: «${granny.name_ru}» — бабушка` : " — это другой человек"}` });
  }
  return out;
}

/** Замечание к повтору перевода (одно, вместе с #468 и #529). Текст детерминирован — ключ кэша не гуляет. */
export function koExtraNote(issues: readonly KoExtraIssue[]): string | null {
  if (!issues.length) return null;
  return `Лишнее в переводе: ${issues.slice(0, 4).map((i) => i.detail).join("; ")}. Не добавляй того, чего в оригинале нет.`.slice(0, 400);
}
