// Модель книги (I5): из глав семьи — порядок, оглавление, раздел «Слова внукам» (до #415 — «Слова деда»).
// Чистые функции без сервера и React — тестируются напрямую.
import { orderByLife } from "../order";
import { chapterText, type StoryTextRow } from "../texts";
import { chapterNumber, type ChapterPiece, type ChapterText, type ReadyChapter } from "../chapters";
import { pullQuote } from "../layout";
import { BLOCKS } from "@/content/questions/blocks";
import { genderFromAnswers, genderFromName, type NarratorGender } from "../narrator";
import { narratedBy, narratorNames, partKey, partPrefix, storiesOfNarrator } from "../narrators";
import { DEFAULT_BOOK_LANGS, type BookLang, type LifeBlock, type Story, type Storyteller } from "@/lib/types";
import type { FamilyWord } from "../level/words";
import type { RecipeCard } from "../level/recipe";

export type ChapterStory = Pick<
  Story,
  "id" | "block" | "title" | "title_ko" | "quote" | "quote_ko" | "text_ru" | "text_ko" | "sort_order" | "created_at" | "status" | "parent_story_id"
>;

/**
 * Рассказ книги. source (#685 / #735, флаг multi_topic) — у куска, который печатается в разделе без своих рассказов:
 * заголовок записи — название раздела, а «Из рассказа «…» (глава «…»)» — подпись под ним, не заголовок и не строка
 * оглавления. У обычных рассказов поля нет.
 */
export type BookStory = ChapterStory & {
  source?: string;
  /** Ф2 (#1614): чей рассказ — для книги нескольких рассказчиков (BookInput.narrators); без частей не читается */
  storyteller_id?: string | null;
};

/**
 * Ф2 (#1614, флаг book_editions): рассказчик книги нескольких рассказчиков — имя и годы для страницы части «Рассказывает …»,
 * пол подписей его глав и его готовые главы сборщика (по версии книги, как у первого).
 */
export interface NarratorInput {
  id: string;
  name: string;
  name_ko: string | null;
  birth_year: number | null;
  death_year: number | null;
  birth_place: string | null;
  gender?: NarratorGender;
  sections: readonly SectionInput[];
}

export interface BookInput {
  /** Название на обложке и в колонтитуле, например «Книга семьи Ким» */
  title: string;
  storyteller: Pick<Storyteller, "name" | "name_ko" | "birth_year" | "death_year" | "birth_place">;
  /** Фото рассказчика (jpg/png) или null */
  photo: Buffer | null;
  stories: BookStory[];
  /** Абсолютная ссылка на голос главы для QR (подписанная /listen/<id>?s=) */
  voiceUrl: (storyId: string) => string;
  /** Дед или бабушка (books.cover.elder, задаётся в базе — демо). Не задано — по полу рассказчика. */
  elder?: Elder;
  /**
   * #415: пол рассказчика — storytellers.gender, иначе пол человека древа (lib/book/build.ts). Не задано — по cover.elder,
   * потом по формам глаголов в русских текстах глав и по имени (lib/book/narrator.ts); не ясно — нейтральные подписи.
   */
  gender?: NarratorGender;
  builtAt?: Date;
  /**
   * #230: языки книги (families.book_langs), первый — основной. Не задано — ru, ko (как сейчас).
   * 1 язык — сплошной текст без второго языка; 2 — глава на основном, следом на втором (RU | KR как сейчас).
   * #231: второй язык — ko (как сейчас) или kk (флаг lang_kk); тексты kk — из story_texts (`texts`).
   */
  langs?: readonly BookLang[];
  /** #231: строки story_texts глав — для языков без колонок в stories (kk). */
  texts?: readonly StoryTextRow[];
  /** #235 / #415: древо после оглавления («Наша семья», ветви, лесенка); нет — книга как раньше */
  tree?: BookTree | null;
  /**
   * #340 (флаг lang_change): докупленные языки сверх базовой пары («Добавить язык», book_langs[2…]) — отдельной частью
   * в конце книги: те же главы целиком на этом языке. Пусто / не задано — книга как раньше (байт в байт).
   */
  extraLangs?: readonly BookLang[];
  /**
   * #464 (флаг book_assembler): готовые главы сборщика по разделам (слой book_chapters, lib/book/chapters.ts). Раздел
   * с готовой главой печатается одним связным текстом с одним QR; его истории отдельными главами не печатаются.
   * Пусто / не задано — книга историями, как раньше (байт в байт).
   */
  sections?: readonly SectionInput[];
  /**
   * Волна 3a (флаг book_assembler): вставки уровня книги — «Слова нашей семьи» (слова семьи со значениями из словаря
   * семьи и глоссария пакета) и «Наказ внукам» (дословные фразы рассказчика из «Слов внукам» с QR на свои истории).
   * Не задано / пусто — книга как раньше (байт в байт).
   */
  inserts?: BookInserts | null;
  /**
   * Чат D (#850, флаг chapter_polish): строка под названием книги на обложке — «Литературная запись по рассказам …»
   * (lib/book/literary.ts), когда хотя бы одна глава — литературная запись. Не задано — обложка как раньше (байт в байт).
   */
  literary?: string | null;
  /**
   * Ф2 (флаг accounts_v1): выноска-цитата истории по правилу вёрстки (lib/book/layout.ts) — у короткой истории её нет,
   * цитата, повторяющая первое предложение, не печатается. Не задано — как раньше (байт в байт).
   */
  pullQuotes?: boolean;
  /**
   * Д4b (флаг design_v3): вид PDF — "v3" «Голос в доме» (./document-v3.tsx). Не задано — книга как раньше (байт в байт).
   * Входит в хэш состава книги (lib/book/background.ts): включили флаг — PDF пересоберётся, а не возьмётся прежний.
   */
  design?: "v3";
  /**
   * Л2c (#1336, флаг book_any_lang): книга на любых 1–2 языках, которую прежняя модель не умеет (основной не русский или
   * второй en / uk) — печатается своим документом (./any.ts, ./document-any.tsx). Не задано — книга как раньше (байт в байт).
   */
  any?: import("./any").AnyBookInput;
  /**
   * В1b (#1493, флаг book_editions): названия глав версии из нескольких разделов по разделу-«голове» (Короткая: «Детство и
   * юность»…) — в заголовке главы и оглавлении; рассказы вошедших разделов приходят с разделом «головы» (lib/book/build.ts).
   * Не задано — названия разделов, как раньше (байт в байт).
   */
  chapterTitles?: Partial<Record<LifeBlock, Readonly<Record<BookLang, string>>>>;
  /**
   * А3 (#1552, флаг audiobook_v1): QR «Аудиокнига» на обложке — подписанная ссылка /listen/audiobook/<семья>?s= и подпись на
   * основном языке книги. Только когда аудиокнига куплена; не задано — обложка как раньше (байт в байт).
   */
  audiobook?: CoverAudiobook | null;
  /**
   * Ф2 (#1614, флаг book_editions): рассказчики книги по порядку, когда глав у двух и больше (первый — тот, что на обложке,
   * его главы — `sections`). Книга печатается частями «Рассказывает …»: у каждого свои главы и «Слова внукам», свой пол
   * подписей; рассказы делятся по `stories[].storyteller_id`. Не задано или один — книга как раньше (байт в байт).
   */
  narrators?: readonly NarratorInput[];
  /**
   * Ф3 (#2170, флаг book_photos_v1): фото в начале глав и разделов (./photos.ts) — только вид v3. Не задано или пусто — книга как раньше
   * (байт в байт).
   */
  photos?: readonly import("./photos").BookPhotoInput[];
}

