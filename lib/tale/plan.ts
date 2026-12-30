// #614 «Сказка 2.0», вариант Б: план сказки и его проверка КОДОМ, без ИИ. Чистые функции без server-only и без базы —
// их видят сервер (lib/tale/index.ts), eval (eval/tales.ts), /admin и тесты.
//
// Зачем: по оценщику сюжета (#541) 9 из 21 сказок были «биографией в масках» — страницы шли по этапам жизни (детство →
// школа → работа → свадьба). План полем ответа (#523) убрал слова, но не строй. Принцип: структуру держит код, а не
// просьба в промпте. Поэтому:
//   1) шаг ИИ tale_plan (prompts/tale_plan.md) пишет только план: герои-звери, ОДНА цель, 3 препятствия, 10 шагов-страниц,
//      у каждого шага — история-опора (id истории семьи) и черта рассказчика, мораль;
//   2) checkPlan() проверяет план: опоры шагов не идут по порядку жизни (по разделам карты жизни и по годам), нет чисел
//      из жизни («N лет»), настоящих мест и дат, трудные темы не названы, каждая опора — существующая история семьи;
//   3) нарушение — один повтор плана с замечанием (planNotes); снова не прошёл — берём лучший из двух (betterPlan) и
//      ставим пометку в /admin, покупку не блокируем;
//   4) tale_v2 пишет текст строго по плану: planForText() кладёт план во вход, опора страницы = опора шага (её ставит
//      код, а не модель — неверных опор страниц не бывает).
import { hangulNamesIn, hangulOf, hardIn, humanKind, langYearSpans, realWorldExtra } from "./lang-checks";
import type { AiRouter, RunOptions } from "@/lib/ai/router";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { LIFE_BLOCKS, type BookLang, type LifeBlock } from "@/lib/types";
import { brokenWords, DIDACTIC_RETRY_MIN, didacticOutsideMoral, latinKnown, latinWords, moralPageIndex, shortKnown } from "./didactic";
import { oddKnown, oddWords } from "./word-shape";
import type { TaleStory } from "./pick";
import { TALE2_PAGES } from "./types";

export type TalePlan = AiOutput<"tale_plan">;

/** Препятствий на пути героя — ровно столько */
export const PLAN_OBSTACLES = 3;
/** Сколько символов истории видит сказочник в плане и в тексте (в тексте — только истории-опоры) */
export const PLAN_STORY_CHARS = 1200;
export const PLAN_TEXT_STORY_CHARS = 1500;
/** План годится для текста: цель есть и шагов не меньше (иначе писать не по чему — шаг плана считается неудавшимся) */
export const PLAN_MIN_STEPS = 6;

/** История семьи во входе плана: id — короткий код по порядку жизни («s1» — самая ранняя), storyId — stories.id */
export interface PlanStory {
  id: string;
  storyId: string;
  block: LifeBlock | null;
  /** Самый ранний год, названный в истории (нет — null): порядок «по годам» */
  year: number | null;
  title: string;
  text_ru: string;
}

/** Раздел карты жизни по-русски — во входе плана рядом с номером по порядку жизни */
const PART_RU: Record<LifeBlock, string> = {
  roots: "корни",
  childhood: "детство",
  youth: "школа и юность",
  work: "работа и дело жизни",
  love: "любовь и своя семья",
  hardship: "трудные времена",
  traditions: "традиции и праздники",
  legacy: "наказ потомкам",
};

const lifeRank = (b: LifeBlock | null): number | null => {
  const i = (LIFE_BLOCKS as readonly string[]).indexOf(b ?? "");
  return i === -1 ? null : i;
};

const YEAR_RE = /(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)/g;

/** Истории сказки (порядок жизни, как их отдал pickTale2Stories) → вход плана: короткие id, год, обрезанный текст. */
export function planStories(stories: readonly TaleStory[], maxChars = PLAN_STORY_CHARS): PlanStory[] {
  return stories.map((s, i) => {
    const text = (s.text_ru ?? "").trim();
    const years = (text.match(YEAR_RE) ?? []).map(Number);
    return {
      id: `s${i + 1}`,
      storyId: s.id,
      block: s.block ?? null,
      year: years.length ? Math.min(...years) : null,
      title: (s.title ?? "").trim() || "Из жизни",
      text_ru: text.length > maxChars ? `${text.slice(0, maxChars)}…` : text,
    };
  });
}

/** Вход шага tale_plan. retry — повтор: прошлый план и замечания проверки кода. */
export function planInput(
  stories: readonly PlanStory[],
  o: { gender: "f" | "m" | null; pages?: number; retry?: { plan: TalePlan; notes: string[] }; lang?: BookLang },
): AiInput<"tale_plan"> {
  return {
    gender: o.gender,
    pages: o.pages ?? TALE2_PAGES,
    stories: stories.map((s) => {
      const rank = lifeRank(s.block);
      return { id: s.id, part: rank === null ? "из жизни" : `${rank + 1} · ${PART_RU[s.block as LifeBlock]}`, title: s.title, text_ru: s.text_ru };
    }),
    ...(o.retry ? { retry: { plan: JSON.stringify(o.retry.plan).slice(0, 12_000), notes: o.retry.notes.slice(0, 12).map((n) => n.slice(0, 400)) } } : {}),
    // Л9b (#1431): язык сказки — только не ru (русский вход и ключ ai_cache прежние)
    ...(o.lang && o.lang !== "ru" ? { lang: o.lang } : {}),
  };
}

// ---------------- числа из жизни ----------------

const NUM_UNITS: Record<string, number> = {
  один: 1, одна: 1, одного: 1, одну: 1, два: 2, две: 2, двух: 2, три: 3, трех: 3, четыре: 4, четырех: 4, пять: 5, пяти: 5, шесть: 6, шести: 6,
  семь: 7, семи: 7, восемь: 8, восьми: 8, девять: 9, девяти: 9, десять: 10, десяти: 10, одиннадцать: 11, одиннадцати: 11, двенадцать: 12,
  двенадцати: 12, тринадцать: 13, тринадцати: 13, четырнадцать: 14, четырнадцати: 14, пятнадцать: 15, пятнадцати: 15, шестнадцать: 16,
  шестнадцати: 16, семнадцать: 17, семнадцати: 17, восемнадцать: 18, восемнадцати: 18, девятнадцать: 19, девятнадцати: 19,
};
const NUM_TENS: Record<string, number> = {
  двадцать: 20, двадцати: 20, тридцать: 30, тридцати: 30, сорок: 40, сорока: 40, пятьдесят: 50, пятидесяти: 50, шестьдесят: 60, шестидесяти: 60,
  семьдесят: 70, семидесяти: 70, восемьдесят: 80, восьмидесяти: 80, девяносто: 90, девяноста: 90, сто: 100, ста: 100,
};

/** Единицы срока: годы и их сказочные «маски» («тридцать пять зим» — то же число из жизни) */
const SPAN_UNITS = "лет|года|год|годов|годам|годами|зим|зимы|весен|весны|годков|годика";

/**
 * Сроки и возраст в тексте: «тридцать пять лет», «35 лет», «в семнадцать лет», «сорок зим» → число и как сказано.
 * mask — срок назван не годами, а «зимами / вёснами».
 */
