// Л2c (#1336, флаг book_any_lang): модель PDF книги на любых 1–2 языках. Прежняя модель (./model.ts) устроена «русский
// основным, второй — ko / kk колонкой»; книгу kk, en, kk | en, uk | ru она не умеет. Здесь — отдельная простая модель:
// глава-раздел на основном языке, у разворота — следом та же глава на втором (как сейчас «RU, следом KR»); один QR на голоса
// главы. Раздел без собранной главы — рассказами на языках книги (story_texts / колонки), если на основном языке они есть.
// Названия глав — на языке книги (lib/book/display.ts), шрифт — по письменности языка (слой pdfFonts реестра).
// Прежние пары (ru,ko / ru,kk / ru) сюда не попадают: composeInput ставит `any` только при anyView — их PDF байт в байт.
// Л3a (#1337): вставки уровня книги — «Слова нашей семьи», «Наказ внукам», «Рецепты нашей семьи» (family_recipe_v2, без
// снятых семьёй в «Решениях») и древо — на языках книги: на основном языке, ниже — на втором, где текст на нём есть.
// Текста на основном языке нет — пункта нет (русский — только если выбран: подменять им язык книги нельзя).
import { branchTitle, familyTreeNote, SIBLINGS_ROW } from "./tree-note";
import type { BookLang, LifeBlock } from "@/lib/types";
import { BEHEST_TITLES } from "../level/behest";
import { RECIPE_LABELS, RECIPE_TITLE, RECIPES_TITLE, type RecipeTr } from "../level/recipe";
import { wordLine, WORDS_TITLE, type FamilyWord } from "../level/words";
import type { BookTree, BookTreePerson, FamilyRecipePage, FamilyVoicesInsert, KinAskPage } from "./model";
import { KIN_TITLE } from "../level/kin";
import { BLOCKS } from "@/content/questions/blocks";
import { chapterNumber, chapterPieces, type ChapterPiece, type ChapterText } from "../chapters";
import { blockTitle, chapterLabel, type BookShowMode } from "../display";
import { chapterText } from "../texts";
import { bookYears, isBookChapter, orderChapters, type BookInput, type BookStory } from "./model";
import { nameIn, titleIn, type NameForms } from "./title";
import { narratedBy, narratorNames, partKey, partPrefix, storiesOfNarrator } from "../narrators";

export interface AnySectionInput {
  block: LifeBlock;
  texts: Partial<Record<BookLang, ChapterText>>;
  storyOrder: readonly string[];
  voiceUrl: string;
}

/** Вход книги на любом языке: языки показа (основной первым) и готовые главы на них. */
export interface AnyBookInput {
  langs: BookLang[];
  sections: AnySectionInput[];
  /**
   * Л3a (#1337): «Наказ внукам» на языке рассказа с переводами (behestView: фразы на языке `lang`, tr — на других языках
   * книги) и ссылка QR на голос. Нет — вставки нет.
   */
  behest?: { lang: BookLang; phrases: { text: string; tr: Partial<Record<string, string>> }[]; voiceUrl: string } | null;
  /** Л4b (#1348): словарь имён семьи — написание фамилии и имени рассказчика на языке книги (ko — name_ko, kk — name_kk) */
  names?: readonly NameForms[];
  /**
   * Ф2 (#1614, флаг book_editions): рассказчики книги по порядку, когда глав у двух и больше (первый — тот, что на обложке, его
   * главы — `sections`). Книга печатается частями «Рассказывает …». Не задано или один — как раньше (байт в байт).
   */
  narrators?: readonly AnyNarratorInput[];
}

/** Ф2 (#1614): рассказчик книги на любом языке — имя, годы и его готовые главы на языках книги. */
export interface AnyNarratorInput {
  id: string;
  name: string;
  name_ko: string | null;
  birth_year: number | null;
  death_year: number | null;
  birth_place: string | null;
  sections: AnySectionInput[];
}

/** Ф2 (#1614): начало части «Рассказывает …» — подпись на языках книги (основной первым), годы и место рождения. */
export interface AnyPart {
  key: string;
  lines: AnyLine[];
  meta: string | null;
}

/** Строка вставки на языке книги. */
export interface AnyLine {
  lang: BookLang;
  text: string;
}

