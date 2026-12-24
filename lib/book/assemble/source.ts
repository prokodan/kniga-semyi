// #447 (сборщик книги 2.0, docs/v2/BOOK_ASSEMBLER.md §3.4, §3.8, флаг book_assembler): из чего собирается глава.
// Глава = раздел карты жизни одного рассказчика. Здесь — только чистые функции (без базы и без модели): порядок
// историй (#499: хронология по годам из facts, костяк — вторым ключом), вход шага ИИ assemble, хэш источников, слова
// семьи, люди главы (#501: только названные по имени), пробелы (пустые must).
// Их вызывают и сервер (lib/book/assemble/job.ts), и eval (eval/assembler.ts) — одна и та же сборка.
import { PACK_SUFFIX } from "@/content/packs";
import { KORYO_GLOSSARY } from "@/content/packs/koryo/glossary";
import { KZ_GLOSSARY } from "@/content/packs/kz/glossary";
import { BLOCKS } from "@/content/questions/blocks";
import { ANCESTOR_ITEMS, PORTRAIT_ITEMS, SPINE, captionFor, spineFor, spineItemsForQuestion, spineOrder, type SpineItem } from "@/content/questions/spine";
import type { AiInput } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import { OTK_THRESHOLDS, type BookVersion } from "@/lib/otk/spec";
import { factPeople } from "@/lib/pipeline/entities";
import { yearsRu } from "@/lib/pipeline/years";
import type { FamilyEntity, LifeBlock, StoryFact } from "@/lib/types";
import { isLadderBlock, isShortList, joinShortList } from "./ladder";
import { foreignScriptWords, kinLost, kinSwaps, numeralDiff, rulesOf, type ChapterLang } from "./lang-rules";
import { fold, hasAlias, splitParagraphs, splitSentences, tokens } from "./metrics";
import { speakerText } from "./speech";
import { englishWords, joinsApostrophe, fullSentenceWords, ruWords, thresholdLang } from "../words";

/** Версия правил сборки: меняется, когда код собирает главу иначе при тех же историях (входит в хэш источников). */
export const ASSEMBLE_VERSION = 5;

/** Предложение рассказчика «в полную фразу» — от стольких слов (короче — «Не было.», «Мама.»). */
const FULL_SENTENCE_WORDS = 4;
/** Глава собирается, если у рассказчика в разделе есть хотя бы столько полных фраз и столько слов. */
export const THIN_MIN_SENTENCES: number = OTK_THRESHOLDS.thinMinSentences;
export const THIN_MIN_WORDS: number = OTK_THRESHOLDS.thinMinWords;

/**
 * #530 (разбор отказов eval #498, «Корни» Цоя): рассказчик отвечает одним-двумя словами («Не было. Собрал радиоприёмник.
 * Детали с барахолки.») — связывать нечего: модель либо дописывает своё («слова не из историй»), либо «Голос» = 0 %.
 * Такую главу не собираем вовсе — сразу рассказами, без расхода на модель. Возвращает причину или null (собирать можно).
 * Считаем слова самого рассказчика (ответы), а не текст историй после редактора.
 */
export function thinChapter(src: Pick<ChapterSource, "stories">, origin?: string | null): string | null {
  const answers = src.stories.flatMap((s) => (s.answers.length ? s.answers : [s.text]));
  // Л11b (#1465): пороги — в «русских словах» по языку оригинала главы (не передан — по буквам ответов); ru — как раньше
  const lang = origin ?? thresholdLang(answers.join("\n"));
  const count = (x: string) => tokens(joinsApostrophe(lang) ? englishWords(x) : x).length;
  const sentences = answers.flatMap((a) => splitParagraphs(a).flatMap(splitSentences));
  const fullMin = lang === "ru" ? FULL_SENTENCE_WORDS : fullSentenceWords(lang);
  const full = sentences.filter((x) => count(x) >= fullMin).length;
  const words = answers.reduce((n, a) => n + count(a), 0);
  if (full >= THIN_MIN_SENTENCES && ruWords(words, lang) >= THIN_MIN_WORDS) return null;
  return `рассказчик отвечает очень коротко (полных фраз — ${full}, слов — ${words}): связывать в главу нечего, показываем рассказами`;
}

export interface SourceStory {
  /** stories.id */
  id: string;
  questionId: string | null;
  /** Текст вопроса интервью — как он прозвучал (#552: stories.question_text), иначе вопрос банка */
  question: string;
  /** #552: вопрос банка, если в интервью прозвучала другая формулировка. Год из вопроса «известен» главе только отсюда (#530) */
  bankQuestion?: string;
  title: string;
  /** Готовый текст истории (после edit v2) */
  text: string;
  quote: string;
  facts: StoryFact[];
  /** Слова рассказчика: основной ответ, потом ответы на уточнения — эталон «Голоса» */
  answers: string[];
  /** Уточнения «вопрос → ответ» — их видит оценщик связности (как судья в #463) */
  /**
   * excursion_item (#715) — отметка интервью: уточнение — экскурсия о пункте костяка другой главы. Поля нет у обычных
   * уточнений и у строк, записанных до отметки (тогда экскурсию узнаём по тексту вопроса).
   */
  followups: { question: string; answer: string; excursion_item?: string }[];
  createdAt: string;
  /**
   * #677 (флаг multi_topic): кусок чужого рассказа о пунктах этой главы — ссылка на исходный рассказ (id — его
   * stories.id), раздел, где он записан, и пункты костяка. Нет поля — своя история раздела, как всегда.
   */
  from?: { block: LifeBlock; items: string[]; level: "full" | "partial" };
}

export interface ChapterSource {
  block: LifeBlock;
  storytellerName: string;
  /** narratorGender() — lib/book/narrator.ts */
  gender: "f" | "m" | null;
  /** Культурные пакеты семьи (костяк: must / nice, пакетные пункты) */
  packs: readonly string[];
  stories: SourceStory[];
  /** Словарь семьи (family_entities) — люди и слова; может быть пуст */
  entities: Pick<FamilyEntity, "kind" | "name_ru" | "description">[];
  /** Год рождения рассказчика из анкеты (storytellers.birth_year) — граница «до рождения» в «Корнях» (#525); нет — год рассказа о рождении */
  birthYear?: number | null;
  /**
   * Чат Q1 (флаг assembler_q1, #1083 #1085): правки главы кодом — повтор соседнего абзаца, ответ на следующий вопрос своим
   * абзацем, короткие ответы одним абзацем (lib/book/assemble/q1.ts). Нет поля — сборка и хэш источников прежние.
   */
  q1?: boolean;
  /**
   * В1b (#1493, флаг book_editions): глава версии из нескольких разделов (Короткая: «Детство и юность»…) — её разделы по
   * порядку; block — первый из них («голова», строка book_chapters). Нет поля — глава одного раздела: сборка и хэш прежние.
   */
  blocks?: LifeBlock[];
  /** В1b: название главы версии из нескольких разделов (по-русски, как chapterTitle); нет — название раздела */
  title?: string;
  /**
   * В3a (#1508, флаг book_editions): версия книги семьи — проверки главы берут пороги ОТК версии (lib/otk/spec.ts
   * otkThresholdsFor: у Короткой длина ≤ 1,1, новых слов ≤ 3 %, «Связность» ≥ 3,0). Нет поля, Стандарт и Полная — общие пороги
   * байт в байт. В хэш источников не входит: на вход ИИ версия не влияет.
   */
  edition?: BookVersion;
}

