// #235 древо семьи: слова родства → роль относительно рассказчика главы. Без ИИ: только то, что уже сказали
// facts.relation (шаг edit) и словарь семьи (#102). Общий русский + слои пакетов: корё мар (koryo), казахский (kz).
import type { TreeGender } from "@/lib/types";

export type KinRole =
  | "parent"
  | "child"
  | "spouse"
  | "sibling"
  | "grandparent"
  | "grandchild"
  | "greatgrandparent"
  | "auntuncle"
  | "nephew"
  | "cousin"
  | "parentInLaw"
  | "childInLaw"
  /** Р1в (#1688): дальше прямых ролей («внук брата», «брат жены») — место по пути path */
  | "far";

export type KinSide = "mother" | "father";

/** Р1в (#1688): шаг пути от рассказчика: P — к родителю, C — к ребёнку, S — к супругу, B — к брату / сестре. */
export interface KinStep {
  k: "P" | "C" | "S" | "B";
  g: TreeGender | null;
  /** «жена брата Коли» — как зовут того, через кого родня */
  name?: string;
}

export interface Kin {
  role: KinRole;
  gender: TreeGender | null;
  side: KinSide | null;
  /** Поколение относительно рассказчика: −1 родители, +1 дети… */
  gen: number;
  /** Как назвать человека, если имени нет: «отец», «мама»… */
  ru: string;
  /** Р1в (флаг kin_phrases): путь составного родства («BCC» — внук брата) и его шаги с полом. Нет — одно слово, как раньше */
  path?: string;
  steps?: KinStep[];
}

const GEN: Record<KinRole, number> = {
  parent: -1,
  child: 1,
  spouse: 0,
  sibling: 0,
  grandparent: -2,
  grandchild: 2,
  greatgrandparent: -3,
  auntuncle: -1,
  nephew: 1,
  cousin: 0,
  parentInLaw: -1,
  childInLaw: 1,
  far: 0, // у дальней родни поколение — из пути (Kin.gen)
};

type Term = [word: string, role: KinRole, gender: TreeGender | null, side?: KinSide];

/**
 * Слова родства. Порядок важен: составные («двоюродный брат», «нағашы ата») — раньше простых.
 * Слово ищется целиком (без окончаний, кроме перечисленных форм): «брат» ≠ «братство».
 */