export interface AnyWord {
  word: string;
  /** Значение на основном языке, ниже — на втором (если есть) */
  meanings: AnyLine[];
}

export interface AnyRecipe {
  storyId: string;
  voiceUrl: string;
  /** Карточка на основном языке, ниже — на втором (если есть) */
  cards: { lang: BookLang; recipe: RecipeTr }[];
}

export interface AnyTreePerson {
  name: string;
  nameKo: string | null;
  years: string | null;
  /** Подпись родства на основном языке книги; нет перевода — null */
  label: string | null;
  viewer: boolean;
}

export interface AnyTreeRow {
  /** Подпись ряда на основном и втором языке */
  titles: AnyLine[];
  units: AnyTreePerson[][];
  /** Р4б: продолжение того же ряда — без черты сверху (см. BookTreeRow.joined) */
  joined?: boolean;
}

export interface AnyInserts {
  words: AnyWord[];
  behest: { phrases: AnyLine[][]; voiceUrl: string } | null;
  recipes: AnyRecipe[];
  tree: {
    title: AnyLine[];
    rows: AnyTreeRow[];
    note: string;
    /** Р4б: страницы ветвей — только у древа всей семьи («Добавить древо семьи»); нет — одна страница, как раньше */
    branches?: { title: AnyLine[]; rows: AnyTreeRow[]; rest?: boolean }[];
  } | null;
  /** В2a (флаг book_editions): «Внуки спрашивают» — вопросы и ответы как прозвучали (без перевода). Нет — раздела нет. */
  kin?: KinAskPage[];
  /** В2b (#1485, флаг book_editions): «Голоса семьи» — подписи на основном языке; нет голосов — ключа нет (как раньше) */
  voices?: FamilyVoicesInsert;
}

/** Глава на одном языке: заголовок раздела, подзаголовок, эпиграф, куски текста. */
export interface AnyBody {
  lang: BookLang;
  label: string;
  heading: string;
  title: string | null;
  epigraph: string | null;
  pieces: ChapterPiece[];
}

export interface AnyChapter {
  key: string;
  /** Ф2 (#1614): первая глава части рассказчика у книги нескольких рассказчиков — перед ней страница «Рассказывает …» */
  part?: AnyPart;
  block: LifeBlock | null;
  number: number;
  /** Основной язык и (у разворота) второй — по порядку печати */
  bodies: AnyBody[];
  voiceUrl: string | null;
}

export interface AnyBookModel {
  title: string;
  /** А3 (#1552): QR аудиокниги на обложке (нет — обложка как раньше) */
  audiobook: import("./model").CoverAudiobook | null;
  storyteller: BookInput["storyteller"];
  years: string | null;
  photo: Buffer | null;
  langs: BookLang[];
  main: BookLang;
  second: BookLang | null;
  mode: BookShowMode;
  chapters: AnyChapter[];
  builtAt: Date;
  /** Л3a (#1337): вставки уровня книги и древо на языках книги */
  inserts: AnyInserts;
  /** Л3a (#1337): вид v3 (флаг design_v3) — как у прежней книги ru | ko */
  v3: boolean;
  /** Ф2 (#1614): имена всех рассказчиков на обложке; нет — книга одного рассказчика (как раньше) */
  coverName?: string;
}

const body = (lang: BookLang, block: LifeBlock | null, number: number, t: Pick<ChapterText, "title" | "epigraph" | "pieces">, titles?: BookInput["chapterTitles"]): AnyBody => ({
  lang,
  label: chapterLabel(number, lang),
  // В1b (флаг book_editions): глава версии из нескольких разделов — своё название; без поля — раздела, как было
  heading: (block && titles?.[block]?.[lang]) || blockTitle(block, lang),
  title: t.title,
  epigraph: t.epigraph,
  pieces: t.pieces,
});

/** Рассказы раздела на одном языке — одной главой: название рассказа подзаголовком, абзацы текста. Нет текста — null. */
function storiesBody(stories: readonly BookStory[], input: BookInput, lang: BookLang): Pick<ChapterText, "title" | "epigraph" | "pieces"> | null {
  const pieces: ChapterPiece[] = [];
  for (const s of stories) {
    const t = chapterText(s, input.texts ?? [], lang);
    if (!t.text?.trim()) continue;
    if (t.title?.trim()) pieces.push({ kind: "caption", text: t.title.trim() });
    pieces.push(...chapterPieces({ text: t.text, captions: [] }));
  }
  return pieces.some((p) => p.kind !== "caption") ? { title: null, epigraph: null, pieces } : null;
}