export const chapterTitle = (block: LifeBlock) => BLOCKS.find((b) => b.id === block)?.ru ?? block;

/** В1b: название главы источника — у главы версии из нескольких разделов своё, иначе название раздела (как было). */
export const sourceTitle = (src: Pick<ChapterSource, "block" | "title">) => src.title ?? chapterTitle(src.block);

/** В1b: разделы главы источника — у главы версии все её разделы, иначе один. */
export const sourceBlocks = (src: Pick<ChapterSource, "block" | "blocks">): LifeBlock[] => src.blocks ?? [src.block];

type Orderable = Pick<SourceStory, "questionId" | "createdAt" | "id"> & Partial<Pick<SourceStory, "facts" | "text" | "from">>;

/**
 * Пункты костяка, чья история открывает главу при любом годе: рассказ о рождении (R1) — первый в «Корнях». Иначе история
 * о дедах («в сорок третьем пришёл қара қағаз») встала бы раньше «Родилась я в Үштөбе…» — год раньше, а рассказ о другом.
 */
export const OPENING_ITEMS: readonly string[] = ["R1"];

const isOpening = (questionId: string | null) => !!questionId && spineItemsForQuestion(questionId).some((i) => OPENING_ITEMS.includes(i.id));
const plausibleYear = (y: unknown): y is number => typeof y === "number" && Number.isInteger(y) && y >= 1800 && y <= 2100;

/**
 * Время исторической темы костяка — когда рассказчик года не назвал («Я после войны родилась, знаю от әже…»): по вопросу
 * видно, о каком времени история. Только темы, у которых время одно для всех семей; «переезд» (hardship-03) у каждой
 * семьи свой — без года он идёт по костяку. eval #498: «Война и после» без года вставала после 1961-го и 1994-го.
 */
const HISTORY_YEAR: Record<string, number> = { asharshylyk: 1931, holodomor: 1932, war: 1941, zheltoksan: 1986, nineties: 1991 };
const historyYear = (questionId: string | null | undefined): number | null => {
  const topic = questionId ? spineItemsForQuestion(questionId).find((i) => i.history)?.history : undefined;
  if (topic && HISTORY_YEAR[topic]) return HISTORY_YEAR[topic]!;
  // пункт с двумя темами (H5: голод 1930-х и Желтоқсан) — по вопросу банка
  if (questionId === "hardship-kz-01") return HISTORY_YEAR.asharshylyk!;
  if (questionId === "hardship-kz-02") return HISTORY_YEAR.zheltoksan!;
  // Л3a (#1326): Голодомор слоя ua (тот же пункт H5 и то же окно голода 1930-х) — 1932, к 1930-м, а не по костяку
  if (questionId === "hardship-ua-01") return HISTORY_YEAR.holodomor!;
  return null;
};

/**
 * Год истории для хронологии главы (#499): самый ранний год из её facts; у истории без годов в facts — самый ранний год,
 * названный в тексте (цифрами, словами — «в сорок третьем», или десятилетием — «в тридцатые»); нет и там — время
 * исторической темы её пункта костяка (война, голод 1930-х, Желтоқсан, девяностые). Иначе null.
 */
export function storyYear(s: Partial<Pick<SourceStory, "facts" | "text" | "questionId">>): number | null {
  const fromFacts = (s.facts ?? []).map((f) => f.year).filter(plausibleYear);
  if (fromFacts.length) return Math.min(...fromFacts);
  const fromText = s.text ? [...yearsRu(s.text)].filter(plausibleYear) : [];
  if (fromText.length) return Math.min(...fromText);
  return historyYear(s.questionId);
}

const bySpine = (a: Orderable, b: Orderable) =>
  spineOrder(a.questionId) - spineOrder(b.questionId) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);

/** Пункт костяка истории для порядка: первый по костяку из тех, что закрывает её вопрос. */
const orderItem = (questionId: string | null): string | null => {
  if (!questionId) return null;
  const items = spineItemsForQuestion(questionId);
  if (!items.length) return null;
  return items.reduce((a, b) => (SPINE.indexOf(a) <= SPINE.indexOf(b) ? a : b)).id;
};

/**
 * Хронология «на месте»: истории с годом встают по годам на те места, где в порядке костяка стояли истории с годом;
 * истории без года (и портреты) остаются там, где стояли по костяку. При равном годе — порядок костяка.
 */
function chronological<T>(list: readonly { s: T; year: number | null }[]): T[] {
  const dated = list.filter((x) => x.year !== null).map((x, i) => ({ x, i }));
  dated.sort((a, b) => a.x.year! - b.x.year! || a.i - b.i);
  let k = 0;
  return list.map((x) => (x.year === null ? x.s : dated[k++]!.x.s));
}

/**
 * Порядок историй главы (#499, #525 — решения Данила 01.12 и 02.12): хронология по годам из facts — кодом, без ИИ;
 * порядок костяка (spineOrder, потом время записи) — для историй без года и вторым ключом.
 * — «Корни»: рассказ о рождении (R1, OPENING_ITEMS) — первый; сразу за ним — блок предков: истории пунктов о предках
 *   (ANCESTOR_ITEMS) и события до рождения рассказчика (год истории раньше года рождения), по годам; потом остальное по
 *   годам. У Сәуле сорок третий (қара қағаз) стоит раньше пятьдесят третьего (родился брат).
 * — История без года стоит на своём месте по костяку; год предыдущей она наследует только внутри своего пункта костяка
 *   (два рассказа на один пункт идут вместе) — и поэтому блок предков не перепрыгивает.
 * — «Портретные» пункты (PORTRAIT_ITEMS: мама, папа, учитель, «что понравилось в супруге»…) стоят на своём месте по
 *   костяку: год из уточнения их не двигает (в костяке love-02 — прямо перед love-04, youth-02 — перед youth-04,
 *   work-02 — перед work-05).
 * Год рождения — из анкеты (birthYear), иначе — год рассказа о рождении.
 */