export function yearSpans(text: string): { n: number; phrase: string; mask: boolean }[] {
  const out: { n: number; phrase: string; mask: boolean }[] = [];
  const t = text.toLowerCase().replace(/ё/g, "е");
  const re = new RegExp(`(?<![\\p{L}\\d])((?:\\d{1,3})|(?:[а-я]+(?:\\s+[а-я]+)?))\\s+(${SPAN_UNITS})(?![\\p{L}])`, "gu");
  for (const m of t.matchAll(re)) {
    const raw = m[1]!;
    const unit = m[2]!;
    let n = 0;
    let phrase = raw;
    if (/^\d+$/.test(raw)) n = Number(raw);
    else {
      const [a, b] = raw.split(/\s+/) as [string, string | undefined];
      if (b !== undefined && NUM_TENS[a] && NUM_UNITS[b] && NUM_UNITS[b] < 10) n = NUM_TENS[a] + NUM_UNITS[b];
      else {
        // одно числительное перед «лет»: «прошло сорок лет» (слово перед ним — не число)
        const w = b ?? a;
        n = NUM_TENS[w] ?? NUM_UNITS[w] ?? 0;
        phrase = w;
      }
    }
    if (n > 0 && n < 130) out.push({ n, phrase: `${phrase} ${unit}`, mask: /^(?:зим|вес)/.test(unit) });
  }
  return out;
}

/** Меньше — не проверяем: «три года», «два лета» совпадают случайно и в сказке на месте («три дня и три ночи») */
export const LIFE_NUMBER_MIN = 5;

/** Сроки и возраст, названные в историях семьи (годами): с ними сверяем сказочные «зимы и вёсны» */
export function lifeNumberSet(stories: readonly { text_ru: string }[]): Set<number> {
  const foreign = stories.flatMap((s) => [...s.text_ru.matchAll(FOREIGN_SPAN)].map((m) => Number(m[1])).filter((n) => n > 0 && n < 130));
  return new Set([...stories.flatMap((s) => yearSpans(s.text_ru)).filter((x) => !x.mask).map((x) => x.n), ...foreign]);
}

/**
 * Числа из жизни в тексте сказки или плана. Срок годами («сорок лет», «в семнадцать лет») от LIFE_NUMBER_MIN — всегда:
 * в сказке сроков в годах нет («долго», «много зим»). «Маска» («тридцать пять зим») — только если это число есть в
 * историях семьи; сказочное «семь зим», которого в историях нет, — не нарушение.
 */
export function lifeNumbersIn(text: string, life: ReadonlySet<number>, lang: BookLang = "ru"): string[] {
  const ru = yearSpans(text)
    .filter((x) => x.n >= LIFE_NUMBER_MIN && (!x.mask || life.has(x.n)))
    .map((x) => x.phrase);
  if (lang === "ru") return ru;
  // Л9b (#1431): сказка на языке книги — сроки и её языка: «35 years», «thirty-five years», «35 жыл», «17 жасында», «35 років», «35년»
  const own = [...[...text.matchAll(FOREIGN_SPAN)].map((m) => ({ n: Number(m[1]), phrase: m[0] })), ...(lang === "en" ? enYearSpans(text) : [])]
    .filter((x) => x.n >= LIFE_NUMBER_MIN && x.n < 130)
    .map((x) => x.phrase.trim());
  // Л11b (#1439): сроки словами kk / uk («отыз бес жыл», «тридцять п’ять років») и «маски» на языке сказки (зимы, қыс, winters, 겨울);
  // ТР3: и tr («otuz beş yıl», «kırk kış»)
  const words = langYearSpans(text, lang)
    .filter((x) => x.n >= LIFE_NUMBER_MIN && (!x.mask || life.has(x.n)))
    .map((x) => x.phrase);
  return [...new Set([...ru, ...own, ...words])];
}

const EN_UNITS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const EN_TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

/** Л9b: сроки словами по-английски — «thirty-five years», «seventeen years old», «forty winters» не ловим (маски — только по-русски). */
export function enYearSpans(text: string): { n: number; phrase: string }[] {
  const out: { n: number; phrase: string }[] = [];
  const re = /(?<![\p{L}])([a-z]+)(?:([\s-]+)([a-z]+))?\s+(years?)(?![\p{L}])/giu;
  for (const m of text.toLowerCase().matchAll(re)) {
    const [, a, sep, b, unit] = m as unknown as [string, string, string | undefined, string | undefined, string];
    if (b !== undefined && EN_TENS[a] && EN_UNITS[b] && EN_UNITS[b]! < 10) {
      out.push({ n: EN_TENS[a]! + EN_UNITS[b]!, phrase: `${a}${sep}${b} ${unit}` });
      continue;
    }
    const w = b ?? a; // одно числительное перед «years»: «waited forty years» (слово перед ним — не число)
    const n = EN_TENS[w] ?? EN_UNITS[w] ?? 0;
    if (n > 0) out.push({ n, phrase: `${w} ${unit}` });
  }
  return out;
}

// ---------------- настоящие места, даты, трудные темы, люди ----------------

/** Трудные темы, названные прямо, — в сказке и в плане их нет даже с отрицанием («никто не знал голода»). Те же основы, что SCARY в eval. */
export const TALE_HARD = /(?<![\p{L}])(?:войн|депортац|переселен|выселен|голод|умер|умир|смерт|похорон|болезн|заболел|погиб|ссылк|расстрел|арест|лагер|сирот|кров(?:ь|и|ью|ав|оточ))/iu;

/** Настоящие страны, края, города и народы — в сказочном мире их нет («широкая степь», «далёкий берег») */
export const REAL_WORLD =
  /(?<![\p{L}])(?:казахстан|росси[яиюей]|ссср|советск|коре[яиюей](?![\p{L}])|корейск|кор[её]\s+сарам|япони|кита[йяюе](?![\p{L}])|китайск|узбекистан|узбекск|киргиз|кыргыз|сибир|алта[йяюе]|урал(?:[аеу]|ом)?(?![\p{L}])|москв|алма-?ат|алмат|караганд|ташкент|владивосток|хабаровск|сахалин|дальн\p{L}+\s+восток|уштобе|кзыл-?орд|кызылорд|украин|германи|немецк|русск|казахск|европ|ази[яиюей](?![\p{L}])|амур(?:[аеу]|ом)?(?![\p{L}])|волг[аиеу](?![\p{L}])|иртыш|балхаш|арал|каспи)/iu;

const MONTHS = "январ|феврал|март|апрел|ма[яйе]|июн|июл|август|сентябр|октябр|ноябр|декабр";
/** Даты: год четырьмя цифрами, «45-го года», «9 мая», «в мае 37-го» */
const DATE_RES = [
  /(?<!\d)(?:1[89]\d\d|20[0-2]\d)(?!\d)/u,
  /(?<!\d)\d{2}-(?:го|м|й|ом)\s+год/iu,
  new RegExp(`(?<!\\d)\\d{1,2}(?:-го)?\\s+(?:${MONTHS})\\p{L}*`, "iu"),
];