export function composeAnyBook(input: BookInput & { any: AnyBookInput }): AnyBookModel {
  const langs = input.any.langs.length ? [...input.any.langs] : (["ru"] as BookLang[]);
  const main = langs[0]!;
  const second = langs[1] ?? null;
  const shown = second ? [main, second] : [main];
  const names = input.any.names ?? [];
  // Ф2 (#1614, флаг book_editions): несколько рассказчиков — главы частями, у каждого свои (нумерация — внутри части)
  const narrators = input.any.narrators && input.any.narrators.length > 1 ? input.any.narrators : null;
  const chapters: AnyChapter[] = narrators
    ? narrators.flatMap((n, i) => {
        const list = anyChapters(input, storiesOfNarrator(input.stories, narrators, i), i === 0 ? input.any.sections : n.sections, shown, partPrefix(i, n.id));
        if (!list.length) return [];
        const nameOf = (l: BookLang) => (l === "ko" ? n.name_ko?.trim() || nameIn(n.name, l, names) : nameIn(n.name, l, names));
        const meta = [bookYears(n), n.birth_place].filter(Boolean).join(" · ") || null;
        return [{ ...list[0]!, part: { key: partKey(n.id), lines: shown.map((l) => ({ lang: l, text: narratedBy(nameOf(l), l) })), meta } }, ...list.slice(1)];
      })
    : anyChapters(input, input.stories, input.any.sections, shown, "");
  const parted = chapters.filter((c) => c.part).length > 1;
  // Л4b (#1348): название и имя рассказчика — на основном языке книги (шаблон словаря, имена — словарь семьи)
  const st = input.storyteller;
  const ownName = main === "ko" ? st.name_ko?.trim() || nameIn(st.name, main, names) : nameIn(st.name, main, names);
  return {
    title: titleIn(input.title, main, names),
    audiobook: input.audiobook ?? null,
    storyteller: { ...st, name: ownName, name_ko: ownName === st.name_ko ? null : st.name_ko },
    years: bookYears(input.storyteller),
    photo: input.photo ?? null,
    langs,
    main,
    second,
    mode: second ? "spread" : "mono",
    // у второго рассказчика глав не оказалось — книга одного рассказчика (без страницы части)
    chapters: parted || !narrators ? chapters : chapters.map((c) => (c.part ? withoutPart(c) : c)),
    builtAt: input.builtAt ?? new Date(),
    inserts: anyInserts(input, shown),
    v3: input.design === "v3",
    ...(parted ? { coverName: narratorNames(narrators!.filter((n) => chapters.some((c) => c.part?.key === partKey(n.id))).map((n) => nameIn(n.name, main, names)), main) } : {}),
  };
}

const withoutPart = (c: AnyChapter): AnyChapter => {
  const out = { ...c };
  delete out.part;
  return out;
};

/** Главы одного рассказчика по разделам карты жизни (Ф2, #1614: prefix — ключи глав второго и следующих). */
function anyChapters(input: BookInput & { any: AnyBookInput }, list: readonly BookStory[], sectionList: readonly AnySectionInput[], shown: readonly BookLang[], prefix: string): AnyChapter[] {
  const main = shown[0]!;
  const stories = orderChapters(list.filter(isBookChapter));
  const sections = new Map(sectionList.filter((x) => x.texts[main]).map((x) => [x.block, x]));
  const inChapters = new Set([...sections.values()].flatMap((x) => x.storyOrder));
  const blocks: (LifeBlock | null)[] = [...BLOCKS.map((b) => b.id), null];
  const groups = blocks.flatMap((block) => {
    const sec = block ? sections.get(block) : undefined;
    const rest = stories.filter((s) => (s.block ?? null) === block && !inChapters.has(s.id));
    return sec || rest.length ? [{ block, sec, rest }] : [];
  });
  const present = groups.map((g) => g.block);
  const chapters: AnyChapter[] = [];
  for (const g of groups) {
    const number = g.block ? chapterNumber(g.block, present) : present.filter(Boolean).length + 1;
    const key = `${prefix}${g.block ? `section:${g.block}` : "stories:other"}`;
    if (g.sec) {
      const bodies = shown.flatMap((l) => (g.sec!.texts[l] ? [body(l, g.block, number, g.sec!.texts[l]!, input.chapterTitles)] : []));
      chapters.push({ key, block: g.block, number, bodies, voiceUrl: g.sec.voiceUrl });
      continue;
    }
    const bodies = shown.flatMap((l) => {
      const t = storiesBody(g.rest, input, l);
      return t ? [body(l, g.block, number, t, input.chapterTitles)] : [];
    });
    // раздел печатаем, только если на основном языке книги есть текст (русский посредник книгу без русского не заменяет)
    if (bodies[0]?.lang !== main) continue;
    chapters.push({ key, block: g.block, number, bodies, voiceUrl: g.rest[0] ? input.voiceUrl(g.rest[0].id) : null });
  }
  return chapters;
}

