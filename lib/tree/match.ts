// Р3а (флаг family_tree, docs/v3/ROD.md §3.5): один ли это человек в двух книгах — имена и баллы. Чистые функции без ИИ и базы.
// Имена приводим к одному виду ТОЛЬКО для сравнения: в книгах, на экране и в PDF ничего не меняется.
//
// Всё сводим к латинице без различий, которые дают язык и привычка писать: ru «Юлия Цой» = en «Yulia Tsoy», kk «Әлихан» = ru
// «Алихан», uk «Марія» = «Мария», tr «Ayşe» = «Ayse» = «Айше», корё-сарам «Чер Су» = «Черсу». Имя в другом порядке — то же имя.
import type { TreeGender } from "@/lib/types";
import { foldAny } from "@/lib/i18n/case";
import { isKinOnlyName } from "./kinship";

// ---------------- пороги (ROD.md §3.5; проверены на вымышленных семьях — lib/tree/match.test.ts, layers.test.ts) ----------------

export const POINTS = {
  fullName: 3,
  /** Имя совпало, фамилия — вариант (Цой / Чой) или одно из имён без фамилии, но с тем же отчеством */
  closeName: 2,
  givenName: 1,
  gender: 1,
  birthYear: 2,
  /** Год расходится не больше чем на YEAR_NEAR */
  birthYearNear: 1,
  parentsLinked: 3,
  spouseLinked: 3,
  childrenLinked: 2,
} as const;
/** С этой суммы спрашиваем «Это один человек?» */
export const ASK_FROM = 5;
export const YEAR_NEAR = 2;
/** Год рождения расходится больше — автосвязи нет никогда */
export const YEAR_FAR = 10;

// ---------------- буквы ----------------

const CYRILLIC: Readonly<Record<string, string>> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "iu", я: "ia",
  // казахские
  қ: "k", ә: "a", ң: "n", ұ: "u", ү: "u", ө: "o", і: "i", ғ: "g", һ: "h",
  // украинские
  ї: "i", є: "e", ґ: "g",
};
const LATIN: Readonly<Record<string, string>> = { ı: "i", ğ: "g", ö: "o", ü: "u", â: "a", î: "i", û: "u", é: "e" };

/** Латинское написание → то же, что даёт кириллица: Y / I / J, KH / H, X / KS, W / V, C / K, PH / F. */
function latin(s: string): string {
  return s
    .replace(/x/g, "ks")
    .replace(/kh/g, "h")
    .replace(/ph/g, "f")
    .replace(/tz/g, "ts")
    .replace(/ck/g, "k")
    .replace(/c(?!h)/g, "k")
    .replace(/w/g, "v")
    .replace(/q/g, "k")
    .replace(/[yj]/g, "i");
}

/** Двойные буквы — одна («Анна» = «Ana», «Юлия» = «Yulia»); «ye» и «е» — одно («Yekaterina» = «Екатерина»). */
const squeeze = (s: string): string => s.replace(/(.)\1+/gu, "$1").replace(/ie/g, "e").replace(/(.)\1+/gu, "$1");

/**
 * Слово имени → ключи для сравнения (обычно один). Турецкие «ş» и «ç» читаются как «ш» и «ч», но пишут их и просто «s» и «c» —
 * у такого слова два ключа.
 */