/** Дата в тексте («в 1949 году», «9 мая», «45-го года») — как сказано; нет — null. */
export function dateIn(text: string): string | null {
  return DATE_RES.map((re) => text.match(re)?.[0]).find(Boolean) ?? null;
}

/** Настоящая страна, край, город или народ в тексте («корейские песни», «Сибирь») — как сказано; нет — null. */
export function realWorldIn(text: string, lang: BookLang = "ru"): string | null {
  const ru = text.match(lang === "kk" ? REAL_WORLD_KK : REAL_WORLD)?.[0] ?? null;
  // Л11b (#1439): и названия на языке сказки — «Қазақстан», «Росія», «Siberia», «시베리아»
  return lang === "ru" ? ru : (ru ?? realWorldExtra(text, lang));
}

/** Трудная тема, названная прямо, — на языке сказки (ru — TALE_HARD как раньше; kk / uk — ещё и русские основы; tr — только свои, латиница). */
export function hardThemeIn(text: string, lang: BookLang = "ru"): string | null {
  if (lang === "ru") return text.match(TALE_HARD)?.[0] ?? null;
  return hardIn(text, lang) ?? (lang === "kk" || lang === "uk" ? (text.match(TALE_HARD)?.[0] ?? null) : null);
}

/**
 * Л9b (#1431): у казахской сказки «арал» — обычное слово («остров»), а не Аральское море: eval сказок на kk 18.12 дал на нём
 * ложное «настоящее место». Остальные основы — те же (кириллица общая).
 */
const REAL_WORLD_KK = new RegExp(REAL_WORLD.source.replace("|арал|", "|"), REAL_WORLD.flags);

/** Герой-человек: во внешности (по-английски) или в поле kind (по-русски). Герои сказки — звери и сказочные существа */
// (без kid / king / queen: «a goat kid», «a bee queen» — звери)
const HUMAN_LOOK = /\b(?:boy|girl|man|woman|men|women|human|person|people|child|children|lady|gentleman|grandmother|grandfather|grandma|grandpa|peasant|farmer|villager|soldier)\b/i;
const HUMAN_KIND = /(?<![\p{L}])(?:человек|люди|мальчик|девочк|девушк|юнош|женщин|мужчин|старик|старушк|крестьян|солдат|цар[ьяе]|царевн|принц|корол)/iu;

/** Слова с большой буквы, которые не имена и не места: праздники, обращения, зачины */
const NOT_REAL = new Set(["новый", "новог", "новом", "науры", "чусок", "солла", "ханси", "пасха", "пасху", "пасхе", "рожде", "масле", "бог", "мама", "папа", "бабуш", "дедуш"]);

const KZ_FOLD: Record<string, string> = { ә: "а", ғ: "г", қ: "к", ң: "н", ө: "о", ұ: "у", ү: "у", һ: "х", і: "и", Ә: "А", Ғ: "Г", Қ: "К", Ң: "Н", Ө: "О", Ұ: "У", Ү: "У", Һ: "Х", І: "И" };
const foldKz = (s: string) => s.replace(/[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/g, (c) => KZ_FOLD[c] ?? c);
const sentences = (s: string) => s.split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean);
const stem = (w: string) => foldKz(w).toLowerCase().replace(/ё/g, "е").slice(0, 5);

/**
 * Настоящее ли имя в русском тексте сказки: по основе, как раньше, или (Л8b, #1388) по ключу имени истории не по-русски.
 * Имена героев и разрешённые (посвящение) по ключу не ловим: «Харольд»-ёжик из плана — не нарушение.
 */
function realName(real: ReadonlySet<string>, foreign: ReadonlySet<string>, own: readonly string[]): (w: string) => boolean {
  if (!foreign.size) return (w) => real.has(stem(w));
  const ownKeys = new Set(own.flatMap((n) => n.split(/[\s-]+/)).map(nameKey).filter(Boolean));
  return (w) => {
    if (real.has(stem(w))) return true;
    const k = nameKey(w);
    return Boolean(k && foreign.has(k) && !ownKeys.has(k));
  };
}

/** Имена собственные в середине фраз (с большой буквы): так в историях выглядят настоящие имена и места. */
export function properNouns(text: string): string[] {
  const out: string[] = [];
  for (const sent of sentences(text)) {
    const tokens = sent.split(/\s+/).slice(1);
    tokens.forEach((raw, i) => {
      const prev = tokens[i - 1] ?? "";
      // после «— » и «: «» начинается прямая речь — там большая буква не имя
      if (/[—:«"„]$/.test(prev) || /^[«"„—]/.test(raw)) return;
      const w = foldKz(raw.replace(/^[«"„(—-]+|[»"“).,!?…:;—-]+$/g, ""));
      if (/^[А-ЯЁ][а-яё-]{2,}$/.test(w)) out.push(w);
    });
  }
  return out;
}

/** Прилагательное от названия места: «Алтайском», «Покровская» */
const PLACE_ADJ = /^[А-ЯЁ][а-яё-]*ск(?:ий|ого|ому|им|ом|ая|ой|ую|ою|ое|ие|их|ими)$/u;

/**
 * #674: прилагательные от мест из историй — «на широком Алтайском лугу», когда в истории «с Алтая». По первым пяти буквам
 * (stem) они не совпадают. Сверяем основу места без окончания, от четырёх букв: «Покровка» → «Покровская», «Караганда» → «Карагандинская».
 */
function placeAdjectives(words: readonly string[], stories: readonly { title: string; text_ru: string }[]): string[] {
  const adjectives = words.filter((w) => PLACE_ADJ.test(w));
  if (!adjectives.length) return [];
  const low = (w: string) => w.toLowerCase().replace(/ё/g, "е");
  const bases = stories
    .flatMap((s) => properNouns(`${s.title}. ${s.text_ru}`))
    .map((w) => low(w).replace(/[аеиоуыэюяйь]+$/u, "").replace(/([бвгджзлмнпрстфхцчшщ])к$/u, "$1"))
    .filter((b) => b.length >= 4);
  return adjectives.filter((w) => bases.some((b) => low(w).startsWith(b)));
}

// ---------------- имена и сроки историй на другом языке (Л8b, #1388) ----------------
// Сказка пишется по-русски (шаг tale / tale_v2 / tale_plan), а история книги без русского — на языке рассказа (Л6a):
// «Harold» в английской истории и «Гарольд» в сказке — одно имя, «35 years» и «35 жыл» — тот же срок. Сверка имён — по
// согласному скелету (латиница и кириллица в общей записи), сроки — с единицами пяти языков. У историй по-русски ничего
// не меняется: латинских имён и чужих единиц в них нет.

const CYR_LAT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ґ: "g", д: "d", е: "e", ё: "e", є: "e", ж: "j", з: "z", и: "i", і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "g", ц: "s", ч: "s", ш: "s", щ: "s", ъ: "", ы: "i", ь: "", э: "e", ю: "u", я: "a",
};

/** ТР3: турецкие буквы → общая латиница ключа («Ayşe» → «ayshe», «Çiğdem» → «chigdem»); «İ» → «i̇» без точки снимает фильтр букв. */
const TR_LAT: Record<string, string> = { ç: "ch", ğ: "g", ı: "i", ö: "o", ş: "sh", ü: "u" };