export function orderStories<T extends Orderable>(stories: readonly T[], birthYear?: number | null): T[] {
  const base = [...stories].sort(bySpine);
  const opening = base.filter((s) => isOpening(s.questionId));
  const openingYears = opening.map((s) => storyYear(s)).filter((y): y is number => y !== null);
  const born = plausibleYear(birthYear) ? birthYear : openingYears.length ? Math.min(...openingYears) : null;

  let prev: { item: string | null; year: number | null } | null = null;
  const rest = base
    .filter((s) => !isOpening(s.questionId))
    .map((s) => {
      const item = orderItem(s.questionId);
      const portrait = item !== null && PORTRAIT_ITEMS.includes(item);
      let year = portrait ? null : storyYear(s);
      if (year === null && !portrait && prev && item !== null && prev.item === item) year = prev.year;
      prev = { item, year };
      return { s, item, portrait, year };
    });

  const roots = opening.length > 0 || rest.some((x) => x.item !== null && ANCESTOR_ITEMS.includes(x.item));
  const isAncestor = (x: (typeof rest)[number]) =>
    roots && ((x.item !== null && ANCESTOR_ITEMS.includes(x.item)) || (!x.portrait && x.year !== null && born !== null && x.year < born));
  const ancestors = rest.filter(isAncestor);
  const others = rest.filter((x) => !isAncestor(x));

  const ordered = [...opening, ...chronological(ancestors), ...chronological(others)];
  // #745: чужие куски (from) — после своих рассказов раздела, каждый ряд в своём порядке: глава не открывается фразой,
  // вырванной из чужого рассказа. Кусков нет — порядок прежний.
  if (!ordered.some((s) => s.from) || ordered.every((s) => s.from)) return ordered;
  return [...ordered.filter((s) => !s.from), ...ordered.filter((s) => s.from)];
}

/** Пункт костяка истории (первый по порядку главы) — для подзаголовка и для поля item во входе модели. */
export function spineItemOf(questionId: string | null, block: LifeBlock | readonly LifeBlock[]): SpineItem | null {
  if (!questionId) return null;
  // В1b: глава версии из нескольких разделов — пункт костяка любого её раздела (у главы одного раздела — как было)
  const blocks: readonly LifeBlock[] = typeof block === "string" ? [block] : block;
  const items = spineItemsForQuestion(questionId).filter((i) => blocks.includes(i.block));
  return items[0] ?? null;
}

/** Короткие номера историй для модели: s1, s2… в порядке главы. */
export function shortIds(ordered: readonly Pick<SourceStory, "id">[]): Map<string, string> {
  return new Map(ordered.map((s, i) => [s.id, `s${i + 1}`]));
}

// ---------------- слова семьи ----------------

/** Домашние слова родства: по ним выравниваем называния и берём подпись «Апа» / «Көке» вместо «Мама» / «Папа». */
export const HOME_WORDS = {
  mother: ["апа", "апам", "омани", "мамо", "ана", "анам", "ене"],
  father: ["көке", "көкем", "аппади", "әке", "әкем", "тато"],
  grandmother: ["әже", "әжем", "хальмони", "бабуся", "бабуня"],
  grandfather: ["ата", "атам", "харабади", "харабоджи", "дідусь"],
  other: ["нағашы", "нағашым", "інім", "сіңлім", "қарындасым", "ағай", "аға", "апай", "тәте", "жеңге", "мадабай", "мадами", "адибай", "немере", "немерелер", "шөбере"],
} as const;

const KIN_WORDS: readonly string[] = Object.values(HOME_WORDS).flat();

const stripStar = (s: string) => s.replace(/\*$/, "");
const hasNonRussian = (s: string) => /[әғқңөұүһіїєґ]/i.test(s);

/**
 * Слова, которые в главе должны остаться как в историях (§3.5 «Слова семьи»): слова родства рассказчика, корё мар
 * (глоссарий koryo, раздел koryo), казахские слова (родство и быт глоссария kz — их казахское написание) и слова
 * словаря семьи. Всё — в нижнем регистре.
 */
export function familyVocabulary(src: Pick<ChapterSource, "entities">): string[] {
  const out = new Set<string>(KIN_WORDS);
  for (const t of KORYO_GLOSSARY) if (t.section === "koryo") for (const r of t.ru) out.add(stripStar(r).toLowerCase());
  for (const t of KZ_GLOSSARY) if ((t.section === "kinship" || t.section === "life") && hasNonRussian(t.kk)) out.add(t.kk.toLowerCase());
  for (const e of src.entities) if (e.kind === "word") out.add(e.name_ru.trim().toLowerCase());
  return [...out].filter((w) => w.length >= 3);
}

const lowerTokens = (s: string) => (s.toLowerCase().match(/[\p{L}]+/gu) ?? []) as string[];

/** Основа слова семьи: первые 4 буквы (падежи «апа / апе / апам»), короткие — целиком. */
const stemOf = (w: string) => (w.length <= 4 ? w.slice(0, 3) : w.slice(0, 4));

/** Слова семьи, которые звучат в тексте: основа → как написано (первое вхождение). Многословные («саман үй») — по каждому слову. */
export function familyWordsIn(text: string, vocabulary: readonly string[]): Map<string, string> {
  const vocab = new Map<string, string>();
  for (const v of vocabulary) for (const w of lowerTokens(v)) if (w.length >= 3) vocab.set(stemOf(w), w);
  const found = new Map<string, string>();
  for (const t of lowerTokens(text)) {
    const k = stemOf(t);
    const v = vocab.get(k);
    // слово текста начинается со слова словаря или наоборот («апам» ↔ «апа»), и не длиннее его на окончание
    if (v && !found.has(k) && (t.startsWith(v.slice(0, Math.min(v.length, t.length))) || v.startsWith(t)) && t.length <= v.length + 4) found.set(k, t);
  }
  return found;
}

// ---------------- люди ----------------

const NOT_PEOPLE = new Set(["я", "мы", "семья", "родители", "дети", "внуки"]);

/**
 * Слова, после которых в рассказе стоит имя человека: домашние обращения («әже Бибігүл», «нағашы ата Сәрсен») и русские
 * слова родства и соседства («бабка Пелагея», «тётя Валя», «брат Витька», «сосед Олег»). Сами по себе они — НЕ люди
 * для правила «Перечень имён» (#501): считаются только названные по имени.
 */
const ROLE_WORDS: readonly string[] = [
  ...HOME_WORDS.mother, ...HOME_WORDS.father, ...HOME_WORDS.grandmother, ...HOME_WORDS.grandfather, ...HOME_WORDS.other,
  "мама", "папа", "отец", "мать", "бабушка", "бабка", "баба", "дедушка", "дед", "деда", "муж", "жена", "сын", "дочь", "дочка", "брат", "братишка",
  "сестра", "сестрёнка", "тётя", "тетя", "тётка", "дядя", "сосед", "соседка", "подруга", "друг", "внук", "внучка", "зять", "сноха", "невестка",
  "свекровь", "свёкор", "тёща", "тесть", "учитель", "учительница", "бригадир", "председатель",
];
/** Роль в составе имени («Мама», «Ұлжан-ене», «Бабушка Нина») — при разборе имени её отбрасываем. */
const ROLE_IN_NAME = /^(мам|пап|бабушк|дедушк|мать|матер|отец|отц|муж|жен[аеуы]$)/;
const isRoleWord = (w: string) => KIN_WORDS.includes(w) || ROLE_WORDS.includes(w) || ROLE_IN_NAME.test(w);
/** Слово родства в любом падеже перед именем: «у бабки Пелагеи», «с дядей Колей». Строго: «в другом Казахстане» — не «друг». */
const ROLE_DECLINED =
  /^(мам[аеуы]|мамой|пап[аеуы]|папой|бабушк[аеуи]|бабушкой|бабк[аеуи]|бабкой|баб[аеуы]|дедушк[аеуи]|дедушкой|дед[ауе]?|дедом|отец|отц[ауе]|отцом|мать|матер(и|ью)|муж[ауе]?|мужем|жен[аеуы]|женой|сын[ауе]?|сыном|доч(ь|ка|ки|ке|ку|кой|ери|ерью)|брат[ауе]?|братом|братишк[аеуи]|сестр[аеуы]|сестрой|сестр[её]нк[аеуи]|т[её]т[яеию]|т[её]тей|т[её]тк[аеуи]|дяд[яеию]|дядей|сосед[ауе]?|соседом|соседк[аеуи]|подруг[аеуи]|подругой|друг[ау]?|внук[ауе]?|внучк[аеуи])$/;