// ---------- вставки уровня книги на языках книги (Л3a, #1337) ----------

/** Значение слова семьи на языке: ru — значение словаря, kk / ko — значение / эквивалент глоссария (#545), en / uk — таблица Л4b (#1347). */
function wordMeaning(w: FamilyWord, lang: BookLang): string | null {
  if (lang === "ru") return w.meaning.trim() || null;
  return wordLine(w, lang);
}

/** Карточка рецепта на языке: язык самой карточки (слова рассказчика) — она; иначе годный перевод (ko / kk). */
function recipeIn(r: FamilyRecipePage, lang: BookLang): RecipeTr | null {
  if ((r.lang ?? "ru") === lang) return { dish: r.dish, cook: r.cook, ingredients: r.ingredients, steps: r.steps };
  return (r.tr as Partial<Record<string, RecipeTr>>)[lang] ?? null;
}

const lines = (langs: readonly BookLang[], textOf: (l: BookLang) => string | null | undefined): AnyLine[] =>
  langs.flatMap((lang) => {
    const text = textOf(lang)?.trim();
    return text ? [{ lang, text }] : [];
  });

/** Строки на языках книги, только если есть на основном (первом) языке. */
const mainFirst = (shown: readonly BookLang[], textOf: (l: BookLang) => string | null | undefined): AnyLine[] => {
  const out = lines(shown, textOf);
  return out[0]?.lang === shown[0] ? out : [];
};

export function anyInserts(input: BookInput & { any: AnyBookInput }, shown: readonly BookLang[]): AnyInserts {
  const ins = input.inserts;
  const words = (ins?.words ?? []).flatMap((w) => {
    const meanings = mainFirst(shown, (l) => wordMeaning(w, l));
    return meanings.length ? [{ word: w.word, meanings }] : [];
  });
  const b = input.any.behest;
  const phrases = b ? b.phrases.map((p) => mainFirst(shown, (l) => (l === b.lang ? p.text : p.tr[l]))).filter((x) => x.length) : [];
  const recipes = (ins?.familyRecipes ?? []).flatMap((r) => {
    const cards = shown.flatMap((lang) => {
      const recipe = recipeIn(r, lang);
      return recipe && recipe.steps.length ? [{ lang, recipe }] : [];
    });
    return cards[0]?.lang === shown[0] ? [{ storyId: r.storyId, voiceUrl: r.voiceUrl, cards }] : [];
  });
  return {
    words,
    behest: b && phrases.length ? { phrases, voiceUrl: b.voiceUrl } : null,
    recipes,
    tree: anyTree(input.tree ?? null, shown),
    ...(ins?.kinAsks?.length ? { kin: ins.kinAsks.map((k) => ({ ...k })) } : {}),
    ...(ins?.familyVoices?.voices.length ? { voices: { ...ins.familyVoices, voices: ins.familyVoices.voices.map((v) => ({ ...v })) } } : {}),
  };
}

// ---------- древо (Л3a, #1337): подписи рядов и родства на языке книги ----------
// kk / ko / en / uk — Claude, на вычитку носителям (#1339). Подписи нет — карточка без неё (русскую не ставим).
// ТР3: tr в KIN (родство) — тоже Claude, на вычитку носителю; родство — в форме «чей-то» (kızı, eşi), как kk «қызы».