/**
 * Ключ имени для сверки через письменность: латиница и кириллица → общая запись → первая буква (гласная — «*») и первые
 * три согласных без повторов. «Harold» и «Гарольд» → «grld», «Smith» и «Смит» → «smt», «John» и «Джон» → «jn» (s и z, g и h — одна буква).
 * Меньше двух согласных — null (короткие имена совпадают случайно).
 */
export function nameKey(word: string): string | null {
  let w = foldKz(word).toLowerCase().replace(/[^\p{L}]/gu, "");
  w = [...w].map((c) => CYR_LAT[c] ?? TR_LAT[c] ?? c).join("");
  w = w
    .replace(/dzh|dj|zh|dg(?=[eiy])/g, "j")
    .replace(/th/g, "t")
    .replace(/ph/g, "f")
    .replace(/kh/g, "g")
    .replace(/sh|ch|ts|tz/g, "s")
    .replace(/ck|q|c(?=[aouklrt]|$)/g, "k")
    .replace(/c/g, "s")
    .replace(/(?<=[aeiou])h(?![aeiou])/g, "")
    .replace(/h/g, "g")
    .replace(/x/g, "ks")
    .replace(/w/g, "v")
    .replace(/y/g, "i")
    .replace(/z/g, "s");
  if (!w) return null;
  const first = /[aeiou]/.test(w[0]!) ? "*" : w[0]!;
  const cons = [...w.slice(1)].filter((c) => !/[aeiou]/.test(c)).filter((c, i, a) => i === 0 || a[i - 1] !== c);
  const key = first === "*" ? cons : cons[0] === first ? cons.slice(1) : cons;
  const out = (first + key.slice(0, 3).join("")).replace(/^\*/, "*");
  return out.replace("*", "").length >= 2 ? out : null;
}

/** Имена латиницей в середине фраз (история на en / латиницей) — как properNouns, но для латиницы. */
function latinProperNouns(text: string): string[] {
  const out: string[] = [];
  for (const sent of sentences(text)) {
    sent.split(/\s+/).slice(1).forEach((raw) => {
      const w = raw.replace(/^[«"„(—-]+|[»"“).,!?…:;—'’s-]+$/g, "");
      if (/^[A-Z][a-z]{2,}$/.test(w)) out.push(w);
    });
  }
  return out;
}

/** ТР3: турецкие буквы — по ним узнаём историю / сказку на tr. */
const TR_LETTERS = /[çğıöşüÇĞİÖŞÜ]/;

/**
 * ТР3: имена латиницей с турецкими буквами в середине фраз («Ayşe», «İsmail»); окончание после апострофа отрезаем
 * («Ahmet'in» → «Ahmet»). Регистр первой буквы — по турецким правилам (İ / I).
 */
function trProperNouns(text: string): string[] {
  const out: string[] = [];
  for (const sent of sentences(text)) {
    sent.split(/\s+/).slice(1).forEach((raw) => {
      const w = raw.replace(/^[«"„(—-]+/, "").replace(/['’]\p{L}*/u, "").replace(/[»"“).,!?…:;—-]+$/, "");
      if (/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}$/.test(w)) out.push(w);
    });
  }
  return out;
}

/** Ключи имён историй не по-русски: латиница (en), турецкая латиница (tr, ТР3) и кириллица kk / uk — для сверки русской сказки (nameKey). */
export function foreignNameKeys(stories: readonly { title: string; text_ru: string }[]): Set<string> {
  const keys = stories.flatMap((s) => {
    const text = `${s.title}. ${s.text_ru}`;
    const latin = latinProperNouns(text);
    // история по-казахски / по-украински: свои буквы — её имена тоже сверяем ключом (Сейітқали ↔ Сейткали)
    const own = /[әғқңөұүһіїєґ]/i.test(text) ? properNouns(text.replace(/[ІЇЄҐ]/g, (c) => ({ І: "И", Ї: "И", Є: "Е", Ґ: "Г" })[c] ?? c)) : [];
    // ТР3: история по-турецки — имена с ç ğ ı İ ö ş ü («Ayşe»), которых нет в латинице en
    const tr = TR_LETTERS.test(text) ? trProperNouns(text) : [];
    return [...latin, ...own, ...tr];
  });
  return new Set(keys.map(nameKey).filter((k): k is string => Boolean(k)));
}

// ---------------- сказка на языке книги (Л9b, #1431) ----------------
// Сказка у книги без русского пишется на основном языке книги (решение Данила 18.12). Проверки имён и сроков — по языку
// сказки: имена латиницей (en), украинские буквы (uk), казахские (kk — как раньше, через foldKz); у корейского больших букв
// нет — имена хангылем код не ловит (только сроки «35년» и даты). Русская сказка — ровно как раньше (lang = "ru").

const UK_FOLD: Record<string, string> = { І: "И", Ї: "И", Є: "Е", Ґ: "Г", і: "и", ї: "и", є: "е", ґ: "г", "’": "", "'": "" };
const ukFold = (s: string) => s.replace(/[ІЇЄҐіїєґ’']/g, (c) => UK_FOLD[c] ?? c);

/** Имена собственные в середине фраз — на языке текста. */
export function nounsIn(text: string, lang: BookLang = "ru"): string[] {
  if (lang === "en") return latinProperNouns(text);
  if (lang === "ko") return [];
  if (lang === "uk") return properNouns(ukFold(text));
  if (lang === "tr") return trProperNouns(text); // ТР3: латиница с турецкими буквами
  return properNouns(text);
}

/**
 * Проверка «настоящее ли имя» для текста на языке lang: ru — как раньше (realName). Иначе — по основе и по ключу имени
 * (nameKey) любой письменности историй: «Harold» в истории и «Harold» / «Гарольд» в сказке — одно имя.
 */
function realNameFor(lang: BookLang, stories: readonly { title: string; text_ru: string }[], own: readonly string[]): (w: string) => boolean {
  const real = new Set(stories.flatMap((s) => properNouns(`${s.title}. ${s.text_ru}`)).map(stem));
  const foreign = foreignNameKeys(stories);
  if (lang === "ru") return realName(real, foreign, own);
  const cyr = stories.flatMap((s) => properNouns(`${s.title}. ${s.text_ru}`)).map(nameKey).filter((k): k is string => Boolean(k));
  return realName(real, new Set([...foreign, ...cyr]), own);
}

/** Л11b (#1439): имена и места историй (с большой буквы, кириллицей) — их хангыльные формы ищем в корейской сказке. */
function storyProperNouns(stories: readonly { title: string; text_ru: string }[]): string[] {
  return [...new Set(stories.flatMap((s) => properNouns(`${s.title}. ${s.text_ru}`)))];
}

/** Сроки «35 years», «35 жыл», «17 жасында», «35 років», «35 yıl» — для сверки сказки с историей на языке рассказа. */
const FOREIGN_SPAN = /(?<![\p{L}\d])(\d{1,3})\s*(?:-|–)?\s*(?:years?|yrs?|жыл\p{L}*|жас\p{L}*|років|роки|рік|살|년|yıl\p{L}*|yaş\p{L}*|sene\p{L}*)(?![\p{L}])/giu; // ТР3: + tr «35 yıl», «17 yaşında», «40 sene»

// ---------------- порядок жизни ----------------

/** τ-b Кендалла между номером шага и местом опоры в жизни: 1 — строго по порядку жизни, 0 — порядка нет. */
export function kendallTauB(values: readonly number[]): number {
  let conc = 0;
  let disc = 0;
  let ties = 0;
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      if (values[i] === values[j]) ties++;
      else if (values[j]! > values[i]!) conc++;
      else disc++;
    }
  }
  const pairs = (values.length * (values.length - 1)) / 2;
  const den = Math.sqrt(pairs * (pairs - ties));
  return den ? (conc - disc) / den : 0;
}