const isRoleBeforeName = (w: string) => KIN_WORDS.includes(w) || ROLE_WORDS.includes(w) || ROLE_DECLINED.test(w);

/** Слово родства или соседства (в любом падеже): «әже», «бабки», «дядей» — для проверок главы (кто действует во фразе). */
export const isKinWord = (w: string) => isRoleBeforeName(w.toLowerCase()) || isRoleWord(w.toLowerCase());

/** Слова родства, после которых рассказчик называет имя и которыми зовёт человека и без имени: «әже Бибігүл» → «әже». */
const HOME_ROLE = new Set<string>([...KIN_WORDS, "мама", "папа", "бабушка", "дедушка", "баба", "деда", "бабуся", "тётя", "тетя", "дядя"]);

/**
 * #531 п. 3 (повторы): пары «слово родства + имя», которыми рассказчик зовёт ОДНОГО человека («әже Бибігүл»), — когда
 * в историях главы это слово стоит только с этим именем и рассказчик говорит его и без имени («Әже всегда повторяла…»).
 * Если в главе есть «нағашы әже» или «әже» с другим именем — пары для «әже» нет: без имени было бы неясно, о ком речь.
 */
export function homeNamings(src: Pick<ChapterSource, "stories">): { role: string; name: string }[] {
  const text = src.stories.map((s) => s.text).join("\n");
  const names = new Map<string, Set<string>>();
  const alone = new Set<string>();
  // «нағашы әже» — другая бабушка: слово «әже» в этой главе уже не про одного человека
  const compound = new Set<string>();
  const words = [...text.matchAll(/[\p{L}]+(?:-[\p{L}]+)?/gu)].map((m) => m[0]);
  words.forEach((w, i) => {
    const role = w.toLowerCase();
    if (!HOME_ROLE.has(role)) return;
    if (i > 0 && /^нағашы$/i.test(words[i - 1]!)) {
      compound.add(role);
      return;
    }
    const next = words[i + 1];
    if (next && /^\p{Lu}[\p{Ll}]{2,}/u.test(next) && !isRoleWord(next.toLowerCase())) {
      const key = [...(names.get(role) ?? [])].find((k) => sameName(k, tokens(next)[0] ?? "")) ?? tokens(next)[0] ?? "";
      if (key) names.set(role, new Set([...(names.get(role) ?? []), key]));
    } else alone.add(role);
  });
  return [...names.entries()].filter(([role, ns]) => ns.size === 1 && alone.has(role) && !compound.has(role)).map(([role, ns]) => ({ role, name: [...ns][0]! }));
}

/** Одно имя в разных падежах: общая основа без последней буквы, длина отличается не больше чем на 3 буквы. */
export function sameName(a: string, b: string): boolean {
  if (a === b) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  const diff = long.length - short.length;
  if (short.length < 3 || diff > 3 || (short.length < 5 && diff > 1)) return false; // «Валя» ≠ «Валера»
  return long.startsWith(short.slice(0, Math.max(3, short.length - 1)));
}

/** «Нина Петровна», «Иван Семёнович», «Ахмет Жақсыбекұлы», «Зейнеп Қасымқызы» — имя с отчеством. */
const PATRONYMIC = /(?<![\p{L}])(\p{Lu}[\p{L}]+)\s+(\p{Lu}[\p{L}]+(?:вич|вна|ична|инична|ұлы|улы|қызы|кызы))(?![\p{L}])/gu;
/** Имя после слова родства: «бабка Пелагея», «әже Бибігүл», «его отец Жақсыбек»; имя перед ним: «Ұлжан-ене». */
const AFTER_ROLE = /(?<![\p{L}])([\p{L}]+)\s+(\p{Lu}[\p{L}]+(?:-[\p{L}]+)?)(?![\p{L}])/gu;
const BEFORE_ROLE = /(?<![\p{L}])(\p{Lu}[\p{L}]+)-([\p{Ll}]+)(?![\p{L}])/gu;

/**
 * Люди главы для правила «≤ 2 новых людей в абзаце» (§3.8, #501 — решение Данила 01.12): ТОЛЬКО названные по имени.
 * Роль без имени («омани, аппади, хальмони и я»; «апа», «көке», «муж») человеком для этого правила не считается и
 * вариантом имени не служит. Откуда имена: словарь семьи (люди), facts историй и сам текст историй — имя с отчеством
 * («Нина Петровна») и имя рядом со словом родства («бабка Пелагея», «Ұлжан-ене»): модель edit не всегда кладёт человека
 * в facts, а абзац-перечень от этого перечнем быть не перестаёт. Один человек — полное имя и его первое слово
 * («Ахмет Жақсыбекұлы» → ещё «Ахмет»).
 */
export function peopleOf(src: Pick<ChapterSource, "stories" | "entities">): string[][] {
  const byKey = new Map<string, string[]>();
  const places = new Set<string>();
  for (const e of src.entities) if (e.kind === "place") for (const t of tokens(e.name_ru)) places.add(t);
  for (const s of src.stories) for (const f of s.facts) if (f.type === "place") for (const t of tokens(f.value)) places.add(t);
  const add = (raw: string) => {
    const name = raw.trim().replace(/\s+/g, " ");
    // «Мама», «Бабушка», «Ұлжан-ене», «бабка Пелагея» → имя без роли
    const parts = name
      .split(/[\s]+/)
      .map((p) => p.split("-").filter((x) => !isRoleWord(x.toLowerCase())).join("-"))
      .filter((p) => /^\p{Lu}/u.test(p) && !isRoleWord(p.toLowerCase()));
    if (!parts.length || NOT_PEOPLE.has(name.toLowerCase())) return;
    const own = tokens(parts[0]!)[0];
    if (!own || own.length < 3) return;
    // «у бабки Пелагеи», «ата Жақсыбека» — тот же человек, что «Пелагея», «Жақсыбек»: падежную форму к имени не добавляем
    const key = [...byKey.keys()].find((k) => sameName(k, own)) ?? own;
    const aliases = byKey.get(key) ?? [];
    for (const a of [parts.join(" "), parts[0]!]) if (!aliases.some((x) => x === a || (!x.includes(" ") && !a.includes(" ") && sameName(tokens(x)[0] ?? "", tokens(a)[0] ?? "")))) aliases.push(a);
    byKey.set(key, aliases);
  };
  for (const e of src.entities) if (e.kind === "person") add(e.name_ru);
  for (const s of src.stories) for (const f of s.facts) for (const p of factPeople(f)) add(p);

  // имена из текста историй: с отчеством и рядом со словом родства (мест из словаря и facts не берём)
  const isPlace = (w: string) => tokens(w).some((t) => places.has(t));
  for (const s of src.stories) {
    for (const m of s.text.matchAll(PATRONYMIC)) if (!isPlace(m[1]!)) add(`${m[1]} ${m[2]}`);
    for (const m of s.text.matchAll(AFTER_ROLE)) if (isRoleBeforeName(m[1]!.toLowerCase()) && !isRoleWord(m[2]!.toLowerCase()) && !isPlace(m[2]!)) add(m[2]!);
    for (const m of s.text.matchAll(BEFORE_ROLE)) if (isRoleBeforeName(m[2]!.toLowerCase()) && !isPlace(m[1]!)) add(m[1]!);
  }
  return [...byKey.values()];
}