/** А3: QR аудиокниги на обложке. */
export interface CoverAudiobook {
  url: string;
  label: string;
}

/** Раздел карты жизни для подписи главы: у главы версии из нескольких разделов — её название (В1b), иначе — раздела. */
function blockMeta(input: Pick<BookInput, "chapterTitles">, id: LifeBlock | null | undefined): (typeof BLOCKS)[number] | undefined {
  const b = id ? BLOCKS.find((x) => x.id === id) : undefined;
  const t = id ? input.chapterTitles?.[id] : undefined;
  return b && t ? { ...b, ...t, id: b.id } : b;
}

/** Волна 3a: вставки уровня книги (lib/book/level). */
export interface BookInserts {
  /** «Слова нашей семьи» — в порядке появления в книге; пусто — вставки нет */
  words?: readonly FamilyWord[];
  /**
   * «Наказ внукам»: фразы дословно и ссылка QR на голос этих историй; нет фраз — вставки нет. translations (#548) — по
   * фразе, на других языках книги; языка у фразы нет — годного перевода нет, фраза только в основной части.
   */
  behest?: { phrases: readonly string[]; voiceUrl: string; translations?: readonly Partial<Record<SecondLang, string>>[] } | null;
  /**
   * #452 (подфлаг family_recipe): «Рецепт семьи» — карточки рецептов (до двух) с годными переводами. Карточка печатается
   * в главе о блюде, сразу за абзацем о нём (перевод — на странице второго языка); истории рецепта в книге нет — карточки нет.
   */
  recipes?: readonly RecipeCard[];
  /**
   * Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — рецепты, записанные отдельным блоком: раздел после «Наказа
   * внукам», перед выходными данными; страница на рецепт — карточка, её годный перевод на второй язык книги и QR голоса
   * рецепта (voiceUrl). Нет — раздела нет (книга как раньше, байт в байт).
   */
  familyRecipes?: readonly FamilyRecipePage[];
  /**
   * В2a (#1487, флаг book_editions): «Внуки спрашивают» — вопрос родных (цитата, имя, возраст) и ответ словами рассказчика
   * (без перестановок и мостиков), QR на голос ответа. Раздел после «Рецептов нашей семьи». Нет — раздела нет (как раньше).
   */
  kinAsks?: readonly KinAskPage[];
  /**
   * В2b (#1485, флаг book_editions): глава «Голоса семьи» — 1–3 цитаты родных с подписью «Имя, кто» и QR к каждому голосу.
   * Подписи (заголовок, вступление, QR) — готовые строки на основном языке книги. Нет голосов — главы нет (байт в байт).
   */
  familyVoices?: FamilyVoicesInsert | null;
}