/** Опоры в целом идут по порядку жизни: τ-b от этого значения (случайный порядок 9 опор даёт ≥ 0,6 реже чем в 2 % случаев) */
export const LIFE_ORDER_TAU = 0.6;
/** Подряд «вперёд по жизни»: шаги с неубывающим местом, которые проходят столько разных этапов (детство → юность → работа → семья)… */
export const LIFE_RUN_STAGES = 4;
/** …или столько шагов подряд через три разных этапа */
export const LIFE_RUN_STEPS = 5;
/** Меньше опор или этапов — порядок не судим (у семьи один-два раздела: идти «по этапам» не по чему) */
const LIFE_MIN_ANCHORS = 5;
const LIFE_MIN_STAGES = 3;

export interface LifeOrderIssue {
  /** tau — опоры в целом идут по порядку жизни; run — несколько шагов подряд идут вперёд по этапам */
  kind: "tau" | "run";
  /** Шаги (с 1), которые идут по порядку жизни */
  steps: number[];
  tau: number;
}

/**
 * Идут ли опоры шагов «по порядку жизни». seq — шаги с опорой по порядку плана: step — номер шага, v — место опоры в жизни
 * (номер раздела карты жизни или год). Нарушение: τ-b ≥ LIFE_ORDER_TAU, или отрезок шагов подряд с неубывающим местом,
 * который проходит ≥ 4 разных этапа (или ≥ 5 шагов через 3 этапа). null — порядка жизни нет (или судить не по чему).
 */
export function lifeOrderIssue(seq: readonly { step: number; v: number }[]): LifeOrderIssue | null {
  if (seq.length < LIFE_MIN_ANCHORS || new Set(seq.map((x) => x.v)).size < LIFE_MIN_STAGES) return null;
  const tau = kendallTauB(seq.map((x) => x.v));
  let i = 0;
  while (i < seq.length) {
    let j = i;
    while (j + 1 < seq.length && seq[j + 1]!.v >= seq[j]!.v) j++;
    const run = seq.slice(i, j + 1);
    const stages = new Set(run.map((x) => x.v)).size;
    if (stages >= LIFE_RUN_STAGES || (run.length >= LIFE_RUN_STEPS && stages >= LIFE_MIN_STAGES)) return { kind: "run", steps: run.map((x) => x.step), tau };
    i = j + 1;
  }
  if (tau >= LIFE_ORDER_TAU) return { kind: "tau", steps: seq.map((x) => x.step), tau };
  return null;
}

// ---------------- проверка плана ----------------

export type PlanViolationCode =
  | "shape" // нет цели, не три препятствия, не десять шагов, нет героев или морали
  | "anchor" // у шага нет истории-опоры или такой истории нет у семьи
  | "reuse" // одна история — опора слишком многих шагов
  | "life_order" // опоры идут по порядку жизни (разделы или годы)
  | "life_number" // число из жизни («N лет»)
  | "date" // год или дата
  | "real" // настоящее имя, место или народ
  | "hard" // трудная тема названа прямо
  | "people"; // герой — человек

export interface PlanViolation {
  code: PlanViolationCode;
  /** Шаги плана (с 1), к которым относится замечание; пусто — к плану целиком */
  steps: number[];
  message: string;
}

export interface PlanCheck {
  ok: boolean;
  violations: PlanViolation[];
  /** id истории-опоры каждого шага (PlanStory.id) или null */
  anchors: (string | null)[];
  /** τ-b опор по разделам жизни и по годам; null — судить не по чему */
  tau: { sections: number | null; years: number | null };
}

/** Сколько шагов может опираться на одну историю: при 12 историях — 2, при трёх — 3 (иначе сюжет ходит по кругу) */
export function maxAnchorReuse(stories: number, pages = TALE2_PAGES): number {
  return Math.max(2, Math.ceil((pages - 1) / Math.max(stories, 1)));
}

const STAGE_RU = (s: PlanStory) => (s.block ? PART_RU[s.block] : "из жизни");

/**
 * Проверка плана кодом, без ИИ. Нарушение — повод для одного повтора плана с замечанием; после повтора сказка пишется
 * по лучшему из двух планов. Проверку не ослабляем под модель: цель ≥ 90 % планов добиваемся промптом prompts/tale_plan.md.
 */