const TERMS: Term[] = [
  // составные
  ["двоюродный брат", "cousin", "m"],
  ["двоюродная сестра", "cousin", "f"],
  ["нағашы ата", "grandparent", "m", "mother"],
  ["нагашы ата", "grandparent", "m", "mother"],
  ["нағашы әже", "grandparent", "f", "mother"],
  ["нагашы аже", "grandparent", "f", "mother"],
  ["нағашы апа", "grandparent", "f", "mother"],
  ["нагашы апа", "grandparent", "f", "mother"],
  // #416: «отец детей» — муж, а не отец рассказчика
  ["отец детей", "spouse", "m"],
  ["отец моих детей", "spouse", "m"],
  ["мать детей", "spouse", "f"],
  ["мать моих детей", "spouse", "f"],
  // прадеды
  ["прадедушка", "greatgrandparent", "m"],
  ["прадед", "greatgrandparent", "m"],
  ["прабабушка", "greatgrandparent", "f"],
  ["прабабка", "greatgrandparent", "f"],
  // деды
  ["дедушка", "grandparent", "m"],
  ["дедуля", "grandparent", "m"],
  ["дед", "grandparent", "m"],
  ["бабушка", "grandparent", "f"],
  ["бабуля", "grandparent", "f"],
  ["бабка", "grandparent", "f"],
  ["харабоджи", "grandparent", "m"],
  ["харабай", "grandparent", "m"],
  ["хальабай", "grandparent", "m"],
  ["хальмони", "grandparent", "f"],
  ["халмони", "grandparent", "f"],
  ["хальмэ", "grandparent", "f"],
  ["хальмай", "grandparent", "f"],
  ["хальмани", "grandparent", "f"],
  ["ата", "grandparent", "m"],
  ["әже", "grandparent", "f"],
  ["аже", "grandparent", "f"],
  // родители
  ["отец", "parent", "m"],
  ["отца", "parent", "m"],
  ["папа", "parent", "m"],
  ["батя", "parent", "m"],
  ["аппади", "parent", "m"],
  ["аппай", "parent", "m"],
  ["абоди", "parent", "m"],
  ["апади", "parent", "m"],
  ["әке", "parent", "m"],
  ["аке", "parent", "m"],
  ["мать", "parent", "f"],
  ["матери", "parent", "f"],
  ["мама", "parent", "f"],
  ["мамо", "parent", "f"],
  ["омани", "parent", "f"],
  ["оммани", "parent", "f"],
  ["аммони", "parent", "f"],
  // U3: аканье и другие варианты корё мар — то же «омани» / «аппади» («Амани» стала человеком на древе)
  ["амани", "parent", "f"],
  ["омони", "parent", "f"],
  ["амони", "parent", "f"],
  ["омай", "parent", "f"],
  ["ана", "parent", "f"],
  ["анам", "parent", "f"],
  ["шеше", "parent", "f"],
  // #416: казахское обращение к маме — «апа / апам» (в семье Ахметқызы мама Күләш = «апа», как и в #343: «апа» рассказчика
  // не бабушка); к отцу — «көке» (в главах расшифровка пишет «Кока», «Коке»). «нағашы апа» — выше, составным.
  ["апа", "parent", "f"],
  ["апам", "parent", "f"],
  ["әкем", "parent", "m"],
  ["көке", "parent", "m"],
  ["көкем", "parent", "m"],
  ["коке", "parent", "m"],
  ["кока", "parent", "m"],
  ["күке", "parent", "m"],
  // Л9a (#1387): родители и деды на uk / en / ko — главы на языке рассказа (Л6a). Корейские слова — с частицами (wordAt).
  // «мати» по-украински ещё и «иметь», «чоловік» — и «мужчина», «тату» по-русски — «татуировка»: их здесь нет (обращение
  // «тату» древо читает только в украинском тексте — lib/tree/build.ts, OTHER_ADDRESS).
  ["тато", "parent", "m"],
  ["татко", "parent", "m"],
  ["батько", "parent", "m"],
  ["батька", "parent", "m"],
  ["ненька", "parent", "f"],
  ["бабуся", "grandparent", "f"],
  ["дідусь", "grandparent", "m"],
  ["mother", "parent", "f"],
  ["mom", "parent", "f"],
  ["mum", "parent", "f"],
  ["mommy", "parent", "f"],
  ["mummy", "parent", "f"],
  ["father", "parent", "m"],
  ["dad", "parent", "m"],
  ["daddy", "parent", "m"],
  ["grandmother", "grandparent", "f"],
  ["grandma", "grandparent", "f"],
  ["granny", "grandparent", "f"],
  ["grandfather", "grandparent", "m"],
  ["grandpa", "grandparent", "m"],
  ["엄마", "parent", "f"],
  ["어머니", "parent", "f"],
  ["어머님", "parent", "f"],
  ["아빠", "parent", "m"],
  ["아버지", "parent", "m"],
  ["아버님", "parent", "m"],
  ["할머니", "grandparent", "f"],
  ["할아버지", "grandparent", "m"],
  // ТР3: родители и деды на tr — с окончаниями после основы (TR_KIN_TAIL: «annemin», «babamın», «dedemle»). Голые «anne»,
  // «ana», «nine» не берём: parseKin не знает языка, а это ещё и имена Anne / Ana и английское «nine» — только с «-m» / «-ciğim».
  ["annem", "parent", "f"],
  ["anneciğim", "parent", "f"],
  ["anam", "parent", "f"],
  ["anacığım", "parent", "f"],
  ["baba", "parent", "m"],
  ["babacığım", "parent", "m"],
  ["babaanne", "grandparent", "f", "father"],
  ["anneanne", "grandparent", "f", "mother"],
  ["büyükanne", "grandparent", "f"],
  ["ninem", "grandparent", "f"],
  ["nineciğim", "grandparent", "f"],
  ["dede", "grandparent", "m"],
  ["dedeciğim", "grandparent", "m"],
  ["büyükbaba", "grandparent", "m"],
  // свойство
  ["свекровь", "parentInLaw", "f"],
  ["свекор", "parentInLaw", "m"],
  ["теща", "parentInLaw", "f"],
  ["тесть", "parentInLaw", "m"],
  ["невестка", "childInLaw", "f"],
  ["сноха", "childInLaw", "f"],
  ["зять", "childInLaw", "m"],
  // супруги
  ["муж", "spouse", "m"],
  ["мужа", "spouse", "m"],
  ["мужем", "spouse", "m"],
  ["супруг", "spouse", "m"],
  ["жена", "spouse", "f"],
  ["жены", "spouse", "f"],
  ["женой", "spouse", "f"],
  ["супруга", "spouse", "f"],
  ["күйеу", "spouse", "m"],
  ["күйеуім", "spouse", "m"],
  ["әйел", "spouse", "f"],
  ["әйелім", "spouse", "f"],
  ["жұбайы", "spouse", null],
  ["жұбайым", "spouse", null],
  ["жолдасым", "spouse", null],
  // братья и сёстры
  ["брат", "sibling", "m"],
  ["братишка", "sibling", "m"],
  ["сестра", "sibling", "f"],
  ["сестренка", "sibling", "f"],
  ["аға", "sibling", "m"],
  ["іні", "sibling", "m"],
  ["сіңлі", "sibling", "f"],
  ["қарындас", "sibling", "f"],
  // дети и внуки
  ["сын", "child", "m"],
  ["сына", "child", "m"],
  ["сынок", "child", "m"],
  ["дочь", "child", "f"],
  ["дочка", "child", "f"],
  ["дочери", "child", "f"],
  ["ұл", "child", "m"],
  ["ұлым", "child", "m"],
  ["қызым", "child", "f"],
  // #416: «ребёнок» / «дети» — так edit подписывает детей, пола не знаем (Айжан и Ерлан в книге Ахметқызы)
  ["ребенок", "child", null],
  ["ребенка", "child", null],
  ["дети", "child", null],
  ["детей", "child", null],
  ["балалар", "child", null],
  ["внук", "grandchild", "m"],
  ["внучка", "grandchild", "f"],
  ["немере", "grandchild", null],
  // дяди и племянники
  ["дядя", "auntuncle", "m"],
  ["тетя", "auntuncle", "f"],
  ["племянник", "nephew", "m"],
  ["племянница", "nephew", "f"],
];