/** В2a: одна пара «вопрос → ответ» главы «Внуки спрашивают». voiceUrl — у ответа голосом (у текстового ответа QR нет). */
export interface KinAskPage {
  id: string;
  question: string;
  by: string;
  age: number | null;
  answer: string;
  voiceUrl?: string;
}

/** В2b: глава «Голоса семьи» — заголовок, вступление, подпись QR и голоса по порядку записи. */
export interface FamilyVoicesInsert {
  title: string;
  lead: string;
  qrLabel: string;
  voices: readonly { id: string; text: string; signature: string; lang?: string | null; voiceUrl: string }[];
}

/** Д8b: страница раздела «Рецепты нашей семьи» — карточка с переводами и ссылка QR на голос рецепта. */
export type FamilyRecipePage = RecipeCard & {
  voiceUrl: string;
  /** Л3a (#1337, флаг book_any_lang): язык карточки (слова рассказчика), если это не русский — для книги на любом языке */
  lang?: BookLang;
};

/** Ключи вставок в карте страниц оглавления. */
export const INSERT_KEY = { words: "insert:words", behest: "insert:behest", recipes: "insert:recipes", voices: "insert:voices", kin: "insert:kin" } as const;

/** #464: готовая глава раздела и ссылка одного QR главы (страница голосов главы). */
export interface SectionInput {
  block: LifeBlock;
  texts: ReadyChapter["texts"];
  /** Истории главы по порядку (stories.id) */
  storyOrder: readonly string[];
  voiceUrl: string;
  /**
   * #735: рассказы ДРУГИХ разделов, чьи куски вошли в главу (stories.id). Глава из одних кусков своих рассказов не
   * имеет — печатается, пока в книге есть хотя бы один такой рассказ. Кусков нет — поля нет.
   */
  pieces?: readonly string[];
}

export type Elder = "grandfather" | "grandmother";

/**
 * #415 вариант 4 «ядро + ветви + лесенка»: печатная карточка человека (без фото) ≈ 74 × 44 pt — имя до 2 строк 8 pt,
 * имя по-корейски (книга с KO), годы, кем приходится рассказчику.
 */
export interface BookTreePerson {
  name: string;
  /** Имя по-корейски (книга с KO) */
  nameKo: string | null;
  years: string | null;
  /** Кем приходится рассказчику книги («мама», «жена»); у рассказчика — null */
  label: string | null;
  viewer: boolean;
  /** #457: где родился(-ась) — у людей древа (не рассказчиков), если вписала семья */
  place?: string | null;
}

/** Ряд поколения: подпись (RU + второй язык книги) и капсулы — пара / один человек */
export interface BookTreeRow {
  title: string | null;
  second: string | null;
  units: BookTreePerson[][];
  /** Р4б, только ветви древа семьи: строка не разрывается между страницами; true — продолжение того же ряда, без черты сверху */
  joined?: boolean;
}

/** Ребёнок рассказчика на «ядре»: он с супругом, его дети списком имён; большая семья — своя страница «Ветвь <имя>» */
export interface BookTreeChild {
  unit: BookTreePerson[];
  /** Внуки рассказчика — именами под родителем */
  grandchildren: string[];
  /** Ключ страницы «Ветвь <имя>» (карта страниц оглавления) — на ядре «семья — стр. N»; нет — без ветви */
  branch: string | null;
}

/** «Наша семья» — всегда одна страница A5 */
export interface BookTreeCore {
  /** Бабушки и дедушки, родители (по ≤ 4 карточки) */
  rows: BookTreeRow[];
  /** Рассказчик с супругом */
  narrator: { title: string; second: string | null; unit: BookTreePerson[]; siblings: string[] };
  /** Дети с супругами (подряды по 4 карточки), внуки — списком под своим родителем */
  children: { title: string | null; second: string | null; list: BookTreeChild[] } | null;
  /** Внуки без известного родителя — строкой внизу */
  looseGrandchildren: string[];
}

/** «Ветвь <имя>»: ребёнок рассказчика и его потомки рядами */
export interface BookTreeBranch {
  key: string;
  name: string;
  rows: BookTreeRow[];
  /** Р4б: не ветвь, а страница «Ещё родные» древа семьи — люди без потомков, которых нет на ядре */
  rest?: boolean;
}

/** «Лесенка»: родословная по одной линии, только имена — от самого старшего к рассказчику */
export interface BookTreeLadder {
  title: string;
  second: string | null;
  names: string[];
}

/** #235 → #415: древо в книге (только при флаге family_tree у семьи) */
export interface BookTree {
  core: BookTreeCore;
  branches: BookTreeBranch[];
  ladder: BookTreeLadder | null;
  /** Р4б (флаг family_names): древо всей семьи — из всех книг владельца, снимок на эту дату (ISO). Нет — древо этой книги, как раньше */
  asOf?: string;
  /** #2013: семья правила это древо (люди или связи) — тогда под ним «поправлено семьёй» */
  edited?: true;
}