export function checkPlan(plan: TalePlan, ctx: { stories: readonly PlanStory[]; pages?: number; lang?: BookLang }): PlanCheck {
  const pages = ctx.pages ?? TALE2_PAGES;
  const lang = ctx.lang ?? "ru";
  const v: PlanViolation[] = [];
  const byId = new Map(ctx.stories.map((s) => [s.id.toLowerCase(), s]));
  const steps = plan.steps;
  const last = steps.length;

  // --- форма: одна цель, три препятствия, десять шагов, герои, мораль
  if (!plan.goal.trim()) v.push({ code: "shape", steps: [], message: "нет цели героя (goal): у сказки ОДНА цель, названная на первой странице" });
  if (plan.obstacles.filter((o) => o.trim()).length !== PLAN_OBSTACLES) {
    v.push({ code: "shape", steps: [], message: `препятствий ${plan.obstacles.filter((o) => o.trim()).length}, нужно ровно ${PLAN_OBSTACLES}` });
  }
  if (steps.length !== pages) v.push({ code: "shape", steps: [], message: `шагов ${steps.length}, нужно ровно ${pages} — по одному на страницу` });
  const heroes = plan.heroes.filter((h) => h.name.trim());
  if (heroes.length < 2 || heroes.length > 6) v.push({ code: "shape", steps: [], message: `героев ${heroes.length}, нужно от 2 до 6 — одни и те же на всех страницах` });
  if (!plan.moral.trim()) v.push({ code: "shape", steps: [], message: "нет морали (moral)" });
  for (let k = 1; k <= Math.min(plan.obstacles.length, PLAN_OBSTACLES); k++) {
    if (!steps.some((s) => s.obstacle === k)) v.push({ code: "shape", steps: [], message: `препятствие ${k} не преодолевает ни один шаг (поле obstacle шага)` });
  }

  // --- опоры: существующая история семьи у каждого шага, кроме последнего (сегодняшний день)
  const anchors = steps.map((s) => (s.story ? (byId.get(s.story.trim().toLowerCase()) ?? null) : null));
  steps.forEach((s, i) => {
    const n = i + 1;
    if (s.story && !anchors[i]) v.push({ code: "anchor", steps: [n], message: `шаг ${n}: опора «${s.story}» — такой истории у семьи нет (id только из списка stories)` });
    else if (!s.story && n !== last) v.push({ code: "anchor", steps: [n], message: `шаг ${n}: нет истории-опоры (без опоры — только последний шаг)` });
    if (anchors[i] && !s.trait.trim()) v.push({ code: "anchor", steps: [n], message: `шаг ${n}: не названа черта характера или ценность рассказчика (trait), которую показывает история ${anchors[i]!.id}` });
  });
  const reuse = new Map<string, number[]>();
  anchors.forEach((a, i) => a && reuse.set(a.id, [...(reuse.get(a.id) ?? []), i + 1]));
  const maxReuse = maxAnchorReuse(ctx.stories.length, pages);
  for (const [id, at] of reuse) {
    if (at.length > maxReuse) v.push({ code: "reuse", steps: at, message: `история ${id} — опора ${at.length} шагов (${at.join(", ")}); не больше ${maxReuse}: возьми другие истории` });
  }

  // --- порядок жизни: по разделам карты жизни и по годам (последний шаг — сегодняшний день — не считаем)
  const anchored = anchors.map((a, i) => ({ a, step: i + 1 })).filter((x): x is { a: PlanStory; step: number } => x.a !== null && x.step !== last);
  const bySection = anchored.flatMap((x) => (lifeRank(x.a.block) === null ? [] : [{ step: x.step, v: lifeRank(x.a.block)! }]));
  const byYear = anchored.flatMap((x) => (x.a.year === null ? [] : [{ step: x.step, v: x.a.year }]));
  const sectionIssue = lifeOrderIssue(bySection);
  const yearIssue = sectionIssue ? null : lifeOrderIssue(byYear);
  const describe = (issue: LifeOrderIssue, what: (s: PlanStory) => string) => {
    const path = issue.steps.map((n) => what(anchors[n - 1]!)).filter((x, i, a) => i === 0 || a[i - 1] !== x);
    return issue.kind === "run"
      ? `шаги ${issue.steps.join(", ")} идут по порядку жизни: ${path.join(" → ")}. Это биография, а не сказка: переставь опоры или возьми другие истории — соседние шаги из разных разделов и не по возрастанию`
      : `опоры шагов в целом идут по порядку жизни (${path.join(" → ")}). Начни с истории из середины или конца жизни, ранние истории поставь в середину и ближе к концу`;
  };
  if (sectionIssue) v.push({ code: "life_order", steps: sectionIssue.steps, message: describe(sectionIssue, STAGE_RU) });
  if (yearIssue) v.push({ code: "life_order", steps: yearIssue.steps, message: describe(yearIssue, (s) => String(s.year)) });

  // --- слова плана: числа из жизни, даты, настоящие места и имена, трудные темы
  const life = lifeNumberSet(ctx.stories);
  const heroStems = new Set(heroes.flatMap((h) => h.name.split(/[\s-]+/)).filter(Boolean).map(stem));
  const isReal = realNameFor(lang, ctx.stories, heroes.map((h) => h.name));
  // Л9b: у плана сказки не по-русски имена героев и мораль — на языке сказки, остальные поля — по-русски (prompts/tale_plan.<lang>.md)
  const planNouns = (text: string) => (lang === "ru" ? properNouns(text) : [...new Set([...properNouns(text), ...nounsIn(text, lang)])]);
  const storyNames = lang === "ko" ? storyProperNouns(ctx.stories) : [];
  const fields: { label: string; step: number | null; text: string }[] = [
    { label: "мир", step: null, text: plan.world },
    { label: "цель", step: null, text: plan.goal },
    { label: "мораль", step: null, text: plan.moral },
    ...plan.obstacles.map((o, i) => ({ label: `препятствие ${i + 1}`, step: null, text: o })),
    ...heroes.map((h) => ({ label: `герой «${h.name}»`, step: null, text: `${h.name}. ${h.kind}. ${h.standsFor}` })),
    ...steps.map((s, i) => ({ label: `шаг ${i + 1}`, step: i + 1, text: `${s.what} ${s.trait}` })),
  ];
  for (const f of fields) {
    const at = f.step === null ? [] : [f.step];
    for (const phrase of lifeNumbersIn(f.text, life, lang)) v.push({ code: "life_number", steps: at, message: `${f.label}: число из жизни «${phrase}» — в сказке сроков и возраста нет («долго», «много зим»)` });
    const date = dateIn(f.text);
    if (date) v.push({ code: "date", steps: at, message: `${f.label}: дата «${date}» — в сказке дат нет («давным-давно», «однажды весной»)` });
    const world = realWorldIn(f.text, lang);
    const names = [...new Set(planNouns(f.text).filter((w) => isReal(w) && !heroStems.has(stem(w)) && !NOT_REAL.has(stem(w))))];
    if (lang === "ko") names.push(...hangulNamesIn(f.text, storyNames, heroes.map((h) => h.name))); // Л11b (#1439): имена хангылем
    if (world || names.length) {
      v.push({ code: "real", steps: at, message: `${f.label}: настоящее имя, место или народ — «${[world, ...names].filter(Boolean).join("», «")}». Мир сказочный: «широкая степь», «далёкий берег»` });
    }
    const hard = hardThemeIn(f.text, lang);
    if (hard) v.push({ code: "hard", steps: at, message: `${f.label}: трудная тема названа прямо («${hard}…») — только мягкая метафора пути, и без отрицаний («никто не знал…»)` });
  }
  for (const h of heroes) {
    if (HUMAN_LOOK.test(h.look) || HUMAN_KIND.test(h.kind) || (lang !== "ru" && humanKind(h.kind, lang))) v.push({ code: "people", steps: [], message: `герой «${h.name}» — человек. Герои сказки — животные или сказочные существа` });
    if (!h.look.trim() || /[а-яё]/i.test(h.look)) v.push({ code: "shape", steps: [], message: `герой «${h.name}»: внешность (look) — одной фразой по-английски` });
  }

  return {
    ok: v.length === 0,
    violations: v,
    anchors: anchors.map((a) => a?.id ?? null),
    tau: { sections: bySection.length >= 2 ? kendallTauB(bySection.map((x) => x.v)) : null, years: byYear.length >= 2 ? kendallTauB(byYear.map((x) => x.v)) : null },
  };
}

/** Замечания для повтора плана: по одному на нарушение, без повторов, не больше десяти. */
export function planNotes(check: PlanCheck): string[] {
  return [...new Set(check.violations.map((x) => x.message))].slice(0, 10);
}

/** По плану можно писать текст: цель есть, шагов хватает. */
export function planUsable(plan: TalePlan | null | undefined): plan is TalePlan {
  return Boolean(plan && plan.goal.trim() && plan.steps.filter((s) => s.what.trim()).length >= PLAN_MIN_STEPS);
}

export interface PlanAttempt {
  plan: TalePlan;
  check: PlanCheck;
}

/**
 * Лучший из планов: тот, что прошёл проверку; иначе тот, по которому можно писать и у которого меньше нарушений; при
 * равенстве — более поздний (он написан уже с замечанием). Писать не по чему — null.
 */
