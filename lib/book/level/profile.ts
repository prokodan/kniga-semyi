// Волна 5, чат E (#548, остаток; флаг book_assembler): сверка рассказов с АНКЕТОЙ рассказчика — кодом, по facts историй.
// Анкета — то, что семья вписала сама: год и место рождения со /start (storytellers.birth_year / birth_place) и имена
// родителей, которые семья вписала или поправила на древе (family_entities.source = family). В рассказе сказано иначе —
// вопрос уходит семье в блок «Решения» на её странице. ТЕКСТ КНИГИ НЕ ПРАВИМ: семья сама поправит рассказ или анкету.
// Лучше пропустить спорное, чем тревожить семью зря (как в conflicts.ts):
//   • год рождения — только факт о рождении САМОГО рассказчика («родилась в 1949 году»): в факте нет других людей;
//   • место — только если в факте о рождении названо место и оно не «широкое» («в Казахстане» при анкете «Уштобе» — не
//     противоречие) и не совпадает ни с одним словом места из анкеты;
//   • родители — факт-человек с родством «мать» / «отец» и именем, которое не совпадает с именем из анкеты.
// Чистые функции.
import { BLOCKS } from "@/content/questions/blocks";
import type { LifeBlock, StoryFact } from "@/lib/types";
import { fold, tokens } from "../assemble/metrics";
import { HOME_WORDS, isKinWord, sameName } from "../assemble/source";
import type { ConflictSide, ConflictStory } from "./conflicts";

export interface Profile {
  birthYear: number | null;
  birthPlace: string | null;
  /** Имя мамы / папы рассказчика, которое семья вписала или поправила сама (древо); нет — не сверяем */
  mother?: string | null;
  father?: string | null;
}

export type ProfileField = "birth_year" | "birth_place" | "mother" | "father";

export interface ProfileConflict {
  field: ProfileField;
  /** Как в анкете: «1948», «Уштобе», «Анна» */
  profile: string;
  /** Как в рассказе (и где) */
  story: ConflictSide;
}

export const PROFILE_FIELD_RU: Readonly<Record<ProfileField, string>> = { birth_year: "год рождения", birth_place: "место рождения", mother: "имя мамы", father: "имя папы" };

const BORN = /^(родил|рожден|рожда)/u;
const plausible = (y: unknown): y is number => typeof y === "number" && Number.isInteger(y) && y >= 1880 && y <= 2030;
const blockTitle = (b: LifeBlock) => BLOCKS.find((x) => x.id === b)?.ru ?? b;
/** «Широкие» места: страна, край, сторона света — рядом с городом или селом из анкеты это не противоречие. */
const BROAD = /^(казахстан|ссср|союз|росси|украин|узбекистан|киргиз|кыргызстан|коре[яией]|сибир|урал|кавказ|приморь|дальн|восток|север|юг|запад|област|кра[йяею]|район|степ[ьи]|аул|село|деревн|город|посел|колхоз|совхоз|станци)/u;
const MOTHER = new Set<string>(["мать", "мама", "мамо", "мамочка", "матушка", ...HOME_WORDS.mother.filter((w) => w !== "ене")].map(fold));
const FATHER = new Set<string>(["отец", "папа", "батя", "тато", ...HOME_WORDS.father].map(fold));

const rawWords = (s: string) => s.match(/[\p{L}]+(?:-[\p{L}]+)?/gu) ?? [];

/** Факт о рождении самого рассказчика: слово «родилась / рождение» и ни одного другого человека. */
function ownBirth(fact: StoryFact): { places: string[] } | null {
  if (fact.type !== "date" && fact.type !== "event") return null;
  const words = rawWords(fact.value ?? "");
  if (!words.some((w) => BORN.test(fold(w)))) return null;
  const places: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    if (isKinWord(w)) return null; // «родилась дочь», «родился брат»
    if (i === 0 || !/^\p{Lu}/u.test(w)) continue;
    // с заглавной после предлога — место («в Уштобе», «под Талдыкорганом»); иначе — человек («родился Ербол»)
    const prev = fold(words[i - 1] ?? "");
    const afterPlace = i > 1 && /^\p{Lu}/u.test(words[i - 1] ?? "");
    if (!["в", "во", "на", "под", "из", "около", "у", "близ"].includes(prev) && !afterPlace) return null;
    // «в Талдыкорганской области», «в Приморском крае» — широкое место, с селом из анкеты не спорит
    if (BROAD.test(fold(words[i + 1] ?? "")) || /(ской|ском|ского|ская|ский|ское)$/u.test(fold(w))) continue;
    places.push(w);
  }
  return { places };
}