/** Второй язык, который книга умеет печатать (шрифт и подписи — document.tsx). */
export type SecondLang = "ko" | "kk";

/**
 * Глава книги. Поля *Ko — текст на **втором** языке книги (BookModel.second): корейский (как с I5) или казахский
 * (#231) — имена остались с тех пор, когда второй язык был только корейский.
 */
export interface BookChapter {
  id: string;
  block: LifeBlock | null;
  blockRu: string;
  blockKo: string;
  title: string;
  titleKo: string | null;
  quote: string | null;
  quoteKo: string | null;
  textRu: string;
  textKo: string | null;
  voiceUrl: string;
  /** #735: подпись «Из рассказа «…» (глава «…»)» под заголовком — кусок в разделе без своих рассказов (BookStory.source) */
  source?: string;
}

/** #464: текст главы-раздела на одном языке — подзаголовок, эпиграф, абзацы с подзаголовками и «лесенкой». */
export interface SectionBody {
  title: string | null;
  epigraph: string | null;
  pieces: ChapterPiece[];
}

/** #464: перевод истории внутри главы-раздела — когда перевода главы целиком нет, второй язык печатаем историями. */
export interface SectionStory {
  id: string;
  title: string;
  quote: string | null;
  text: string;
}

/**
 * #464 (флаг book_assembler): глава = раздел карты жизни одним связным текстом («Глава 1 · Корни»), один QR на главу.
 * Второй язык книги: перевод главы целиком (`second`), а если его нет (не готов / не прошёл проверки) — переводы
 * историй главы по порядку (`secondStories`), как печатались раньше.
 */
export interface SectionChapter {
  /** Ключ главы в карте страниц оглавления */
  key: string;
  block: LifeBlock;
  number: number;
  blockRu: string;
  blockKo: string;
  ru: SectionBody;
  second: SectionBody | null;
  secondStories: SectionStory[];
  /** Ссылка одного QR главы — страница всех голосов главы по порядку */
  voiceUrl: string;
  /** Истории, из которых собрана глава (есть в книге) */
  storyIds: string[];
}

/** #464: единица книги по порядку страниц — история (как раньше) или глава-раздел. */
export type BookUnit = { kind: "story"; chapter: BookChapter } | { kind: "section"; section: SectionChapter };

/** #340: глава в части «Ещё один язык книги» — только текст на этом языке (голос — по QR в главе выше). */
export interface ExtraChapter {
  id: string;
  /** Подпись раздела над заголовком: блок карты жизни (ko — по-корейски, kk — по-русски, как в RU + KZ) */
  block: string;
  title: string;
  quote: string | null;
  text: string;
  /** #464: глава-раздел, переведённая целиком, — абзацы с подзаголовками и «лесенкой» (text тогда — тот же текст подряд) */
  pieces?: ChapterPiece[];
}

/** #340: часть книги на докупленном языке */
export interface ExtraPart {
  lang: SecondLang;
  chapters: ExtraChapter[];
}

export interface TocGroup {
  ru: string;
  ko: string;
  chapters: BookChapter[];
  /** #464: глава-раздел этого блока (строка оглавления «Глава N. …») */
  section?: SectionChapter;
  /** #515: номер главы у раздела без собранной главы — только в книге с главами-разделами («ГЛАВА 2 · ДЕТСТВО») */
  number?: number;
}

/**
 * Ф2 (#1614): тело книги одного рассказчика — главы по порядку страниц, оглавление, «Слова внукам», пол подписей. BookModel —
 * тело первого рассказчика; части других рассказчиков — `BookModel.parts`.
 */
export interface NarratorBody {
  storyteller: BookInput["storyteller"];
  gender: NarratorGender;
  units: BookUnit[];
  groups: TocGroup[];
  sections: SectionChapter[];
  chapters: BookChapter[];
  legacy: { ru: string; ko: string; chapters: BookChapter[]; section?: SectionChapter };
}

/** Ф2 (#1614): подпись части «Рассказывает …» — по-русски и (книга с корейским) по-корейски. */
export interface NarratorCaption {
  /** Ключ страницы части в карте страниц оглавления */
  key: string;
  ru: string;
  ko: string | null;
  years: string | null;
}

/** Ф2 (#1614): часть книги второго и следующих рассказчиков. */
export interface NarratorPart extends NarratorBody {
  id: string;
  caption: NarratorCaption;
}