export function betterPlan(attempts: readonly PlanAttempt[]): { attempt: PlanAttempt; index: number } | null {
  let best: { attempt: PlanAttempt; index: number } | null = null;
  attempts.forEach((attempt, index) => {
    if (!planUsable(attempt.plan)) return;
    if (!best || attempt.check.violations.length <= best.attempt.check.violations.length) best = { attempt, index };
  });
  return best;
}

// ---------------- план → вход текста ----------------

export interface PlanForText {
  /** Поле plan входа tale_v2 */
  plan: NonNullable<AiInput<"tale_v2">["plan"]>;
  /** Истории-опоры (порядок жизни) — поле stories входа tale_v2; source шага — номер в этом списке */
  stories: { title: string; text_ru: string }[];
  /** Сколько страниц просим: по числу шагов плана */
  pages: number;
  /** История-опора каждой страницы (null — без опоры) */
  anchors: (PlanStory | null)[];
}

/**
 * План → вход шага tale_v2: текст пишется строго по плану, страница i = шаг i. Во вход идут только истории-опоры: модель
 * не видит жизнь целиком и по порядку — пересказать её «по главам» не из чего. texts — полные истории (для текста берём
 * больше символов, чем для плана).
 */
export function planForText(plan: TalePlan, stories: readonly PlanStory[], texts?: ReadonlyMap<string, string>, maxChars = PLAN_TEXT_STORY_CHARS): PlanForText {
  const byId = new Map(stories.map((s) => [s.id.toLowerCase(), s]));
  const steps = plan.steps.filter((s) => s.what.trim()).slice(0, 12);
  const anchors = steps.map((s) => (s.story ? (byId.get(s.story.trim().toLowerCase()) ?? null) : null));
  const used = stories.filter((s) => anchors.some((a) => a?.id === s.id));
  const obstacles = plan.obstacles.map((o) => o.trim()).filter(Boolean).slice(0, 6);
  const clip = (t: string) => (t.length > maxChars ? `${t.slice(0, maxChars)}…` : t);
  return {
    plan: {
      world: plan.world.trim(),
      goal: plan.goal.trim(),
      obstacles,
      moral: plan.moral.trim(),
      heroes: plan.heroes
        .filter((h) => h.name.trim())
        .slice(0, 6)
        .map((h) => ({ name: h.name.trim(), standsFor: h.standsFor.trim(), look: h.look.trim() })),
      steps: steps.map((s, i) => ({
        what: s.what.trim(),
        obstacle: s.obstacle !== null && s.obstacle >= 1 && s.obstacle <= obstacles.length ? s.obstacle : null,
        trait: s.trait.trim(),
        source: anchors[i] ? used.indexOf(anchors[i]!) + 1 : null,
      })),
    },
    stories: used.map((s) => ({ title: s.title, text_ru: clip((texts?.get(s.id) ?? s.text_ru).trim()) })),
    pages: Math.min(12, Math.max(6, steps.length)),
    anchors,
  };
}

/** Что из плана хранит строка сказки и показывает /admin: план, результат проверки, обе попытки, истории-опоры. */
export interface StoredPlan {
  /** План, по которому написан текст */
  plan: TalePlan;
  check: PlanCheck;
  /** Прошёл проверку кода (с первой попытки или после повтора) */
  passed: boolean;
  /** Был повтор плана с замечанием */
  retried: boolean;
  /** Номер выбранной попытки (с 1) и все попытки: нарушения каждой */
  chosen: number;
  attempts: { violations: PlanViolation[]; model?: string | null }[];
  /** Истории входа плана: код, id истории семьи, заголовок, раздел */
  stories: { id: string; storyId: string; title: string; block: LifeBlock | null }[];
}

export function storedPlan(attempts: readonly (PlanAttempt & { model?: string | null })[], stories: readonly PlanStory[]): StoredPlan | null {
  const best = betterPlan(attempts);
  if (!best) return null;
  return {
    plan: best.attempt.plan,
    check: best.attempt.check,
    passed: best.attempt.check.ok,
    retried: attempts.length > 1,
    chosen: best.index + 1,
    attempts: attempts.map((a) => ({ violations: a.check.violations, ...(a.model !== undefined ? { model: a.model } : {}) })),
    stories: stories.map((s) => ({ id: s.id, storyId: s.storyId, title: s.title, block: s.block })),
  };
}

// ---------------- проверка текста сказки ----------------

export interface TextViolation {
  // #652: didactic — назидательные фразы вне страницы морали (от порога DIDACTIC_RETRY_MIN), latin — слово латиницей (опечатка модели)
  // #674: broken — обрывок («ле птицами») или сломанное слово («Тогд», «ухвапился»: lib/tale/word-shape.ts)
  code: "life_number" | "date" | "real" | "hard" | "didactic" | "latin" | "broken";
  /** Страница (с 1); 0 — название сказки */
  page: number;
  message: string;
}

/**
 * Проверка текста сказки кодом, без ИИ, — то же, что у плана, но по страницам: числа из жизни («сорок лет»), годы и даты,
 * настоящие имена, места и народы (из историй семьи и из списка REAL_WORLD), трудные темы, названные прямо. Имя
 * рассказчика и внуков (allowed) — только на последней странице, в разгадке. Нарушение — один повтор текста с замечанием
 * (как у плана); снова не прошёл — берём текст с меньшим числом нарушений, сказку не блокируем.
 * #652: язык — «показывать делом, а не выводом». Назидательные фразы (lib/tale/didactic.ts: «Упорный труд победил все
 * невзгоды», «Верный друг всегда рядом», «Так Барсучок научил всех…») считаются по всем страницам, кроме предпоследней —
 * страницы морали; набралось DIDACTIC_RETRY_MIN и больше — нарушение на каждой такой странице (одна фраза на сказку —
 * не повод для повтора: шаблоны не безошибочны, а повтор стоит семье ещё одного шага). Слово латиницей («mechanism») —
 * опечатка модели, нарушение всегда.
 */