/** Год поля facts: число или строка из цифр («1941» — ИИ иногда отдаёт год строкой). */
const yearField = (y: unknown): number | null => {
  const n = typeof y === "string" && /^\s*\d{4}\s*$/.test(y) ? Number(y) : y;
  return plausible(n) ? n : null;
};

// U1 (баг «Решения: вопросов нет»): год словами — «сорок первый», «в сорок первом году», «тысяча девятьсот сорок
// первого». Так говорят старшие: век не называют, это 19xx. Десятки — раньше единиц («пятьдесят» ≠ «пятый»).
const TENS: readonly [RegExp, number][] = [
  [/^двадцат/u, 20],
  [/^тридцат/u, 30],
  [/^сорок/u, 40],
  [/^пят(ь)?десят|^пятидесят/u, 50],
  [/^шест(ь)?десят|^шестидесят/u, 60],
  [/^сем(ь)?десят|^семидесят/u, 70],
  [/^восем(ь)?десят|^восьмидесят/u, 80],
  [/^девяност/u, 90],
];
const UNITS: readonly [RegExp, number][] = [
  [/^перв/u, 1],
  [/^втор/u, 2],
  [/^трет/u, 3],
  [/^четв[её]рт|^четверт/u, 4],
  [/^пят/u, 5],
  [/^шест/u, 6],
  [/^седьм/u, 7],
  [/^восьм/u, 8],
  [/^девят(?!сот)/u, 9],
];

/** «сорок первый» → 1941; слов года нет — null. Только 1920–1999: так называют год без века. */
export function spokenYear(value: string): number | null {
  const words = rawWords(value).map(fold);
  for (let i = 0; i < words.length; i++) {
    const tens = TENS.find(([re]) => re.test(words[i]!))?.[1];
    if (!tens) continue;
    const next = words[i + 1] ?? "";
    const unit = TENS.some(([re]) => re.test(next)) ? undefined : UNITS.find(([re]) => re.test(next))?.[1];
    return 1900 + tens + (unit ?? 0);
  }
  return null;
}

const yearOf = (fact: StoryFact): number | null => {
  const field = yearField(fact.year);
  if (field) return field;
  const m = /(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)/.exec(fact.value ?? "");
  return m ? Number(m[1]) : spokenYear(fact.value ?? "");
};

/** Слова, без которых «голый» год — всё ещё только год: «сорок первый», «в 1941 году», «тысяча девятьсот…». */
const BARE_WORD = /^(в|во|с|году|года|год|г|тысяча|тысяч|девятьсот|одна)$/u;

/**
 * U1: «Уштобе, сорок первый.» — так начинают рассказ о себе в «Корнях»: ИИ кладёт в facts голый год без слова «родился»
 * ({ type: "date", value: "сорок первый", year: 1941 }), и ownBirth его не видел — вопрос о годе рождения не появлялся.
 * Голый год в «Корнях» считаем годом рождения, только если он рядом с годом из анкеты (расходится на 1–2 года):
 * «в тридцать седьмом привезли» (переселение родителей) при анкете 1940 — не рождение, вопроса нет.
 */
function bareYear(fact: StoryFact): number | null {
  if (fact.type !== "date") return null;
  const words = rawWords(fact.value ?? "").map(fold);
  const year = yearOf(fact);
  if (!year) return null;
  const spoken = words.every((w) => BARE_WORD.test(w) || TENS.some(([re]) => re.test(w)) || UNITS.some(([re]) => re.test(w)));
  return spoken ? year : null;
}

const placeMatches = (said: string, profilePlace: string): boolean => {
  const a = fold(said);
  return tokens(profilePlace).some((t) => t.length >= 3 && (sameName(a, t) || a.slice(0, 5) === t.slice(0, 5)));
};