export function wordKeys(word: string): string[] {
  const s = foldAny(word).normalize("NFC").replace(/[\p{Pd}'’ʼ`´".]/gu, "");
  const read = (sh: string, ch: string) => {
    let out = "";
    for (const c of s) out += c === "ş" ? sh : c === "ç" ? ch : (CYRILLIC[c] ?? LATIN[c] ?? c);
    return squeeze(/[a-z]/.test(s) || /[şç]/.test(s) ? latin(out) : out);
  };
  return /[şç]/.test(s) ? [read("sh", "ch"), read("s", "k")] : [read("sh", "ch")];
}

const meet = (a: readonly string[], b: readonly string[]) => a.some((x) => x !== "" && b.includes(x));

// ---------------- из чего состоит имя ----------------

/** Одна фамилия корё-сарам в разных написаниях (ROD.md §3.5: Цой / Чой / Цхай, Тен / Тён) и латиницей. */
const SURNAME_VARIANTS: readonly (readonly string[])[] = [
  ["Цой", "Чой", "Цхай", "Choi", "Choe"],
  ["Тен", "Тён", "Jung", "Jeong", "Chung"],
  ["Ли", "Lee", "Yi", "Rhee"],
  ["Пак", "Park"],
  ["Юн", "Yoon"],
  ["Шин", "Син"],
  ["Мун", "Moon"],
  ["Ан", "Ahn"],
];
/** Корейские фамилии корё-сарам: первым или последним словом имени это фамилия (lib/interview/names.ts, lib/tale/base.ts). */
const KOREAN = [
  "Ким", "Ли", "Пак", "Цой", "Чой", "Цхай", "Тен", "Тён", "Хван", "Нам", "Ан", "Шин", "Шен", "Хан", "Тян", "Тя", "Тягай", "Юн", "Мун", "Огай", "Хегай",
  "Югай", "Когай", "Лигай", "Шегай", "Ни", "Ко", "Ку", "Кан", "Сон", "Чжон", "Чжен", "Дон", "Пан", "Пек", "Пяк", "Лим", "Но", "Ро", "Хе", "Квон", "Эм", "Магай", "Нигай",
];
const variantOf = new Map(SURNAME_VARIANTS.flatMap((g, i) => g.flatMap((w) => wordKeys(w).map((k) => [k, i] as const))));
const KOREAN_KEYS = new Set([...KOREAN, ...SURNAME_VARIANTS.flat()].flatMap(wordKeys));

/** Окончания фамилий — уже в латинских ключах: сильные и слабые («Ильина», но и «Марина») */
const SURNAME_STRONG = /(?:ov|ova|ev|eva|ski|skaia|tski|tskaia|enko|chuk|iuk|ih)$/;
const SURNAME_WEAK = /(?:in|ina)$/;
/** Имена, похожие на фамилию по окончанию */
const GIVEN_KEYS = new Set(
  ("Лев Яков Ева Марина Ирина Полина Алина Карина Арина Дарина Екатерина Галина Нина Регина Ангелина Кристина Альбина Валентина Эвелина Фаина Сабина " +
    "Антонина Акулина Константин Валентин Мартин Эдвин Августин Екатеріна Аделина Мадина Амина Янина Зарина Эльвина Augustin Martin Edwin " +
    "Дина Лина Элина Эмина Рина Тина Павлина Василина Сабрина Вениамин Севастин Устин Амин Ясин Нурдин Алтын Толқын Тұрсын")
    .split(" ")
    .flatMap(wordKeys),
);
/** Имя, которое по окончанию похоже на фамилию: «Яков», «Лев», «Марина» (#1739: сказка звала «Белова Якова» Беловым) */
export const looksGiven = (word: string): boolean => wordKeys(word).some((k) => GIVEN_KEYS.has(k));

/** Отчество: ru, uk, kk и то же латиницей (в ключах). «Жақып ұлы» отдельным словом — ниже. */
const PATRONYMIC = /(?:ovna|evna|ivna|ichna|ovich|evich|iovich|ich|kizi|kiz|uli)$/;
const PATRONYMIC_TAIL = new Set(["kizi", "uli", "ogli"]);

interface ParsedName {
  /** Все слова без учёта порядка: полное совпадение */
  whole: readonly string[];
  /** Сколько слов в имени */
  size: number;
  given: readonly string[];
  surname: readonly string[] | null;
  patronymic: readonly string[] | null;
  /** Имя и фамилию не различить («Нурлан Серик») — совпадение одного слова ничего не значит */
  unsure: boolean;
}

const HANGUL = /[\uac00-\ud7a3]/;

const folded = (words: string) => new Set(words.split(" ").map(foldAny));
/** [И-контроль] Обращения, которых нет среди слов родства древа: «баба Нюра», «Aunt Mary» — имя без фамилии */
const TITLES = folded("баба деда тётка тетка дядька тітка дядько дід тәте әпке жеңге aunt auntie aunty uncle granny gran mr mrs ms miss prof dr");
/** То же, но только после имени: «Fatma teyze», «Ayşe Hanım», «Ерлан мырза». Первым словом это бывает имя («Hala Ahmed») */
const TITLES_AFTER = folded("teyze hala amca dayı abla abi ağabey nine nene yenge enişte hoca hanım bey efendi мырза ханум");
const title = (word: string, i: number): boolean => {
  const w = foldAny(word).replace(/\.$/, "");
  return TITLES.has(w) || (i > 0 && TITLES_AFTER.has(w));
};

/** Имя без пояснений: «тётя Анна (мамина сестра)» → «Анна»; одно родство («отец») — не имя: null. */
function clean(name: string): string[] | null {
  const plain = name.replace(/\([^)]*\)/g, " ").replace(/[«»"“”„,]/g, " ").trim();
  if (!plain || isKinOnlyName(plain)) return null;
  const words = plain.split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const own = words.length > 1 ? words.filter((w, i) => !isKinOnlyName(w) && !title(w, i)) : words;
  return own.length ? own : null;
}

export function parseName(name: string): ParsedName | null {
  const words = clean(name);
  if (!words) return null;
  const keys = words.map(wordKeys);
  // порядок «Фамилия Имя» и «Имя Фамилия» — одно имя; слитно и раздельно («Чер Су» = «Черсу») — тоже
  const join = (list: readonly (readonly string[])[]) => [list.map((k) => k[0]!).join(""), list.map((k) => k.at(-1)!).join("")].filter((x, i, a) => a.indexOf(x) === i);
  const flat = { whole: [...join(keys), ...(keys.length > 1 ? join([...keys.slice(1), keys[0]!]) : [])], size: words.length };
  if (words.length === 1) return { ...flat, given: keys[0]!, surname: null, patronymic: null, unsure: false };

  // отчество — не первым словом; «Жақып ұлы» — два слова
  let rest = keys;
  let patronymic: string[] | null = null;
  const tail = keys.findIndex((k, i) => i >= 2 && PATRONYMIC_TAIL.has(k[0]!));
  const at = tail > 0 ? tail - 1 : keys.findIndex((k, i) => i > 0 && PATRONYMIC.test(k[0]!) && k[0]!.length > 5);
  if (at > 0) {
    const end = tail > 0 ? tail + 1 : at + 1;
    patronymic = join(keys.slice(at, end));
    // «Фамилия Имя Отчество» и «Имя Отчество Фамилия»: имя — слово перед отчеством, остальное — фамилия
    const given = keys[at - 1]!;
    const others = [...keys.slice(0, at - 1), ...keys.slice(end)];
    return { ...flat, given, surname: others.length ? join(others) : null, patronymic, unsure: false };
  }
  rest = keys;
  const is = (test: (k: string) => boolean) => rest.map((k, i) => (test(k[0]!) ? i : -1)).filter((i) => i >= 0);
  const korean = is((k) => KOREAN_KEYS.has(k)).filter((i) => i === 0 || i === rest.length - 1);
  const strong = is((k) => SURNAME_STRONG.test(k) && !GIVEN_KEYS.has(k));
  const weak = is((k) => SURNAME_WEAK.test(k) && !GIVEN_KEYS.has(k));
  const known = [korean, strong, weak].find((l) => l.length === 1);
  if (!known) return { ...flat, given: rest[0]!, surname: null, patronymic: null, unsure: true };
  const s = known[0]!;
  return { ...flat, given: join(rest.filter((_, i) => i !== s)), surname: rest[s]!, patronymic: null, unsure: false };
}

// ---------------- совпадение имён ----------------

/** full — полное имя; close — имя и вариант фамилии (или то же отчество); given — только имя; null — разные или имени нет */
export type NameMatch = "full" | "close" | "given" | null;
const RANK = { full: 3, close: 2, given: 1 } as const;

/** «Ахметжанов» и «Ахметжанова», «Цой» и «Чой» — одна фамилия в разных видах */
function surnameVariant(a: readonly string[], b: readonly string[]): boolean {
  const ids = (l: readonly string[]) => l.map((k) => variantOf.get(k)).filter((v) => v !== undefined);
  if (ids(a).some((v) => ids(b).includes(v))) return true;
  const male = (l: readonly string[]) => l.map((k) => k.replace(/(ov|ev|in)a$/, "$1").replace(/skaia$/, "ski"));
  return meet(male(a), male(b));
}

function compareParsed(a: ParsedName, b: ParsedName, gender: TreeGender | null): NameMatch {
  if (a.patronymic && b.patronymic && !meet(a.patronymic, b.patronymic)) return null; // Николай Петрович ≠ Николай Иванович
  if (a.size > 1 && b.size > 1 && meet(a.whole, b.whole)) return "full";
  if (a.unsure || b.unsure) {
    // «Динара» и «Нурмагамбет Динара»: одно слово почти всегда имя; у двух непонятных имён общее слово может быть фамилией
    return a.size === 1 || b.size === 1 ? (meet(a.given, b.given) ? "given" : null) : null;
  }
  if (!meet(a.given, b.given)) return null;
  const father = Boolean(a.patronymic && b.patronymic);
  if (a.surname && b.surname) {
    if (meet(a.surname, b.surname)) return "full";
    if (surnameVariant(a.surname, b.surname)) return "close";
    // фамилию меняют в браке: у женщины с тем же отчеством это, скорее всего, девичья; мужчина с другой фамилией — другой человек
    return gender === "m" ? null : father ? "close" : "given";
  }
  return father ? "close" : "given";
}

/** Хангыль сравниваем точно, без пробелов. Полное имя — фамилия и хотя бы два слога имени. */
function compareKo(a: string, b: string): NameMatch {
  const [x, y] = [a, b].map((s) => s.replace(/[\s·-]/g, ""));
  if (!x || x !== y || !HANGUL.test(x)) return null;
  return x.length >= 3 ? "full" : "given";
}

export interface PersonNames {
  /** Все написания: русское, казахское, прежние правки семьи */
  names: readonly string[];
  ko: readonly string[];
}

/** Лучшее совпадение по всем написаниям; разные отчества в главных написаниях — разные люди, что бы ни совпало ещё. */
export function matchNames(a: PersonNames, b: PersonNames, gender: TreeGender | null = null): NameMatch {
  const [pa, pb] = [a, b].map((p) => p.names.map(parseName).filter((x): x is ParsedName => x !== null)) as [ParsedName[], ParsedName[]];
  const [fa, fb] = [pa.find((x) => x.patronymic), pb.find((x) => x.patronymic)];
  if (fa && fb && !pa.some((x) => x.patronymic && pb.some((y) => y.patronymic && meet(x.patronymic!, y.patronymic)))) return null;
  let best: NameMatch = null;
  const take = (m: NameMatch) => {
    if (m && (!best || RANK[m] > RANK[best])) best = m;
  };
  for (const x of pa) for (const y of pb) take(compareParsed(x, y, gender));
  // хангыль уточняет («Цой» / «Чой» = 최), но не спорит с русским именем: корейское написание автоматика могла собрать сама
  if (best || !pa.length || !pb.length) for (const x of a.ko) for (const y of b.ko) take(compareKo(x, y));
  return best;
}

// ---------------- баллы ----------------

export interface MatchPerson extends PersonNames {
  gender: TreeGender | null;
  birthYears: readonly number[];
}

/** Что уже связано вокруг этих двух людей */
export interface Around {
  parents?: boolean;
  spouse?: boolean;
  children?: boolean;
}

export interface MatchScore {
  name: NameMatch;
  points: number;
  /** Разница годов рождения; года нет хотя бы у одного — null */
  yearGap: number | null;
  /** Пол противоречит — ни вопроса, ни автосвязи */
  genderClash: boolean;
  /** «Это один человек?» */
  ask: boolean;
}

export function scoreMatch(a: MatchPerson, b: MatchPerson, around: Around = {}): MatchScore {
  const genderClash = Boolean(a.gender && b.gender && a.gender !== b.gender);
  const name = matchNames(a, b, a.gender ?? b.gender);
  const gaps = a.birthYears.flatMap((x) => b.birthYears.map((y) => Math.abs(x - y)));
  const yearGap = gaps.length ? Math.min(...gaps) : null;
  let points = name === "full" ? POINTS.fullName : name === "close" ? POINTS.closeName : name === "given" ? POINTS.givenName : 0;
  if (a.gender && a.gender === b.gender) points += POINTS.gender;
  if (yearGap !== null) points += yearGap === 0 ? POINTS.birthYear : yearGap <= YEAR_NEAR ? POINTS.birthYearNear : 0;
  if (around.parents) points += POINTS.parentsLinked;
  if (around.spouse) points += POINTS.spouseLinked;
  if (around.children) points += POINTS.childrenLinked;
  // совпало только имя — не спрашиваем, сколько бы баллов ни добавили пол и год; связанная родня — уже не «только имя»
  const related = Boolean(around.parents || around.spouse || around.children);
  return { name, points, yearGap, genderClash, ask: !genderClash && name !== null && (name !== "given" || related) && points >= ASK_FROM };
}

/** [И-контроль] Двойные имена: «Анна Мария», «Mary Jane», «Mehmet Ali» — оба слова отсюда, значит фамилии нет. Слова, которые бывают фамилией (Can, Gül, Paul), не вписываем */
const DOUBLE_GIVEN = new Set(
  ("Анна Мария Марія Луиза Роза Вера София Елена Ева Елизавета Екатерина " +
    "Mary Marie Maria Anne Anna Jane Rose Sue Beth Ellen Kate Emma Louise Elizabeth " +
    "Mehmet Ali Ahmet Mustafa Hasan Hüseyin İbrahim Osman Ömer Yusuf Rıza Emre Fatma Ayşe Emine Hatice Zeynep Nur Elif Naz Meryem Zehra " +
    "Айша Фатима")
    .split(" ")
    .flatMap(wordKeys),
);
/** «Мария старшая» — пояснение, а не фамилия. При сравнении не убираем: старший и младший — разные люди */
const ELDER = folded("старший старшая младший младшая старша молодша");
const oneSyllable = (w: string) => (w.match(/[аеёиоуыэюяәіөұүїєaeiouyıöü]+/giu) ?? []).length <= 1;

/** В имени есть и имя, и фамилия. Не различить их («Нурлан Серик», «Emma Brown») — верим двум словам, но не слогам корейского имени («Чер Су») и не двойному имени («Mehmet Ali»). */
function hasSurname(name: string): boolean {
  const p = parseName(name);
  if (!p) return false;
  if (!p.unsure) return p.surname !== null;
  const words = clean(name)!;
  if (words.some((w) => ELDER.has(foldAny(w)))) return false;
  return !words.every(oneSyllable) && !words.every((w) => wordKeys(w).some((k) => DOUBLE_GIVEN.has(k)));
}

/**
 * Рассказчик одной книги назван в другой (решение Данила 22.12, чат И4): полное имя с фамилией и пол совпали, а года рождения
 * нет хотя бы у одного — спрашиваем, хотя баллов только 4. Год есть у обоих и расходится — решает общий порог ASK_FROM.
 * Только вопрос: на автосвязь не влияет.
 */
export function askWithoutYear(a: MatchPerson, b: MatchPerson, s: MatchScore): boolean {
  if (s.name !== "full" || s.yearGap !== null || !a.gender || a.gender !== b.gender) return false;
  const [mine, theirs] = [a.names.filter(hasSurname), b.names.filter(hasSurname)];
  return mine.some((x) => theirs.some((y) => matchNames({ names: [x], ko: a.ko }, { names: [y], ko: b.ko }, a.gender) === "full"));
}

/** Автосвязь возможна: полное имя, пол не противоречит, годы не расходятся больше чем на YEAR_FAR. */
export const sureName = (s: MatchScore): boolean => s.name === "full" && !s.genderClash && (s.yearGap === null || s.yearGap <= YEAR_FAR);