const ROW_TITLES: Readonly<Record<string, Partial<Record<BookLang, string>>>> = {
  Предки: { kk: "Ата-бабалар", ko: "조상", en: "Ancestors", uk: "Предки", tr: "Atalar" },
  Прадеды: { kk: "Арғы аталар", ko: "증조부모", en: "Great-grandparents", uk: "Прадіди", tr: "Büyük dedeler ve nineler" },
  "Бабушки и дедушки": { kk: "Ата-әже", ko: "조부모", en: "Grandparents", uk: "Бабусі й дідусі", tr: "Büyükanneler ve büyükbabalar" },
  Родители: { kk: "Ата-ана", ko: "부모", en: "Parents", uk: "Батьки", tr: "Anne ve baba" },
  "Рассказчик и семья": { kk: "Әңгімеші және отбасы", ko: "이야기한 분과 가족", en: "The storyteller and family", uk: "Оповідач і родина", tr: "Anlatan ve ailesi" },
  "Рассказчица и семья": { kk: "Әңгімеші және отбасы", ko: "이야기한 분과 가족", en: "The storyteller and family", uk: "Оповідачка і родина", tr: "Anlatan ve ailesi" },
  Дети: { kk: "Балалар", ko: "자녀", en: "Children", uk: "Діти", tr: "Çocuklar" },
  Внуки: { kk: "Немерелер", ko: "손주", en: "Grandchildren", uk: "Онуки", tr: "Torunlar" },
  Правнуки: { kk: "Шөберелер", ko: "증손주", en: "Great-grandchildren", uk: "Правнуки", tr: "Torunların çocukları" },
  Праправнуки: { kk: "Немене", ko: "고손주", en: "Great-great-grandchildren", uk: "Праправнуки", tr: "Torunların torunları" },
  Родословная: { kk: "Жеті ата", ko: "족보", en: "Family line", uk: "Родовід", tr: "Soy ağacı" },
};

const KIN: Readonly<Record<string, Partial<Record<BookLang, string>>>> = {
  мама: { kk: "ана", ko: "어머니", en: "mother", uk: "мама", tr: "anne" },
  папа: { kk: "әке", ko: "아버지", en: "father", uk: "тато", tr: "baba" },
  родитель: { kk: "ата-ана", ko: "부모", en: "parent", uk: "батько чи мати", tr: "anne ya da baba" },
  бабушка: { kk: "әже", ko: "할머니", en: "grandmother", uk: "бабуся", tr: "büyükanne" },
  дедушка: { kk: "ата", ko: "할아버지", en: "grandfather", uk: "дідусь", tr: "büyükbaba" },
  прабабушка: { kk: "үлкен әже", ko: "증조할머니", en: "great-grandmother", uk: "прабабуся", tr: "büyük büyükanne" },
  прадедушка: { kk: "үлкен ата", ko: "증조할아버지", en: "great-grandfather", uk: "прадідусь", tr: "büyük büyükbaba" },
  прадед: { kk: "үлкен ата", ko: "증조부", en: "great-grandparent", uk: "прадід", tr: "büyük büyükbaba" },
  дочь: { kk: "қызы", ko: "딸", en: "daughter", uk: "донька", tr: "kızı" },
  сын: { kk: "ұлы", ko: "아들", en: "son", uk: "син", tr: "oğlu" },
  ребёнок: { kk: "бала", ko: "자녀", en: "child", uk: "дитина", tr: "çocuğu" },
  внучка: { kk: "немере", ko: "손녀", en: "granddaughter", uk: "онука", tr: "torunu" },
  внук: { kk: "немере", ko: "손자", en: "grandson", uk: "онук", tr: "torunu" },
  правнучка: { kk: "шөбере", ko: "증손녀", en: "great-granddaughter", uk: "правнучка", tr: "torununun kızı" },
  правнук: { kk: "шөбере", ko: "증손자", en: "great-grandson", uk: "правнук", tr: "torununun oğlu" },
  жена: { kk: "жұбайы", ko: "아내", en: "wife", uk: "дружина", tr: "eşi" },
  муж: { kk: "жұбайы", ko: "남편", en: "husband", uk: "чоловік", tr: "eşi" },
  супруг: { kk: "жұбайы", ko: "배우자", en: "spouse", uk: "подружжя", tr: "eşi" },
  сестра: { kk: "бауыры", ko: "자매", en: "sister", uk: "сестра", tr: "kız kardeşi" },
  брат: { kk: "бауыры", ko: "형제", en: "brother", uk: "брат", tr: "erkek kardeşi" },
  тётя: { en: "aunt", uk: "тітка", tr: "teyze ya da hala" },
  дядя: { en: "uncle", uk: "дядько", tr: "amca ya da dayı" },
  племянница: { ko: "조카", en: "niece", uk: "племінниця", tr: "yeğeni" },
  племянник: { ko: "조카", en: "nephew", uk: "племінник", tr: "yeğeni" },
  "двоюродная сестра": { ko: "사촌", en: "cousin", uk: "двоюрідна сестра", tr: "kuzeni" },
  "двоюродный брат": { ko: "사촌", en: "cousin", uk: "двоюрідний брат", tr: "kuzeni" },
  невестка: { kk: "келін", ko: "며느리", en: "daughter-in-law", uk: "невістка", tr: "gelin" },
  зять: { kk: "күйеу бала", ko: "사위", en: "son-in-law", uk: "зять", tr: "damat" },
};