export interface BookModel {
  title: string;
  /**
   * Ф2 (#1614, флаг book_editions): книга нескольких рассказчиков — подпись части первого рассказчика, части остальных и
   * имена на обложке. Нет — книга одного рассказчика (как раньше).
   */
  narrator?: NarratorCaption;
  parts?: NarratorPart[];
  coverName?: string;
  /** А3: QR аудиокниги на обложке (нет — обложка как раньше) */
  audiobook: CoverAudiobook | null;
  storyteller: BookInput["storyteller"];
  years: string | null;
  photo: Buffer | null;
  chapters: BookChapter[];
  /** Главы в порядке книги без legacy, по блокам карты жизни */
  groups: TocGroup[];
  /** #415: пол рассказчика для подписей («её / его голосом»); null — нейтрально («голосом рассказчика») */
  gender: NarratorGender;
  /** #464: обычные (не «Слова внукам») главы по порядку страниц: глава-раздел, затем истории раздела, не вошедшие в неё */
  units: BookUnit[];
  /** #464: главы-разделы книги (пусто — книга историями, как раньше) */
  sections: SectionChapter[];
  /** Раздел «Слова внукам» в конце (пусто — раздела нет); section — «Слова внукам» одной главой сборщика (#464) */
  legacy: { ru: string; ko: string; chapters: BookChapter[]; section?: SectionChapter };
  builtAt: Date;
  /** Языки книги, первый — основной (#230) */
  langs: BookLang[];
  /** Второй язык книги, который печатаем: ko (как сейчас) или kk (#231); null — книга на одном языке */
  second: SecondLang | null;
  /** #235: страница древа (null / нет — нет) */
  tree?: BookTree | null;
  /** #340: части на докупленных языках (пусто — книга как раньше) */
  extras: ExtraPart[];
  /** Волна 3a: вставки уровня книги; words пуст и behest null — вставок нет */
  inserts: { words: FamilyWord[]; behest: { phrases: string[]; voiceUrl: string; translations?: Partial<Record<SecondLang, string>>[] } | null; recipes?: RecipeCard[]; familyRecipes?: FamilyRecipePage[]; familyVoices?: FamilyVoicesInsert; kinAsks?: KinAskPage[] };
  /** Чат D (#850): строка под названием книги; нет — обложка как раньше */
  literary?: string;
}

/**
 * #415: раздел наказов — «Слова внукам» везде (как на странице книги), а не «Слова деда / бабушки».
 * Корейская строка — как в content/questions/ko-review.md (legacy-05).
 */
export const LEGACY_TITLE = { ru: "Слова внукам", ko: "손주에게 남기는 말" } as const;

/**
 * Дед или бабушка по имени: отчество/фамилия на -овна/-евна/-ична/-ова/-ева/-ина/-ая/-ская
 * или слово «бабушка» → бабушка; иначе дед. Корейские имена (Ким Чер Су) не различаются — тогда
 * решает books.cover.elder (задаётся в базе), а по умолчанию — дед, как в сценарии питча.
 */
export function guessElder(name: string): Elder {
  const n = name.toLowerCase().replace(/ё/g, "е");
  if (/(бабушк|баба|омани|хальмони|할머니)/.test(n)) return "grandmother";
  if (/(дедушк|дед\b|аппади|харабоджи|할아버지)/.test(n)) return "grandfather";
  const words = n.split(/\s+/).filter(Boolean);
  if (words.some((w) => /(овна|евна|ична|инична)$/.test(w))) return "grandmother";
  if (words.some((w) => w.length > 3 && /(ова|ева|ина|ская|цкая)$/.test(w))) return "grandmother";
  return "grandfather";
}

/** «1941–2020» или «род. 1941» */
export function bookYears(st: Pick<Storyteller, "birth_year" | "death_year">): string | null {
  if (!st.birth_year) return null;
  return st.death_year ? `${st.birth_year}–${st.death_year}` : `род. ${st.birth_year}`;
}

/** Глава годится в книгу: готова, не ответ на уточнение, есть русский текст. */
export function isBookChapter(s: ChapterStory): boolean {
  return s.status === "ready" && !s.parent_story_id && Boolean(s.text_ru?.trim());
}

/** Порядок книги: разделы карты жизни (content/questions) → время записи. */
export function orderChapters<T extends ChapterStory>(stories: T[]): T[] {
  return orderByLife(stories);
}