/** Перед местом, а не перед человеком: «в Үштөбе», «под Талдықорғаном», «из Караганды», «на Нуре». */
const PLACE_PREP = new Set(["в", "во", "на", "из", "под", "до", "через", "около", "возле", "за", "над", "по", "близ", "вокруг", "мимо", "имени", "им"]);
/** Слово перед названием места: «город Тараз», «улица Абая», «река Нура». */
const PLACE_NOUN = /^(улиц|город|сел[аоеу]$|аул|район|област|рек[аиеу]$|гор[аыеу]$|станци|пос[её]л|деревн|озер|площад|проспект|колхоз|совхоз|школ|завод|шахт)/;
/** С заглавной буквы, но не люди: праздники, месяцы, народы и слова, с которых начинают названия. */
const NOT_A_PERSON = /^(наурыз|ораза|айт|курбан|рождеств|пасх|троиц|нов(ый|ого|ому|ым|ом)$|восьм|девят|перв|побед|чусок|хансик|соллаль|тано|январ|феврал|март|апрел|ма[йяю]$|июн|июл|август|сентябр|октябр|ноябр|декабр|бог|аллах|господ|союз|ссср|казахстан|росси|украин|коре|кита|герман|сибир|алта|дворец|дом|школ|завод|колхоз|совхоз|шахт|институт|универс|техникум|училищ|казах|русск|корейц|корейск|украин|немц|немецк|улы$|орта$|киши$|жуз|совет|ленин|сталин|гагарин|абая$|абай$|шевченко|гогол|пушкин|день$|дня$)/;

/** Казахские слова, с которых начинают фразу, — не имена: счёт, род и жуз, местоимения, быт. */
const NOT_A_NAME_KK = new Set(
  "жеті қара ұлы орта кіші жүз бір екі үш төрт бес алты сегіз тоғыз біз мен сен ол бұл сол үй күн жыл қыз ұл көп жақсы қазақ рахмет әй қазір бүгін ертең кеше әрине иә жоқ үлкен кішкентай біздің менің сенің оның әр бәрі өзім өзі".split(" "),
);

/**
 * #547: слова, с которых фразу начинают, но людей так не зовут, — местоимения, наречия времени и места, союзы, счёт и
 * частые существительные («Потом работал…», «Зимой была…», «Школа была казахская», «Директор говорил…»).
 */
const NOT_A_NAME_RU = new Set(
  (
    "я мы он она оно они ты вы это этот эта эти то тот та те там тут здесь туда сюда оттуда тогда потом затем сначала сперва после раньше позже теперь сейчас уже ещё еще " +
    "всегда никогда иногда часто редко однажды как так вот ну да нет не ни и а но или что кто где когда куда откуда почему зачем потому поэтому если хотя пока чтобы " +
    "все всё весь вся всю всех каждый каждая сам сама сами наш наша наше наши мой моя моё мои твой его её ее их свой своя один одна одни два две три оба обе много мало " +
    "очень только даже тоже также снова опять вдруг скоро долго давно недавно зимой летом осенью весной утром днём днем вечером ночью дома домой вместе помню знаю " +
    "человек люди народ мальчик девочка парень девушка ребёнок ребенок старик старуха директор командир врач доктор начальник хозяин хозяйка жених невеста солдат офицер " +
    "корова лошадь конь собака кот кошка время жизнь война школа семья дом работа город аул село колхоз совхоз завод зима лето осень весна год день ночь утро вечер хлеб вода"
  ).split(" "),
);
/** Глагол прошедшего времени в единственном числе, у которого подлежащее — человек: «Марат воевал», «Айша пела». */
const BIO_VERB = /^(родил(ся|ась)|умер(ла)?|погиб(ла)?|воевала?|работала?|служила?|учил(ся|ась)|уехала?|вернул(ся|ась)|женился|вышла|говорила?|рассказывала?|пела?|любила?|держала?|растила?|вырастила?|воспитала?|научила?|приехала?|переехала?)$/;
/** «Марат был батыром», «Айша была учительницей» — «был / была» и слово в творительном падеже. */
const WAS_SOMEONE = /^(был|была)\s+[\p{Ll}-]+(ом|ем|ём|ой|ей|ым|им|цей|ницей)$/u;

/**
 * Имена, которых нет ни в словаре семьи, ни в facts, ни рядом со словом родства, — из самого текста историй. ТОЛЬКО для
 * раскладки: по ним абзац-перечень делится между предложениями, а цепочка предков уходит в лесенку (лишняя граница
 * абзаца безвредна). Отказать главе по ним нельзя — это догадка: слово с заглавной буквы не в начале предложения, не
 * после предлога места («в Үштөбе»), не в кавычках, не место из facts и не слово семьи; плюс имя после «потом / дальше»
 * и пара «Есім и Төлеу». В начале предложения (#531 п. 4, #547) — только явные случаи: «Есім — его отец» (имя и тире),
 * слово с казахской буквой и русское имя перед глаголом о человеке («Марат был батыром.», «Айша пела.») — если это
 * слово нигде в историях не пишется со строчной буквы и не из тех, с которых просто начинают фразу.
 */