const TREE_TITLE: Readonly<Record<BookLang, string>> = { ru: "Наша семья", kk: "Біздің отбасымыз", ko: "우리 가족", en: "Our family", uk: "Наша родина", tr: "Ailemiz" };
const TREE_NOTE: Readonly<Record<BookLang, string>> = {
  ru: "Древо собрано из рассказов книги и поправлено семьёй.",
  kk: "Шежіре кітаптағы әңгімелерден құралып, отбасы түзеткен.",
  ko: "이 가계도는 책 속 이야기로 만들고 가족이 바로잡았습니다.",
  en: "The tree was built from the stories in this book and checked by the family.",
  uk: "Родовід складено з розповідей книги й виправлено родиною.",
  tr: "Soy ağacı bu kitaptaki hikâyelerden oluşturuldu ve aile tarafından düzeltildi.",
};

/** Подпись ряда на языке: ru — как есть, иначе из таблицы; нет — null. */
export function rowTitleIn(ru: string | null | undefined, lang: BookLang): string | null {
  if (!ru) return null;
  return lang === "ru" ? ru : (ROW_TITLES[ru]?.[lang] ?? null);
}

/** Подпись родства на языке («мама · вторая жена» — по частям; непереведённая часть выпадает). */
export function kinIn(label: string | null | undefined, lang: BookLang): string | null {
  if (!label) return null;
  if (lang === "ru") return label;
  const parts = label.split(" · ").map((p) => KIN[p.trim()]?.[lang] ?? null).filter((x): x is string => Boolean(x));
  return parts.length ? parts.join(" · ") : null;
}

function anyTree(tree: BookTree | null, shown: readonly BookLang[]): AnyInserts["tree"] {
  if (!tree) return null;
  const main = shown[0]!;
  const ko = shown.includes("ko");
  const person = (p: BookTreePerson): AnyTreePerson => ({ name: p.name, nameKo: ko ? p.nameKo : null, years: p.years, label: kinIn(p.label, main), viewer: p.viewer });
  const row = (title: string | null, units: BookTreePerson[][]): AnyTreeRow => ({ titles: lines(shown, (l) => rowTitleIn(title, l)), units: units.map((u) => u.map(person)) });
  const core = tree.core;
  const rows: AnyTreeRow[] = [
    ...core.rows.map((r) => row(r.title, r.units)),
    row(core.narrator.title, [core.narrator.unit]),
    ...(core.children ? [row(core.children.title, core.children.list.map((c) => c.unit))] : []),
  ];
  const title = lines(shown, (l) => TREE_TITLE[l]);
  if (!tree.asOf) return { title, rows, note: TREE_NOTE[main] };
  // Р4б: древо семьи — все люди: братья и сёстры, внуки именами и ветви
  const named = (titles: AnyLine[], names: readonly string[]): AnyTreeRow[] =>
    // по 12 имён: ряд печатается целиком, длинный не влез бы на страницу
    Array.from({ length: Math.ceil(names.length / 12) }, (_, i) => ({
      titles: i ? [] : titles,
      units: names.slice(i * 12, i * 12 + 12).map((name) => [{ name, nameKo: null, years: null, label: null, viewer: false }]),
      ...(i ? { joined: true } : {}),
    }));
  const at = core.rows.length + 1;
  const grandchildren = [...(core.children?.list.flatMap((c) => c.grandchildren) ?? []), ...core.looseGrandchildren];
  const all = [...rows.slice(0, at), ...named(lines(shown, (l) => SIBLINGS_ROW[l]), core.narrator.siblings), ...rows.slice(at), ...named(lines(shown, (l) => rowTitleIn("Внуки", l)), grandchildren)];
  return { title, rows: all, note: familyTreeNote(tree.asOf, main), branches: tree.branches.map((b) => ({ title: lines(shown, (l) => branchTitle(b, l)), rows: b.rows.map((r) => ({ ...row(r.title, r.units), ...(r.joined ? { joined: true } : {}) })), ...(b.rest ? { rest: true } : {}) })) };
}