export function checkText(
  pages: readonly string[],
  ctx: { stories: readonly { title: string; text_ru: string }[]; heroes: readonly { name: string }[]; allowed?: readonly string[]; lang?: BookLang; title?: string },
): TextViolation[] {
  const v: TextViolation[] = [];
  const lang = ctx.lang ?? "ru";
  const life = lifeNumberSet(ctx.stories);
  const names = (list: readonly string[]) => new Set(list.flatMap((n) => n.split(/[\s-]+/)).filter(Boolean).map(stem));
  const heroStems = names(ctx.heroes.map((h) => h.name));
  const allowed = names(ctx.allowed ?? []);
  const isReal = realNameFor(lang, ctx.stories, [...ctx.heroes.map((h) => h.name), ...(ctx.allowed ?? [])]);
  const storyNames = lang === "ko" ? storyProperNouns(ctx.stories) : [];
  // #674: непривычные слова самой семьи (из историй, имён героев и внуков) — не сломанные
  const odd = lang === "ru" ? oddKnown([...ctx.stories.flatMap((s) => [s.title, s.text_ru]), ...ctx.heroes.map((h) => h.name), ...(ctx.allowed ?? [])]) : new Set<string>();
  const brokenIn = (text: string) => (lang === "ru" ? [...brokenWords(text, shortKnown(ctx.stories)), ...oddWords(text, odd)] : []);
  // #674: и название — «Праздничный пирог на Алтае»; страница 0, при повторе модель называет сказку заново
  if (ctx.title) {
    const world = realWorldIn(ctx.title, lang);
    if (world) v.push({ code: "real", page: 0, message: `название: настоящее место или народ — «${world}». Назови сказку иначе, мир сказочный` });
    const broken = brokenIn(ctx.title);
    if (broken.length) v.push({ code: "broken", page: 0, message: `название: сломанное слово — «${broken.join("», «")}». Назови сказку иначе` });
  }
  pages.forEach((text, i) => {
    const page = i + 1;
    const last = i === pages.length - 1;
    for (const phrase of lifeNumbersIn(text, life, lang)) v.push({ code: "life_number", page, message: `стр. ${page}: число из жизни «${phrase}» — в сказке сроков и возраста нет («долго», «много дней»)` });
    const date = dateIn(text);
    if (date) v.push({ code: "date", page, message: `стр. ${page}: дата «${date}» — в сказке дат нет («давным-давно», «однажды весной»)` });
    const world = realWorldIn(text, lang);
    const found = [...new Set(nounsIn(text, lang).filter((w) => isReal(w) && !heroStems.has(stem(w)) && !NOT_REAL.has(stem(w)) && !(last && allowed.has(stem(w)))))];
    if (lang === "ru" && !world) found.push(...placeAdjectives(nounsIn(text), ctx.stories).filter((w) => !found.includes(w) && !heroStems.has(stem(w))));
    // Л11b (#1439): у корейской сказки больших букв нет — имена из историй ищем хангылем («빅토르», «안나»)
    if (lang === "ko") found.push(...hangulNamesIn(text, storyNames, [...ctx.heroes.map((h) => h.name), ...(last ? (ctx.allowed ?? []).map((a) => hangulOf(a.split(/\s+/)[0] ?? "") ?? a) : [])]));
    if (world || found.length) {
      v.push({ code: "real", page, message: `стр. ${page}: настоящее имя, место или народ — «${[world, ...found].filter(Boolean).join("», «")}». В сказке их нет: герои — только из плана, мир сказочный` });
    }
    const hard = hardThemeIn(text, lang);
    if (hard) v.push({ code: "hard", page, message: `стр. ${page}: трудная тема названа прямо («${hard}…») — только мягкая метафора, и без отрицаний` });
    // слово латиницей — опечатка у сказки кириллицей и хангылем; у английской и турецкой (ТР3) сказки латиница — её письмо
    const latin = lang === "en" || lang === "tr" ? [] : latinWords(text, latinKnown(ctx.stories));
    if (latin.length) v.push({ code: "latin", page, message: `стр. ${page}: слово латиницей — «${latin.join("», «")}». Это опечатка: напиши его по-русски` });
    // #674: обрывок слова — только у русской сказки (список коротких слов — русский)
    const broken = brokenIn(text);
    if (broken.length) v.push({ code: "broken", page, message: `стр. ${page}: сломанное слово — «${broken.join("», «")}». Это опечатка: напиши слово правильно или замени другим` });
  });
  const didactic = didacticOutsideMoral(pages, lang);
  if (didactic.reduce((a, p) => a + p.hits.length, 0) >= DIDACTIC_RETRY_MIN) {
    const moral = moralPageIndex(pages.length) + 1;
    for (const p of didactic) {
      // замечание — не длиннее 400 знаков (схема входа tale_v2): две фразы страницы, каждая до 100 знаков
      const quoted = p.hits.slice(0, 2).map((h) => `«${h.sentence.length > 100 ? `${h.sentence.slice(0, 100)}…` : h.sentence}»`).join(", ");
      v.push({
        code: "didactic",
        page: p.page,
        message: `стр. ${p.page}: вывод вместо дела — ${quoted}. Убери или замени тем, что герой сделал, сказал или увидел; без «всегда», «любой», «помогает», «главное». Мораль — только на стр. ${moral}`,
      });
    }
  }
  return v;
}

/** Замечания для повтора текста: по одному на нарушение, не больше десяти. */
export function textNotes(violations: readonly TextViolation[]): string[] {
  return [...new Set(violations.map((x) => x.message.slice(0, 400)))].slice(0, 10);
}

/** Что из проверки текста хранит строка сказки и показывает /admin */
export interface StoredTextCheck {
  /** Нарушения текста, который ушёл семье */
  violations: TextViolation[];
  /** Был повтор текста с замечанием; first — сколько нарушений было в первом тексте */
  retried: boolean;
  first: number;
}

// ---------------- шаги задания: попытка плана и вход текста ----------------

/** Роутер ИИ, как его видят сервер и eval (только run) */
type PlanAi = Pick<AiRouter, "run">;

/**
 * Одна попытка плана: вызов tale_plan и проверка кодом. prev — прошлая попытка с нарушениями: тогда это повтор, во входе —
 * прошлый план и замечания. Одна попытка = один шаг задания (≤ 35 с модели, маршрут tale_plan).
 */
export async function planAttempt(
  ai: PlanAi,
  stories: readonly PlanStory[],
  o: { gender: "f" | "m" | null; pages?: number; prev?: PlanAttempt; lang?: BookLang },
  run: RunOptions = {},
): Promise<PlanAttempt> {
  const retry = o.prev ? { retry: { plan: o.prev.plan, notes: planNotes(o.prev.check) } } : {};
  const lang = o.lang && o.lang !== "ru" ? { lang: o.lang } : {};
  const plan = await ai.run("tale_plan", planInput(stories, { gender: o.gender, pages: o.pages, ...retry, ...lang }), run);
  return { plan, check: checkPlan(plan, { stories, pages: o.pages, ...lang }) };
}

/** Нужен ли повтор плана: первая попытка с нарушениями, второй ещё не было. */
export function needsPlanRetry(attempts: readonly PlanAttempt[]): boolean {
  return attempts.length === 1 && !attempts[0]!.check.ok;
}

/** Явные поля сказки (внуки, пол, финал, внешность) + план → вход шага tale_v2. */
export function taleV2Input(
  explicit: { storytellerName: string; gender: "f" | "m" | null; grandchildren: string[]; finale: boolean; appearance: string },
  forText: PlanForText,
  retry?: { pages: readonly string[]; violations: readonly TextViolation[] },
  lang: BookLang = "ru",
): AiInput<"tale_v2"> {
  return {
    ...explicit,
    pages: forText.pages,
    stories: forText.stories.length ? forText.stories : [{ title: "Из жизни", text_ru: "—" }],
    plan: forText.plan,
    ...(retry && retry.violations.length ? { retry: { pages: retry.pages.slice(0, 12), notes: textNotes(retry.violations) } } : {}),
    // Л9b (#1431): язык сказки — только не ru (вход и ключ ai_cache русской сказки прежние)
    ...(lang !== "ru" ? { lang } : {}),
  };
}