/** Текст главы → абзацы (пустые строки и одиночные переводы строки — границы абзацев). */
export function paragraphs(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** #464: ключ главы-раздела в карте страниц оглавления (id историй — uuid, не пересекаются). */
export const sectionKey = (block: LifeBlock) => `section:${block}`;

const sectionBody = (t: ChapterText): SectionBody => ({ title: t.title, epigraph: t.epigraph, pieces: t.pieces });

/** Текст кусков главы подряд (проверка шрифта, определение пола по глаголам). */
export function piecesText(pieces: readonly ChapterPiece[]): string {
  return pieces.map((p) => (p.kind === "ladder" ? p.lines.join("\n") : p.text)).join("\n\n");
}

/** #735: рассказы других разделов, чьи куски вошли в главу и которые есть в книге. */
const piecesInBook = (sec: SectionInput, all: readonly BookChapter[]) => (sec.pieces ?? []).filter((id) => all.some((c) => c.id === id && c.block !== sec.block));

/**
 * Разделы, которые есть в книге, — для номера главы («Глава 3»): разделы рассказов и (#735) разделы глав из одних
 * кусков — своих рассказов у такого раздела нет, а глава есть. Без кусков — те же разделы рассказов, что раньше.
 */
function presentBlocks(list: readonly SectionInput[], all: readonly BookChapter[]): (LifeBlock | null)[] {
  return [...all.map((c) => c.block), ...list.filter((sec) => piecesInBook(sec, all).length > 0).map((sec) => sec.block)];
}

/**
 * #464: главы-разделы книги. Раздел печатается главой, только если его истории есть в книге (готовы); глава, у которой
 * не осталось ни одной истории (удалены, перезаписаны), не печатается — раздел идёт историями.
 * #735 (флаг multi_topic): глава из одних кусков чужих рассказов (sec.pieces) печатается, пока эти рассказы есть в книге;
 * сами рассказы остаются в своих разделах (storyIds — только свои рассказы раздела).
 * Ф2 (#1614): prefix — ключи глав части второго рассказчика (у первого пусто: ключи как раньше).
 */
function composeSections(input: BookInput, list: readonly SectionInput[], all: readonly BookChapter[], second: SecondLang | null, ko: boolean, prefix = ""): SectionChapter[] {
  const out: SectionChapter[] = [];
  const present = presentBlocks(list, all);
  for (const sec of list) {
    if (out.some((x) => x.block === sec.block)) continue;
    const inBook = sec.storyOrder.map((id) => all.find((c) => c.id === id && c.block === sec.block)).filter((c): c is BookChapter => Boolean(c));
    if (!inBook.length && !piecesInBook(sec, all).length) continue;
    const block = blockMeta(input, sec.block);
    const tr = second ? sec.texts[second] : undefined;
    out.push({
      key: `${prefix}${sectionKey(sec.block)}`,
      block: sec.block,
      number: chapterNumber(sec.block, present),
      blockRu: block?.ru ?? "Рассказ",
      blockKo: ko ? (block?.ko ?? "이야기") : "",
      ru: sectionBody(sec.texts.ru),
      second: tr ? sectionBody(tr) : null,
      // перевода главы целиком нет — второй язык печатаем переводами историй главы, по порядку главы
      secondStories:
        tr || !second ? [] : inBook.filter((c) => c.textKo).map((c) => ({ id: c.id, title: c.titleKo ?? c.title, quote: c.quoteKo, text: c.textKo! })),
      voiceUrl: sec.voiceUrl,
      storyIds: inBook.map((c) => c.id),
    });
  }
  return out.sort((a, b) => a.number - b.number);
}

/** Тело книги одного рассказчика (Ф2, #1614: у книги нескольких рассказчиков — у каждого своё). */
interface ComposedBody {
  all: BookChapter[];
  sections: SectionChapter[];
  units: BookUnit[];
  groups: TocGroup[];
  legacyChapters: BookChapter[];
  legacySection: SectionChapter | undefined;
  ordered: BookChapter[];
}

function composeBody(input: BookInput, stories: readonly BookStory[], list: readonly SectionInput[], second: SecondLang | null, ko: boolean, prefix = ""): ComposedBody {
  const all: BookChapter[] = orderChapters(stories.filter(isBookChapter)).map((s, i) => {
    const block = blockMeta(input, s.block);
    // второй язык: ko — колонки (как сейчас), kk — строка story_texts (#231); нет перевода — глава только по-русски
    const tr = second === "kk" ? chapterText(s, input.texts ?? [], "kk") : { title: s.title_ko, text: s.text_ko, quote: s.quote_ko };
    return {
      id: s.id,
      block: s.block,
      blockRu: block?.ru ?? "Рассказ",
      blockKo: ko ? (block?.ko ?? "이야기") : "",
      title: s.title?.trim() || `Рассказ ${i + 1}`,
      titleKo: (second && tr.title?.trim()) || null,
      quote: input.pullQuotes ? pullQuote(s.quote, s.text_ru) : s.quote?.trim() || null,
      quoteKo: input.pullQuotes ? (second && pullQuote(tr.quote, tr.text, s.text_ru)) || null : (second && tr.quote?.trim()) || null,
      textRu: s.text_ru!.trim(),
      textKo: (second && tr.text?.trim()) || null,
      voiceUrl: input.voiceUrl(s.id),
      ...(s.source?.trim() ? { source: s.source.trim() } : {}),
    };
  });

  // #464: истории, вошедшие в главу-раздел, отдельными главами не печатаются; остальные — как раньше
  const sections = composeSections(input, list, all, second, ko, prefix);
  const covered = new Set(sections.flatMap((x) => x.storyIds));
  const chapters = covered.size ? all.filter((c) => !covered.has(c.id)) : all;

  // порядок страниц обычных глав: разделы карты жизни; в разделе — глава-раздел, затем его истории (как были)
  const regular = chapters.filter((c) => c.block !== "legacy");
  const units: BookUnit[] = [];
  for (const b of BLOCKS) {
    if (b.id === "legacy") continue;
    const section = sections.find((x) => x.block === b.id);
    if (section) units.push({ kind: "section", section });
    for (const ch of regular) if (ch.block === b.id) units.push({ kind: "story", chapter: ch });
  }
  for (const ch of regular) if (!BLOCKS.some((b) => b.id === ch.block)) units.push({ kind: "story", chapter: ch });

  const groups: TocGroup[] = [];
  const present = presentBlocks(list, all);
  for (const u of units) {
    if (u.kind === "section") {
      groups.push({ ru: u.section.blockRu, ko: u.section.blockKo, chapters: [], section: u.section });
      continue;
    }
    const ch = u.chapter;
    const last = groups.at(-1);
    if (last && last.ru === ch.blockRu) last.chapters.push(ch);
    else groups.push({ ru: ch.blockRu, ko: ch.blockKo, chapters: [ch], ...(sections.length && ch.block ? { number: chapterNumber(ch.block, present) } : {}) });
  }
  const legacyChapters = chapters.filter((c) => c.block === "legacy");
  const legacySection = sections.find((x) => x.block === "legacy");
  return { all, sections, units, groups, legacyChapters, legacySection, ordered: [...regular, ...legacyChapters] };
}

/** Единицы тела по порядку страниц, «Слова внукам» в конце (для частей на докупленных языках). */
const bodyUnits = (b: ComposedBody): BookUnit[] => [
  ...b.units,
  ...(b.legacySection ? [{ kind: "section" as const, section: b.legacySection }] : []),
  ...b.legacyChapters.map((chapter) => ({ kind: "story" as const, chapter })),
];

const legacyOf = (b: ComposedBody, ko: boolean): BookModel["legacy"] => ({ ru: LEGACY_TITLE.ru, ko: ko ? LEGACY_TITLE.ko : "", chapters: b.legacyChapters, ...(b.legacySection ? { section: b.legacySection } : {}) });

/** Ф2 (#1614): подпись части «Рассказывает …» (ko — именем по-корейски, если оно есть). */
function captionOf(n: NarratorInput, ko: boolean): NarratorCaption {
  return { key: partKey(n.id), ru: narratedBy(n.name, "ru"), ko: ko ? narratedBy(n.name_ko?.trim() || n.name, "ko") : null, years: bookYears(n) };
}

export function composeBook(input: BookInput): BookModel {
  const langs = input.langs?.length ? [...input.langs] : [...DEFAULT_BOOK_LANGS];
  const second: SecondLang | null = langs.length > 1 && (langs[1] === "ko" || langs[1] === "kk") ? langs[1] : null;
  const ko = second === "ko";
  // Ф2 (#1614, флаг book_editions): несколько рассказчиков — тело первого из его рассказов, остальные — частями
  const narrators = input.narrators && input.narrators.length > 1 ? input.narrators : null;
  const main = composeBody(input, narrators ? storiesOfNarrator(input.stories, narrators, 0) : input.stories, input.sections ?? [], second, ko);
  const parts = (narrators ?? []).slice(1).flatMap((n, i): { n: NarratorInput; b: ComposedBody; prefix: string }[] => {
    const prefix = partPrefix(i + 1, n.id);
    const b = composeBody(input, storiesOfNarrator(input.stories, narrators!, i + 1), n.sections, second, ko, prefix);
    return b.ordered.length || b.sections.length ? [{ n, b, prefix }] : [];
  });
  const all = [...main.all, ...parts.flatMap((p) => p.b.all)];
  // #340 / Ф2: глава-раздел докупленного языка — по ключу главы (у части — со своим префиксом)
  const inputs = new Map<string, SectionInput>();
  for (const sec of input.sections ?? []) if (!inputs.has(sectionKey(sec.block))) inputs.set(sectionKey(sec.block), sec);
  for (const p of parts) for (const sec of p.n.sections) if (!inputs.has(`${p.prefix}${sectionKey(sec.block)}`)) inputs.set(`${p.prefix}${sectionKey(sec.block)}`, sec);
  const extras = extraParts(input, langs, second, [...bodyUnits(main), ...parts.flatMap((p) => bodyUnits(p.b))], (sec) => inputs.get(sec.key));
  // #415: пол — явный (рассказчик / древо), иначе cover.elder, иначе по русским ответам и имени; не ясно — null
  const gender: NarratorGender =
    input.gender ??
    (input.elder === "grandmother" ? "f" : input.elder === "grandfather" ? "m" : null) ??
    genderFromAnswers(main.all.map((c) => c.textRu)) ??
    genderFromName(input.storyteller.name);
  const narratorParts: NarratorPart[] = parts.map(({ n, b }) => ({
    id: n.id,
    caption: captionOf(n, ko),
    storyteller: { name: n.name, name_ko: n.name_ko, birth_year: n.birth_year, death_year: n.death_year, birth_place: n.birth_place },
    gender: n.gender ?? genderFromAnswers(b.all.map((c) => c.textRu)) ?? genderFromName(n.name),
    units: b.units,
    groups: b.groups,
    sections: b.sections,
    chapters: b.ordered,
    legacy: legacyOf(b, ko),
  }));

  return {
    title: input.title,
    audiobook: input.audiobook ?? null,
    storyteller: input.storyteller,
    years: bookYears(input.storyteller),
    photo: input.photo,
    // порядок страниц: обычные главы, затем «Слова внукам»
    chapters: main.ordered,
    groups: main.groups,
    units: main.units,
    sections: main.sections,
    gender,
    legacy: legacyOf(main, ko),
    builtAt: input.builtAt ?? new Date(),
    langs,
    second,
    tree: input.tree ?? null,
    extras,
    inserts: {
      words: [...(input.inserts?.words ?? [])],
      behest: input.inserts?.behest?.phrases.length
        ? {
            phrases: [...input.inserts.behest.phrases],
            voiceUrl: input.inserts.behest.voiceUrl,
            // #548: переводы — только если есть хоть один (иначе модель байт в байт как раньше)
            ...(input.inserts.behest.translations?.some((t) => Object.keys(t).length) ? { translations: input.inserts.behest.translations.map((t) => ({ ...t })) } : {}),
          }
        : null,
      // #452: рецепты — только те, чья история есть в книге; нет ни одного — ключа нет (модель как раньше)
      ...(recipesIn(input, all).length ? { recipes: recipesIn(input, all) } : {}),
      // Д8b: «Рецепты нашей семьи» — нет ни одного — ключа нет (модель как раньше)
      ...(input.inserts?.familyRecipes?.length
        ? { familyRecipes: input.inserts.familyRecipes.map((r) => ({ ...r, ingredients: [...r.ingredients], steps: [...r.steps], tr: { ...r.tr } })) }
        : {}),
      // В2a: «Внуки спрашивают» — нет ни одного ответа — ключа нет (модель как раньше)
      ...(input.inserts?.kinAsks?.length ? { kinAsks: input.inserts.kinAsks.map((k) => ({ ...k })) } : {}),
      // В2b: «Голоса семьи» — нет ни одного голоса — ключа нет (модель как раньше)
      ...(input.inserts?.familyVoices?.voices.length ? { familyVoices: { ...input.inserts.familyVoices, voices: input.inserts.familyVoices.voices.map((v) => ({ ...v })) } } : {}),
    },
    ...(input.literary?.trim() ? { literary: input.literary.trim() } : {}),
    // Ф2 (#1614): части по рассказчикам — только когда у второго есть главы; иначе полей нет (книга как раньше)
    ...(narratorParts.length
      ? { narrator: captionOf(narrators![0]!, ko), parts: narratorParts, coverName: narratorNames([narrators![0]!.name, ...narratorParts.map((p) => p.storyteller.name)]) }
      : {}),
  };
}

/** #452: рецепты, история которых печатается в книге (готова и не удалена). */
function recipesIn(input: BookInput, all: readonly BookChapter[]): RecipeCard[] {
  return (input.inserts?.recipes ?? []).filter((r) => all.some((c) => c.id === r.storyId)).map((r) => ({ ...r, ingredients: [...r.ingredients], steps: [...r.steps], tr: { ...r.tr } }));
}

/**
 * #340: части на докупленных языках — в порядке глав книги («Слова внукам» в конце), только главы с переводом на этот
 * язык. Язык, который уже основной или второй в книге, повторно не печатаем. ko — колонки / строка story_texts,
 * kk — строка story_texts (тот же chapterText, что у второго языка).
 * #464: глава-раздел — переводом главы целиком, если он готов на этом языке; иначе — переводами её историй, как раньше.
 */
function extraParts(input: BookInput, langs: readonly BookLang[], second: SecondLang | null, ordered: readonly BookUnit[], sectionInput: (sec: SectionChapter) => SectionInput | undefined): ExtraPart[] {
  const stories = new Map(input.stories.map((s) => [s.id, s]));
  const parts: ExtraPart[] = [];
  for (const lang of input.extraLangs ?? []) {
    if ((lang !== "ko" && lang !== "kk") || lang === langs[0] || lang === second || parts.some((p) => p.lang === lang)) continue;
    const chapters: ExtraChapter[] = [];
    const story = (id: string, fallbackTitle: string) => {
      const s = stories.get(id);
      if (!s) return;
      const tr = chapterText(s, input.texts ?? [], lang);
      const text = tr.text?.trim();
      if (!text) return;
      const block = blockMeta(input, s.block);
      const legacy = s.block === "legacy";
      chapters.push({
        id,
        block: lang === "ko" ? (legacy ? "당부" : (block?.ko ?? "이야기")) : legacy ? "Наказ" : (block?.ru ?? "Рассказ"),
        title: tr.title?.trim() || fallbackTitle,
        quote: tr.quote?.trim() || null,
        text,
      });
    };
    for (const u of ordered) {
      if (u.kind === "story") {
        story(u.chapter.id, u.chapter.title);
        continue;
      }
      const sec = u.section;
      const tr = sectionInput(sec)?.texts[lang];
      if (!tr) {
        for (const id of sec.storyIds) story(id, stories.get(id)?.title?.trim() || sec.blockRu);
        continue;
      }
      const block = blockMeta(input, sec.block);
      const label = lang === "ko" ? (block?.ko ?? "이야기") : sec.blockRu;
      chapters.push({ id: sec.key, block: label, title: tr.title ?? label, quote: tr.epigraph, text: piecesText(tr.pieces), pieces: tr.pieces });
    }
    if (chapters.length) parts.push({ lang, chapters });
  }
  return parts;
}
