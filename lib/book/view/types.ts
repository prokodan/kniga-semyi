import type { Locale } from "@/lib/i18n/locales";
// U1 (#770, флаг book_nav): единая модель показа книги — одна для трёх аудиторий: семья (/f), центр АКНЦ (/center),
// киоск (архив). Модель строит loadBookView (./load.ts) — один раз на сервере; компоненты components/book/* получают
// view + capabilities и сами в базу не ходят. Что видно аудитории, решают capabilities (./capabilities.ts), а куда ведут
// ссылки — hrefs модели (у киоска ссылок с токеном семьи нет вовсе).
// Без server-only: типы нужны и клиентским компонентам.
import type { ChapterText } from "@/lib/book/chapters";
import type { BookDisplay } from "@/lib/book/display";
import type { ShownParagraph } from "@/lib/book/assemble/manual";
import type { NarratorGender } from "@/lib/book/narrator";
import type { DecisionsView } from "@/lib/decisions/items";
import type { RecipeCard } from "@/lib/book/level/recipe";
import type { BookLang, LifeBlock } from "@/lib/types";
import type { ChapterRecord, ChapterRecordStatus } from "./record-status";

/**
 * Статус раздела в оглавлении:
 *  • chapter    — глава: рассказы раздела одним связным текстом (сборщик);
 *  • stories    — рассказами: глава не собрана, отклонена проверками или семья решила показывать рассказами;
 *  • assembling — собирается: глава из этих рассказов сейчас собирается (рассказы уже можно читать);
 *  • none       — пока нет: в разделе ни рассказа, ни перенесённого куска.
 */
export type SectionStatus = "chapter" | "stories" | "assembling" | "none";

export type StoryState = "ready" | "failed" | "pending";

/** Рассказ раздела (исходная запись: голос, правка имён и дат — на его странице). */
export interface StoryRef {
  id: string;
  title: string;
  state: StoryState;
  /** Страница рассказа; null — аудитории без токена семьи (киоск) */
  href: string | null;
}

/** Кусок, перенесённый из рассказа другой главы (#677 C, флаг multi_topic). */
export interface FragmentView {
  /** Исходный рассказ */
  storyId: string;
  storyTitle: string | null;
  /** Раздел исходного рассказа */
  from: LifeBlock;
  fromRu: string;
  /** «Из рассказа «…» (глава «…»)» */
  caption: string;
  /** Текст куска — предложения исходного рассказа; null — текст рассказа с тех пор изменился (только ссылка) */
  text: string | null;
  /** Страница исходного рассказа; null — без токена */
  href: string | null;
  /** true — кусок уже вошёл в текст главы раздела (#684); false — виден только здесь (#685) */
  inChapter: boolean;
}

/** Текст главы раздела — на языках книги. */
export interface SectionChapter {
  /** Готовые тексты по порядку языков книги: RU первым, затем второй язык (и третий, если докуплен) */
  texts: ChapterText[];
  /** Языки книги, на которых перевода главы целиком нет — там читают рассказы (#494); Л2c — любой язык книги */
  byStories: BookLang[];
}

/**
 * Л2c (флаг book_any_lang, #1322): абзацы главы на одном языке для правки семьёй — с её ручными правками; check — оригинал
 * изменился после правки («ваша правка сохранена — проверьте»).
 */
export interface SectionEditLang {
  lang: BookLang;
  paras: ShownParagraph[];
}

export interface SectionView {
  /** Раздел карты жизни; null — «Другие рассказы» (рассказы без раздела) */
  block: LifeBlock | null;
  /**
   * В3a (#1495, флаг book_editions): глава версии из нескольких разделов (Короткая: «Детство и юность»…) — её разделы по
   * порядку, первый — block («голова»). Нет — глава одного раздела, как всегда.
   */
  blocks?: LifeBlock[];
  /** Ключ для адреса и якоря: id раздела или "other" */
  key: string;
  /** «Глава N» — номер среди разделов, где что-то есть; у «пока нет» — null */
  number: number | null;
  /** Название раздела: по-русски; Л2c (book_any_lang, новая пара) — на основном языке книги (titleLang) */
  ru: string;
  /** Л2c: язык названия `ru`, если он не русский */
  titleLang?: BookLang;
  /** Название на втором языке книги (корейский — по карте жизни; иначе — подзаголовок переведённой главы); нет — null */
  second: string | null;
  secondLang: BookLang | null;
  status: SectionStatus;
  /**
   * #894 (флаг record_loop): в разделе рассказать нечего, потому что рассказчик осознанно пропустил все его обязательные
   * темы — «Пропущено рассказчиком», а не «пока нет». Только при status "none".
   */
  skipped?: true;
  /**
   * 1B (флаг record_loop): статус записи главы — «записано», «пропущено рассказчиком», «дополняется (k из n)», «ещё не
   * начато» (lib/book/view/record-status.ts). Нет — оглавление показывает статус сборки, как раньше.
   */
  record?: SectionRecord;
  /** Л4b (#1304): подпись статуса в оглавлении на языке интерфейса (не ru) — её отдаёт sectionStatusLabel */
  statusText?: string;
  chapter: SectionChapter | null;
  /** Рассказы главы по её порядку (или все рассказы раздела, если глава не показана) */
  stories: StoryRef[];
  /** Записаны после сборки главы — войдут при пересборке */
  later: StoryRef[];
  fragments: FragmentView[];
  /** Л2c (#1322): правка абзацев главы семьёй — только у страницы раздела семьи с правом правки и флагом book_any_lang */
  edit?: SectionEditLang[];
  /** Л2c: в главе есть правка семьи, после которой оригинал изменился — флажок «ваша правка сохранена — проверьте» */
  manualCheck?: true;
  /** «Послушать главу»: страница голосов главы; null — голосов нет или аудитории они не показываются */
  listenHref: string | null;
  /** Сколько рассказов звучит в главе: свои рассказы, а у главы из одних кусков — рассказы-источники кусков */
  listenCount: number;
}