/** Как назвать человека без имени по роли и полу. */
const PLAIN: Record<KinRole, { f: string; m: string; x: string }> = {
  parent: { f: "мама", m: "отец", x: "родитель" },
  child: { f: "дочь", m: "сын", x: "ребёнок" },
  spouse: { f: "жена", m: "муж", x: "супруг" },
  sibling: { f: "сестра", m: "брат", x: "брат или сестра" },
  grandparent: { f: "бабушка", m: "дедушка", x: "дедушка или бабушка" },
  grandchild: { f: "внучка", m: "внук", x: "внук" },
  greatgrandparent: { f: "прабабушка", m: "прадедушка", x: "прадед" },
  auntuncle: { f: "тётя", m: "дядя", x: "дядя или тётя" },
  nephew: { f: "племянница", m: "племянник", x: "племянник" },
  cousin: { f: "двоюродная сестра", m: "двоюродный брат", x: "двоюродный брат" },
  parentInLaw: { f: "свекровь", m: "свёкор", x: "родитель супруга" },
  childInLaw: { f: "невестка", m: "зять", x: "зять или невестка" },
  far: { f: "родня", m: "родня", x: "родня" },
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/i\u0307/g, "i") // ТР3: «İ» без турецкой локали даёт «i̇» — снимаем точку («DEDECİĞİM» → «dedeciğim»)
    .replace(/ё/g, "е")
    .replace(/[«»"“”().,;:!?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const MOTHER_SIDE = /(по (маме|матери|материнской)|материн|нағашы|нагашы)/;
const FATHER_SIDE = /(по (папе|отцу|отцовской)|отцовск)/;

/** Л9a (#1387): корейские частицы после слова родства («엄마가», «아버지는», «어머니께서») — слово то же. */
export const KO_PARTICLE = "(?:께서|에게|한테|이랑|랑|가|는|은|를|을|와|과|께|도|의|이|님)?";

/**
 * ТР3: турецкие окончания после слова родства — «мой» (-m, -ciğim), «наш» (-imiz) и падеж («babamın», «dedemle», «anneanneme»).
 * «-si» («его мать») и «-n» («твоя») не берём: это не родство рассказчика. Список закрытый — «dedektif» не «dede».
 */
export const TR_KIN_TAIL = "(?:cığım|ciğim|cuğum|cüğüm|m)?(?:ız|iz|uz|üz)?(?:nın|nin|ın|in|un|ün|yı|yi|ya|ye|yla|yle|la|le|dan|den|da|de|dır|dir|ı|i|a|e)?";
const TR_KIN = new Set(["annem", "anneciğim", "anam", "anacığım", "baba", "babacığım", "babaanne", "anneanne", "büyükanne", "ninem", "nineciğim", "dede", "dedeciğim", "büyükbaba"]);

/** Слова таблиц, приведённые один раз: их столько же, сколько в TERMS и словах-обращениях */
const NORM = new Map<string, string>();

function wordAt(text: string, word: string): number {
  let w = NORM.get(word);
  if (w === undefined) NORM.set(word, (w = norm(word)));
  if (!text.includes(w)) return -1; // слова нет — выражение ниже не соберём (так почти для каждого слова таблицы)
  const tail = /[가-힣]$/u.test(w) ? KO_PARTICLE : TR_KIN.has(w) ? TR_KIN_TAIL : "";
  const m = new RegExp(`(^|[^\\p{L}])(${w})${tail}(?=$|[^\\p{L}])`, "u").exec(text);
  return m ? m.index + (m[1] ?? "").length : -1;
}

/**
 * Слово родства в тексте («мать», «дед по маме», «нағашы ата», «жена, бабушка внуков») → роль. Берётся слово, которое
 * стоит раньше (при равенстве — длиннее): «жена, бабушка внуков» — жена. Не родство («сосед», «учительница») → null.
 */
export function parseKin(text: string | null | undefined): Kin | null {
  if (!text) return null;
  const t = norm(text);
  if (!t) return null;
  let best: { at: number; len: number; term: Term } | null = null;
  for (const term of TERMS) {
    const at = wordAt(t, term[0]);
    if (at < 0) continue;
    if (!best || at < best.at || (at === best.at && term[0].length > best.len)) best = { at, len: term[0].length, term };
  }
  if (!best) return null;
  const [, role, gender, side] = best.term;
  const s: KinSide | null = side ?? (MOTHER_SIDE.test(t) ? "mother" : FATHER_SIDE.test(t) ? "father" : null);
  const p = PLAIN[role];
  return { role, gender, side: s, gen: GEN[role], ru: gender ? p[gender] : p.x };
}

const TERM_WORDS = new Set(TERMS.flatMap(([w]) => norm(w).split(" ")));
const FILLER = new Set(["по", "маме", "матери", "материнской", "папе", "отцу", "отцовской", "мой", "моя", "наш", "наша", "родной", "родная", "старший", "старшая", "младший", "младшая", "покойный", "покойная"]);

/** Имя — это само слово родства («отец», «мама», «омани», «дед по маме»): у такого человека на древе пока нет имени. */
export function isKinOnlyName(name: string): boolean {
  const t = norm(name);
  if (!parseKin(t)) return false;
  return t.split(" ").every((w) => TERM_WORDS.has(w) || FILLER.has(w));
}

export function plainName(role: KinRole, gender: TreeGender | null): string {
  const p = PLAIN[role];
  return gender ? p[gender] : p.x;
}

export function kinGen(role: KinRole): number {
  return GEN[role];
}

/**
 * U3: домашние слова родства — как называет семья («хальмони», «омани», «апа», «көке»), в отличие от русских «бабушка»,
 * «мама». По ним подписываем человека без имени так, как говорит семья. Варианты корё мар — написанием пакета.
 */
const HOME = new Set(
  [
    "харабоджи", "харабай", "хальабай", "хальмони", "халмони", "хальмэ", "хальмай", "хальмани", "ата", "әже", "аже", "аппади", "аппай",
    "абоди", "апади", "әке", "аке", "мамо", "омани", "оммани", "аммони", "амани", "омони", "амони", "омай", "ана", "анам", "шеше", "апа",
    "апам", "әкем", "көке", "көкем", "коке", "кока", "күке", "нағашы ата", "нағашы әже", "нағашы апа",
  ].map(norm),
);
const PACK_SPELLING: Record<string, string> = {
  амани: "омани", омони: "омани", амони: "омани", оммани: "омани", аммони: "омани",
  апади: "аппади", аппай: "аппади", абоди: "аппади",
  халмони: "хальмони", хальмэ: "хальмони", хальмай: "хальмони", хальмани: "хальмони",
};

/** Домашнее слово родства («Амани» → «омани», «Хальмони» → «хальмони»); русское или не родство — null. */
export function homeWord(text: string | null | undefined): string | null {
  const t = norm(text ?? "");
  if (!HOME.has(t)) return null;
  return PACK_SPELLING[t] ?? t;
}

/** Все домашние слова с этой ролью и полом — их ищем в тексте глав. */
export function homeWordsFor(role: KinRole, gender: TreeGender | null): string[] {
  return [...HOME].filter((w) => {
    const k = parseKin(w);
    return k && k.role === role && (k.gender ?? null) === gender;
  });
}