/** Имя из факта-человека: слова с заглавной, кроме слов родства («мама Анна Петровна» → «Анна Петровна»). */
function nameOf(value: string): string {
  return rawWords(value)
    .filter((w) => /^\p{Lu}/u.test(w) && !isKinWord(w) && !MOTHER.has(fold(w)) && !FATHER.has(fold(w)))
    .join(" ");
}

const firstNamesDiffer = (a: string, b: string): boolean => {
  const x = tokens(a);
  const y = tokens(b);
  if (!x.length || !y.length) return false;
  return !x.some((p) => y.some((q) => sameName(p, q)));
};

/**
 * Расхождения рассказов с анкетой. По каждому полю анкеты и каждой истории — не больше одного вопроса; порядок — по
 * карте жизни. Истории без раздела пропускаем.
 */
export function profileConflicts(profile: Profile, stories: readonly ConflictStory[], max = 8): ProfileConflict[] {
  const order = BLOCKS.map((b) => b.id);
  const own = stories.filter((s): s is ConflictStory & { block: LifeBlock } => !!s.block && order.includes(s.block)).sort((a, b) => order.indexOf(a.block) - order.indexOf(b.block));
  const out: ProfileConflict[] = [];
  const seen = new Set<string>();
  const add = (field: ProfileField, inProfile: string, s: ConflictStory & { block: LifeBlock }, fact: StoryFact, value: string) => {
    const key = `${field}|${s.id}|${fold(value)}`;
    if (seen.has(key) || out.some((c) => c.field === field && fold(c.story.value) === fold(value))) return;
    seen.add(key);
    out.push({ field, profile: inProfile, story: { storyId: s.id, block: s.block, chapter: blockTitle(s.block), title: s.title?.trim() || blockTitle(s.block), said: fact.value.trim(), value } });
  };
  const mother = profile.mother?.trim();
  const father = profile.father?.trim();
  for (const s of own) {
    const facts = (s.facts ?? []).filter((f) => f?.value?.trim());
    // U1: голый год в «Корнях» — год рождения, если о рождении в рассказе прямо не сказано (первый такой факт)
    if (s.block === "roots" && plausible(profile.birthYear) && !facts.some((f) => ownBirth(f))) {
      for (const fact of facts) {
        const year = bareYear(fact);
        if (!year) continue;
        const diff = Math.abs(year - profile.birthYear);
        if (diff >= 1 && diff <= 2) add("birth_year", String(profile.birthYear), s, fact, String(year));
        if (diff <= 2) break; // совпал с анкетой или расходится — дальше голые годы в рассказе не рождение
      }
    }
    for (const fact of facts) {
      const birth = ownBirth(fact);
      if (birth) {
        const year = yearOf(fact);
        if (plausible(profile.birthYear) && year && year !== profile.birthYear) add("birth_year", String(profile.birthYear), s, fact, String(year));
        const place = profile.birthPlace?.trim();
        const narrow = birth.places.filter((p) => !BROAD.test(fold(p)));
        if (place && tokens(place).some((t) => !BROAD.test(t)) && narrow.length && !narrow.some((p) => placeMatches(p, place))) add("birth_place", place, s, fact, narrow.join(" "));
        continue;
      }
      if (fact.type !== "person") continue;
      const rel = fold(fact.relation ?? "").trim();
      const name = nameOf(fact.value);
      if (!name) continue;
      if (mother && MOTHER.has(rel) && firstNamesDiffer(name, mother)) add("mother", mother, s, fact, name);
      if (father && FATHER.has(rel) && firstNamesDiffer(name, father)) add("father", father, s, fact, name);
    }
  }
  return out.slice(0, max);
}

/** Текст для семьи — тёплый, на «вы», без слова «ошибка». */
export function profileConflictText(c: ProfileConflict): string {
  const year = c.field === "birth_year";
  return `${cap(PROFILE_FIELD_RU[c.field])}: в анкете — ${c.profile}${year ? " год" : ""}, а в рассказе «${c.story.title}» (глава «${c.story.chapter}») — ${c.story.value}${year ? " год" : ""}.`;
}

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