export function looseNames(src: Pick<ChapterSource, "stories" | "entities">, known: string[][] = peopleOf(src)): string[][] {
  const places = new Set<string>();
  for (const e of src.entities) if (e.kind !== "person") for (const t of tokens(e.name_ru)) places.add(t);
  for (const s of src.stories) for (const f of s.facts) if (f.type === "place") for (const t of tokens(f.value)) places.add(t);
  const words = new Set(familyVocabulary(src).flatMap((w) => tokens(w)));
  const have = new Set(known.flatMap((a) => a.flatMap((x) => tokens(x))));
  const isKnown = (t: string) => [...have].some((k) => sameName(k, t));
  // имя → все его формы из текста («Ерболом», «Ербола»): падеж догадки не знаем, поэтому вариантом служит каждая форма
  const found = new Map<string, string[]>();
  const take = (raw: string) => {
    const t = tokens(raw)[0];
    if (!t || t.length < 3 || !/^\p{Lu}/u.test(raw) || isRoleWord(raw.toLowerCase()) || isRoleBeforeName(raw.toLowerCase())) return;
    if (places.has(t) || [...places].some((pl) => sameName(pl, t)) || words.has(t) || NOT_A_PERSON.test(t) || isKnown(t)) return;
    const key = [...found.keys()].find((k) => sameName(k, t)) ?? t;
    const forms = found.get(key) ?? [];
    if (!forms.includes(raw)) forms.push(raw);
    found.set(key, forms);
  };
  // слова, которые в историях встречаются со строчной буквы, — не имена («Школа была…» и «в школу»)
  const lower = new Set<string>();
  for (const s of src.stories) for (const m of s.text.matchAll(/(?<![\p{L}-])\p{Ll}[\p{L}]{2,}/gu)) lower.add(tokens(m[0])[0] ?? "");
  const seenLower = (t: string) => lower.has(t) || [...lower].some((l) => sameName(l, t));
  for (const s of src.stories) {
    const text = s.text.replace(/«[^»]*»|"[^"]*"/g, " ");
    for (const sentence of text.split(/(?<=[.!?…:])\s+|\n+/)) {
      const ws = sentence.match(/[\p{L}]+(?:-[\p{L}]+)?/gu) ?? [];
      ws.forEach((w, i) => {
        if (!/^\p{Lu}[\p{Ll}]{2,}/u.test(w)) return;
        if (i === 0) {
          // #531 п. 4: имя в начале предложения не отличить от обычного слова с заглавной буквы — берём только явные
          // случаи: «Есім — его отец» (имя и тире) и слово с казахской буквой, которое не слово семьи и не счёт / род
          const first = w.split("-")[0]!;
          const dash = new RegExp(`^\\s*${first}\\s+[—–]\\s`, "u").test(sentence);
          if ((dash || /[әғқңөұүһі]/i.test(first)) && !NOT_A_NAME_KK.has(first.toLowerCase())) take(first);
          // #547: русское имя в начале фразы — перед глаголом о человеке («Марат воевал», «Марат был батыром»)
          else if (ws.length > 1 && !NOT_A_NAME_RU.has(first.toLowerCase()) && !NOT_A_NAME_KK.has(first.toLowerCase())) {
            const rest = ws.slice(1, 3).join(" ").toLowerCase();
            const t = tokens(first)[0] ?? "";
            if ((BIO_VERB.test(ws[1]!.toLowerCase()) || WAS_SOMEONE.test(rest)) && !seenLower(t)) take(first);
          }
          return;
        }
        const prev = ws[i - 1]!.toLowerCase();
        if (PLACE_PREP.has(prev) || PLACE_NOUN.test(prev)) return;
        take(w.split("-")[0]!);
      });
    }
    for (const m of text.matchAll(/(?<![\p{L}])(?:[Пп]отом|[Дд]альше|[Зз]атем|[Дд]алее)\s+(\p{Lu}[\p{Ll}]{2,})/gu)) take(m[1]!);
  }
  return [...found.values()];
}

// ---------------- «один факт — один раз»: где проверить повтор другими словами (#483) ----------------

/** Слова, по которым совпадение двух фраз ничего не значит: связки, «был», «жили», «говорил», местоимения. */
export const WEAK_STEMS = new Set(
  ["была", "было", "были", "быть", "есть", "жила", "жили", "жить", "говорил", "говорила", "сказал", "сказала", "помню", "звали", "называли", "очень", "всегда", "тогда", "потом", "когда", "который", "которая", "этого", "своего", "моего", "нашего", "только", "такой", "такая", "после", "перед", "человек", "время", "годы", "стала", "стали", "можно", "нужно", "ничего", "никогда", "тоже", "даже", "много", "сразу", "ещё", "уже"].map(
    (w) => tokens(w)[0]!.slice(0, 5),
  ),
);

/**
 * Пары фраз из разных историй, где, возможно, один факт сказан дважды другими словами: в обеих — один и тот же человек
 * (имя или домашнее обращение: «көке», «апа») и ещё одно общее значимое слово («работал»). Дословные повторы сюда не
 * идут — их код убирает сам. Это подсказка модели, а не проверка: «Әже всегда повторяла…» и «әже заставляла повторять,
 * как стих» — разные факты, и решает модель. Разбор главы «Корни» из #483: «көке шофёром работал» и «көке на полуторке
 * работал, зерно возил» модель оставляла оба, хотя правило и пример есть в промпте, — теперь пара названа во входе.
 */
/**
 * О ком фраза: люди главы по имени (`p<номер>`) и домашние обращения / слова родства по основе (`r:көке`, `r:апа`) —
 * «көке» и «көкем», «апа» и «апам» дают один ключ. Одна и та же мерка у подсказки repeats и у правки повторов (#571).
 */
export function personFinder(people: readonly (readonly string[])[]): { who: (toks: string[]) => Set<string>; isWho: (t: string) => boolean } {
  const roleStems = new Set([...KIN_WORDS, ...ROLE_WORDS].flatMap((w) => tokens(w)).map((t) => (t.length <= 4 ? t.slice(0, 3) : t.slice(0, 4))));
  const who = (toks: string[]): Set<string> => {
    const out = new Set<string>();
    people.forEach((aliases, i) => {
      if (aliases.some((a) => hasAlias(toks, a))) out.add(`p${i}`);
    });
    for (const t of toks) {
      const stem = t.length <= 4 ? t.slice(0, 3) : t.slice(0, 4);
      if (roleStems.has(stem)) out.add(`r:${stem}`);
    }
    return out;
  };
  const isWho = (t: string) => roleStems.has(t.length <= 4 ? t.slice(0, 3) : t.slice(0, 4)) || people.some((aliases) => aliases.some((a) => hasAlias([t], a)));
  return { who, isWho };
}

export function repeatHints(src: Pick<ChapterSource, "stories" | "entities" | "birthYear">, max = 6): string[] {
  const ordered = orderStories(src.stories, src.birthYear);
  const ids = shortIds(ordered);
  const { who, isWho } = personFinder(peopleOf(src));
  const sentencesOf = ordered.map((s) =>
    splitParagraphs(s.text)
      .flatMap(splitSentences)
      .map((text) => {
        const toks = tokens(text);
        return { story: s.id, text: text.trim(), who: who(toks), content: new Set(toks.filter((t) => t.length >= 5 && !isWho(t) && !WEAK_STEMS.has(t.slice(0, 5))).map((t) => t.slice(0, 5))), norm: toks.join(" ") };
      })
      .filter((x) => x.who.size > 0 && x.content.size > 0),
  );
  const found: { a: string; b: string; score: number }[] = [];
  for (let i = 0; i < sentencesOf.length; i++) {
    for (let j = i + 1; j < sentencesOf.length; j++) {
      for (const a of sentencesOf[i]!) {
        for (const b of sentencesOf[j]!) {
          if (a.norm === b.norm) continue;
          if (![...a.who].some((w) => b.who.has(w))) continue;
          const shared = [...a.content].filter((c) => b.content.has(c)).length;
          if (!shared) continue;
          found.push({ a: `${ids.get(a.story)}: ${a.text}`, b: `${ids.get(b.story)}: ${b.text}`, score: shared / Math.min(a.content.size, b.content.size) });
        }
      }
    }
  }
  const seen = new Set<string>();
  return found
    .sort((x, y) => y.score - x.score)
    .filter((x) => (seen.has(x.a) || seen.has(x.b) ? false : (seen.add(x.a), seen.add(x.b), true)))
    .slice(0, max)
    .map((x) => `«${x.a}» ↔ «${x.b}»`.slice(0, 500));
}