/** Заголовки вставок на языке книги (оглавление и страницы). */
export const ANY_INSERT_TITLE = {
  words: WORDS_TITLE,
  behest: BEHEST_TITLES,
  recipes: RECIPES_TITLE,
  kin: KIN_TITLE,
  recipe: RECIPE_TITLE,
  recipeLabels: RECIPE_LABELS,
  tree: TREE_TITLE,
} as const;

// ---------- подписи PDF на языке книги (основном) ----------
// kk / ko / en / uk — Claude, на вычитку носителям (как названия глав). brand — «Книга семьи» на языке книги (решение Данила
// 18.12, A-05 #1398): колонтитул, обложка, выходные данные; знак memoroots — латиницей на всех языках.

export const ANY_PDF_TEXT: Readonly<Record<BookLang, { brand: string; contents: string; voice: string; colophon: string; listen: string; wordsLead: string }>> = {
  ru: { brand: "Книга семьи", contents: "Содержание", voice: "Голос главы — наведите камеру телефона", colophon: "Эту книгу рассказали своим голосом — для своей семьи.", listen: "Послушайте голосом рассказчика", wordsLead: "Эти слова стоят в книге так, как их говорят у нас дома. Здесь — что они значат." },
  kk: { brand: "Отбасы кітабы", contents: "Мазмұны", voice: "Тараудың дауысы — телефон камерасын бағыттаңыз", colophon: "Бұл кітапты өз дауысымен — өз отбасы үшін айтып берді.", listen: "Әңгімешінің дауысымен тыңдаңыз", wordsLead: "Бұл сөздер кітапта үйде қалай айтылса, солай тұр. Мұнда — олардың мағынасы." },
  ko: { brand: "가족의 책", contents: "차례", voice: "이 장의 목소리 — 휴대폰 카메라를 대 보세요", colophon: "가족을 위해, 자신의 목소리로 들려준 이야기입니다.", listen: "이야기한 분의 목소리로 들어 보세요", wordsLead: "이 말들은 집에서 하던 그대로 책에 실었습니다. 여기에 그 뜻을 적습니다." },
  en: { brand: "Family Book", contents: "Contents", voice: "Hear this chapter — point your phone camera here", colophon: "This book was told in a living voice — for the family.", listen: "Hear it in the storyteller's voice", wordsLead: "These words appear in the book the way we say them at home. Here is what they mean." },
  uk: { brand: "Книга родини", contents: "Зміст", voice: "Голос розділу — наведіть камеру телефона", colophon: "Цю книгу розповіли власним голосом — для своєї родини.", listen: "Послухайте голосом оповідача", wordsLead: "Ці слова стоять у книзі так, як їх кажуть у нас удома. Тут — що вони означають." },
  tr: { brand: "Aile Kitabı", contents: "İçindekiler", voice: "Bölümün sesi — telefonunuzun kamerasını tutun", colophon: "Bu kitap, aile için kendi sesiyle anlatıldı.", listen: "Anlatanın sesinden dinleyin", wordsLead: "Bu kelimeler kitapta evde nasıl söyleniyorsa öyle duruyor. Burada ne anlama geldiklerini bulabilirsiniz." },
};