/** Куда ведут ссылки модели. У киоска (без токена) ссылок на страницы семьи нет. */
export interface BookHrefs {
  hub: string | null;
  section: (key: string) => string | null;
  decisions: string | null;
  names: string | null;
  tree: string | null;
  book: string | null;
  record: string | null;
  extras: string | null;
  tales: string | null;
  checkout: string | null;
  /** Ф2 (флаг payments_v2): экран «Тариф и покупки» — плитка хаба вместо «Допы»; нет — плитка «Допы», как было */
  purchases?: string | null;
}

export interface BookStoryteller {
  id: string;
  name: string;
  nameKo: string | null;
  /** «1940 г. р.» / «1940–2019 г. р.» */
  years: string | null;
  birthPlace: string | null;
  gender: NarratorGender;
}

export interface BookProgress {
  /** Разделы карты жизни, в которых есть рассказ */
  covered: LifeBlock[];
  /** Рассказов записано (без уточнений) */
  stories: number;
  /** «2 главы (4 рассказа)» — с экраном книги; нет — null */
  bookCount: string | null;
}

export interface BookView {
  /** Л5b (#1363): язык подписей (не ru); нет — русские подписи, как было */
  locale?: Locale;
  familyId: string;
  familyName: string;
  /** Языки книги для показа глав (RU первым) */
  langs: BookLang[];
  /** Корейские подписи (книга с корейским) */
  ko: boolean;
  /** Л2c (флаг book_any_lang, новая пара): модель показа — основной язык, второй, страница или разворот */
  display?: BookDisplay;
  storyteller: BookStoryteller | null;
  progress: BookProgress;
  /** Разделы по порядку карты жизни (костяка книги): все восемь и «Другие рассказы», если есть */
  sections: SectionView[];
  /** «Решения»: вопросы семьи, рецепты и показ глав; null — не для этой аудитории или нет рассказчика */
  decisions: DecisionsView | null;
  /** Карточки «Рецепта семьи» с переводами (для показа в книге, а не решения) */
  recipes: RecipeCard[];
  /**
   * Д8b (флаг family_recipe_v2): пункт оглавления «Рецепты нашей семьи» — после глав (в книге раздел идёт после «Наказа
   * внукам»); title / note — готовые строки, href — страница рецептов семьи. Нет рецептов с карточкой — поля нет.
   */
  familyRecipes?: { title: string; note: string; href: string; count: number };
  /** В2b (#1485, флаг book_editions): пункт оглавления «Голоса семьи» — страница голосов родных. Флаг выключен — поля нет. */
  familyVoices?: { title: string; note: string; href: string };
  /** Записей с голосом — для плитки «Голоса» */
  voices: number;
  hrefs: BookHrefs;
  /** «Рецепт семьи» ждёт перевода на язык книги — страница семьи толкает перевод после ответа (как прежняя) */
  pendingRecipes?: number;
  /** Флаг name_spelling: готовый PDF собран до правки имён — на плитке «Книга PDF» просим собрать заново */
  namesChanged?: boolean;
  /** #894 (флаг record_loop): книга записана ли и что пропущено — для «Дополнить рассказ» и «Ответить на пропущенное» */
  loop?: RecordLoopView;
  /**
   * Ф2 (флаг accounts_v1): вёрстка после проверки staging — истории главы карточками «лесенки» без лишней выноски
   * (lib/book/layout.ts) и статус «есть начало · N историй» в оглавлении. Нет — как было.
   */
  ux?: boolean;
}

/**
 * 1B: статус записи главы в оглавлении. Ф2: «started» — «есть начало · N историй»: вопросов главы ещё не задавали,
 * а истории в ней уже есть (из ответов на другие вопросы или куски других рассказов).
 */
export interface SectionRecord {
  status: ChapterRecordStatus | "started";
  /** «записано», «пропущено рассказчиком», «дополняется (1 из 5)», «ещё не начато» */
  label: string;
}

/** #894: петля записи — «книга записана» (lib/book/complete.ts) и пропущенное рассказчиком. */
export interface RecordLoopView {
  /** Веха «Книга записана» (решение Данила 07.12): не откатывается — новый рассказ complete не сбрасывает */
  complete: boolean;
  /** 1B: статусы записи всех восьми глав — в порядке книги */
  chapters?: ChapterRecord[];
  /** 1B: шапка хаба — «Книга записана» / «Книга записана · дополняется»; до вехи — null */
  milestone?: string | null;
  /** 1B: «8 глав: 6 записано · 1 пропущено · 1 дополняется»; до вехи — null */
  summary?: string | null;
  /** «осталось 2 темы в разделе «Корни»» — пусто, если записана */
  leftText: string;
  skippedBlocks: LifeBlock[];
  /** Пропущенные вопросы по порядку книги: id (как в сессии), раздел, текст вопроса банка */
  /** `text` — вопрос на языке интервью рассказчика (Ф2, #1649); нет — вопрос по-русски (`ru`), как раньше */
  skippedQuestions: { id: string; block: LifeBlock; ru: string; text?: string }[];
}