// ---------------- Л4a: слова рассказчика — вход главы на языке рассказа ----------------

/**
 * Стандартные слова, которыми модель «нормализует» слова семьи корё мар в корейском рассказе: «짐치» → «김치», «국시» →
 * «국수», «마마» → «어머니». Список — эквиваленты `ko` раздела koryo глоссария (от двух слогов; «가지» — ещё и «вид, ветка»).
 */
const KO_STANDARD: readonly string[] = [...new Set(KORYO_GLOSSARY.filter((t) => t.section === "koryo").flatMap((t) => t.ko.map((k) => k.replace(/\(.*?\)/g, "").trim())))].filter((k) => /^[가-힣]{2,}$/.test(k) && k !== "가지");

/**
 * Л4a (глоссарий корё мар защищён от «нормализации»): стандартные корейские слова в тексте, которых рассказчик не
 * говорил, — на месте его слова семьи («김치» в главе, когда сказано «짐치»). Сверка от начала слова («김치를» — да).
 * Только корейский: у kk / en / uk слова семьи стоят в рассказе своим письмом и сверяются группами родства и словарём семьи.
 */
export function standardSwaps(sourceText: string, text: string, lang: ChapterLang): string[] {
  if (lang !== "ko") return [];
  const has = (hay: string, w: string) => new RegExp(`(?<![가-힣])${w}`, "u").test(hay);
  return KO_STANDARD.filter((w) => has(text, w) && !has(sourceText, w));
}

/**
 * Имена и места в словах рассказчика: слово с заглавной буквы не в начале фразы («…до тата в Караганду»). Берём первую
 * часть слова до апострофа или дефиса, от трёх букв: «I'd», «O'Connor» — не в счёт (по «I» и «O» имя не сверить).
 */
function midCapitals(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/(?<=[\p{L}\p{N},;] )\p{Lu}\p{L}*/gu)) if (m[0].length >= 3) out.add(m[0]);
  return [...out];
}

const digitsIn = (s: string) => new Set(s.match(/\d+/g) ?? []);

/**
 * Доля значимых слов ответа (по основе), которые остались в тексте редактора; ниже — ответ пропал, переведён или
 * пересказан. Бережная редактура слова не меняет (слова-паразиты короче значимого слова, повтор основу не убирает,
 * правка написания по hints — одно-два слова на ответ), поэтому порог высокий: сомнение — в пользу слов рассказчика.
 */
export const ANSWER_KEPT_MIN = 0.8;

/**
 * Л4a (флаг book_any_lang): чем текст редактора ИСКАЗИЛ слова рассказчика — пустой список, если ничем.
 *
 * Глава на языке рассказа складывается из слов рассказчика. Сервер берёт текстом истории текст редактора, если тот
 * остался на языке рассказа (origin.ts → originalText): редактор убрал слова-паразиты и вплёл ответы на уточнения. Но
 * промпт редактора написан для русского рассказа, и на другом языке он портит факты (eval 17.12, 4 потери из 4 — здесь):
 *   • год словами становится цифрами («жетпіс екінші жылы» → «1972 жылы», «у п'ятдесят четвертому» → «у 1954-му»);
 *   • ответ на уточнение переведён на русский посреди английского рассказа или пропал;
 *   • слово семьи «нормализовано»: «마마» → «омани» (правило корё мар для русского текста) или → «어머니».
 * Сборщик такого уже не исправит: он видит только текст редактора, а проверки главы сверяют её с ним же. Поэтому текст
 * редактора годится как оригинал, только если слова-факты рассказчика в нём целы: числа цифрами и словами, слова
 * родства и семьи, имена, письмо (нет слов другим письмом), и каждый ответ — основной и на уточнения — на месте.
 * Сверка — с `answers` (расшифровка: основной ответ, потом ответы на уточнения). Чистая функция.
 */
export function editDamage(story: Pick<SourceStory, "text" | "answers">, lang: ChapterLang | string): string[] {
  const rules = rulesOf(lang);
  const said = story.answers.map((a) => a.trim()).filter(Boolean);
  if (!rules || !said.length) return [];
  const text = story.text;
  const all = said.join("\n");
  if (text.trim() === said.join("\n\n").trim()) return [];
  const out: string[] = [];
  const [srcDigits, textDigits] = [digitsIn(all), digitsIn(text)];
  const lostDigits = [...srcDigits].filter((d) => !textDigits.has(d));
  const newDigits = [...textDigits].filter((d) => !srcDigits.has(d));
  if (lostDigits.length) out.push(`числа пропали: ${lostDigits.slice(0, 4).join(", ")}`);
  if (newDigits.length) out.push(`числа появились (сказано словами?): ${newDigits.slice(0, 4).join(", ")}`);
  const num = numeralDiff(all, text, rules);
  if (num.lost.length) out.push(`числа словами пропали: ${num.lost.slice(0, 4).join(", ")}`);
  if (num.extra.length) out.push(`числа словами появились: ${num.extra.slice(0, 4).join(", ")}`);
  const kin = [...new Set([...kinLost(all, text, rules), ...kinSwaps(all, text, rules)])];
  if (kin.length) out.push(`слово родства заменено: ${kin.slice(0, 4).join(", ")}`);
  const standard = standardSwaps(all, text, lang as ChapterLang) // rules есть — язык из CHAPTER_LANGS;
  if (standard.length) out.push(`слово семьи заменено стандартным: ${standard.slice(0, 4).join(", ")}`);
  const alien = foreignScriptWords(all, text);
  if (alien.length) out.push(`слова другим письмом: ${alien.slice(0, 4).join(", ")}`);
  const stem = (w: string) => rules.stemOf(fold(w));
  const textStems = new Set((fold(text).match(/[\p{L}\p{N}]+/gu) ?? []).map((t) => rules.stemOf(t)));
  if (rules.cased) {
    const names = midCapitals(all).filter((w) => !textStems.has(stem(w)));
    if (names.length) out.push(`имена пропали: ${names.slice(0, 4).join(", ")}`);
  }
  said.forEach((answer, i) => {
    const content = [...new Set((fold(answer).match(/[\p{L}\p{N}]+/gu) ?? []).filter((t) => t.length >= rules.minWord && !/^\d+$/.test(t)).map((t) => rules.stemOf(t)))];
    if (!content.length) return;
    const kept = content.filter((t) => textStems.has(t)).length / content.length;
    if (kept < ANSWER_KEPT_MIN) out.push(`${i === 0 ? "основной ответ" : `ответ на уточнение ${i}`} пропал или переведён (осталось ${Math.round(kept * 100)} % слов)`);
  });
  return out;
}

/**
 * Л4a: источник главы на языке рассказа, в котором слова рассказчика важнее текста редактора. История, чей текст
 * редактор исказил (editDamage), идёт в сборку словами рассказчика — основной ответ и ответы на уточнения, каждый своим
 * абзацем, наравне; заголовок и яркая фраза такой истории — не в счёт (их писал тот же редактор). Остальные истории —
 * как есть. Русская глава (lang = ru) — тот же объект, без единого изменения.
 */
export function speakerSource<T extends Pick<ChapterSource, "stories">>(src: T, lang: ChapterLang): T {
  if (!rulesOf(lang)) return src;
  let changed = false;
  const stories = src.stories.map((s) => {
    if (!editDamage(s, lang).length) return s;
    changed = true;
    // Л5b (#1373): слова рассказчика — расшифровка живой речи: лёгкая чистка паразитов и повторов (speech.ts), без ИИ
    return { ...s, text: speakerText(s.answers, lang), title: "", quote: "" };
  });
  return changed ? { ...src, stories } : src;
}

// ---------------- вход модели и хэш ----------------

export function assembleInput(src: ChapterSource, retryNote?: string): AiInput<"assemble"> {
  const ordered = orderStories(src.stories, src.birthYear);
  const ids = shortIds(ordered);
  const all = ordered.map((s) => s.text).join("\n");
  const words = [...familyWordsIn(all, familyVocabulary(src)).values()].slice(0, 120);
  const people = peopleOf(src).map((a) => a.slice(0, 3).join(" / ")).slice(0, 80);
  const repeats = repeatHints(src);
  return {
    storytellerName: src.storytellerName,
    gender: src.gender,
    block: src.block,
    chapterTitle: sourceTitle(src),
    stories: ordered.slice(0, 24).map((s) => {
      const item = spineItemOf(s.questionId, sourceBlocks(src));
      return {
        id: ids.get(s.id)!,
        ...(item ? { item: captionFor(item, src.gender) } : {}),
        question: s.question.slice(0, 400),
        title: s.title.slice(0, 300),
        text: s.text,
        quote: s.quote,
      };
    }),
    ...(words.length ? { familyWords: words } : {}),
    ...(people.length ? { people } : {}),
    ...(repeats.length ? { repeats } : {}),
    ...(retryNote ? { retry_note: retryNote.slice(0, 1200) } : {}),
  };
}

/**
 * Правило 04.12 «короткое перечисление — фразой, столбик — только для длинного перечня имён» (ladder.ts) меняет сборку
 * только у глав, в рассказах которых такое перечисление есть: фраза с тремя-четырьмя именами («Жили у нас Марат, Роза и
 * Тимур.») или она же, уже разложенная строками в тексте рассказа (правка #616). Только у них хэш источников другой —
 * глава пересоберётся; у остальных хэш прежний (ASSEMBLE_VERSION не меняем: пересобирать все главы всех семей незачем).
 */
function hasShortList(src: ChapterSource): boolean {
  const people = peopleOf(src);
  const hasPerson = (text: string) => {
    const toks = tokens(text);
    return people.filter((aliases) => aliases.some((a) => hasAlias(toks, a))).length;
  };
  return src.stories.some((s) => {
    const blocks = s.text.split(/\n{2,}/);
    return blocks.some((block, i) => {
      if (isLadderBlock(block)) return joinShortList(i > 0 ? (splitSentences(blocks[i - 1]!).at(-1) ?? null) : null, block.split("\n")) !== null;
      return splitParagraphs(block).flatMap(splitSentences).some((x) => hasPerson(x) >= 3 && isShortList(x, hasPerson));
    });
  });
}

/** Хэш источников главы: те же истории, тексты, костяк и правила → тот же хэш → главу не пересобираем. */
export function sourceHash(src: ChapterSource): string {
  const ordered = orderStories(src.stories, src.birthYear);
  return sha256(
    stableStringify({
      v: ASSEMBLE_VERSION,
      ...(hasShortList(src) ? { lists: "phrase" } : {}),
      // Q1: с флагом глава пересобирается (правки кодом другие); без флага хэш прежний
      ...(src.q1 ? { q1: 1 } : {}),
      block: src.block,
      // В1b: глава версии из нескольких разделов — свой хэш (апгрейд разделит её — пересоберётся); у остальных хэш прежний
      ...(src.blocks ? { blocks: src.blocks } : {}),
      gender: src.gender,
      name: src.storytellerName,
      packs: [...src.packs].sort(),
      stories: ordered.map((s) => ({ id: s.id, q: s.questionId, title: s.title, text: s.text, quote: s.quote, answers: s.answers, facts: s.facts, ...(s.from ? { from: s.from } : {}) })),
    }),
  );
}

// ---------------- пробелы ----------------

export interface ChapterGap {
  /** Пункт костяка: R3 */
  item: string;
  title: string;
  /** Вопросы банка, которые его закрывают */
  questions: string[];
}

/**
 * Пробелы главы (§3.4): must-пункты костяка семьи, на вопросы которых нет ни одной готовой истории. Пункты «только
 * мужчинам / женщинам» — по полу рассказчика (пол неизвестен — пункт не считаем пробелом). Уходят в book_chapters.gaps,
 * в /admin/chapters и в интервью (2c).
 */
export function chapterGaps(
  src: Pick<ChapterSource, "block" | "packs" | "stories" | "gender"> & Partial<Pick<ChapterSource, "blocks">>,
  /** #894 (флаг record_loop): вопросы, пропущенные рассказчиком (все сессии), — осознанный выбор, а не пробел */
  skipped: readonly string[] = [],
): ChapterGap[] {
  const passed = new Set(skipped.map((q) => q.replace(PACK_SUFFIX, "")));
  // #677: чужой кусок закрывает пункт, только если задел его полностью; частичный — пробел остаётся (интервью углубит)
  const stories = src.stories.filter((s) => s.from?.level !== "partial");
  const answered = new Set(stories.map((s) => (s.questionId ?? "").replace(PACK_SUFFIX, "")).filter(Boolean));
  const raw = new Set(stories.map((s) => s.questionId ?? ""));
  // В1b: у главы версии из нескольких разделов — пробелы всех её разделов
  return sourceBlocks(src)
    .flatMap((b) => spineFor(src.packs, b))
    .filter((i) => i.level === "must")
    .filter((i) => !i.when?.gender || i.when.gender === src.gender)
    .filter((i) => !i.questions.some((q) => raw.has(q) || answered.has(q.replace(PACK_SUFFIX, ""))))
    .filter((i) => !passed.has(i.questions[0]!.replace(PACK_SUFFIX, "")))
    .map((i) => ({ item: i.id, title: i.title, questions: [...i.questions] }));
}
