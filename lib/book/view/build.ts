// U1 (#770, флаг book_nav): модель книги из уже прочитанных строк — чистая функция без базы (тесты, три аудитории).
// Правила те же, что у прежней страницы семьи (app/(family)/f/[token]/page.tsx) — их не переписываем, а зовём:
//   • глава раздела — readyChapters (lib/book/chapters.ts), рассказы главы по её порядку — storiesInChapterOrder;
//   • «собирается» — русская строка book_chapters в assembling / checking;
//   • куски (#684, #685) — lib/book/pieces.ts; ТЕКСТ куска берём из text_ru исходного рассказа по номерам предложений
//     разметки (прежняя страница рассказов текстом не читала — у раздела из одних кусков оставалась одна ссылка);
//   • номер главы — chapterNumber среди разделов, где что-то есть (как в книге); у «пока нет» номера нет.
// Разделы — все восемь карты жизни по порядку костяка, затем «Другие рассказы» (рассказы без раздела), если они есть.
import { isRecipeAnswer } from "@/content/questions/recipe";
import { isKinAnswer } from "@/content/questions/kin";
import { BLOCKS } from "@/content/questions/blocks";
import { sentencesOf, textOnly } from "@/lib/book/assemble/fragments";
import { chapterNumber, readyChapters, readyChaptersAny, storiesInChapterOrder, type ChapterText, type ReadyChapter } from "@/lib/book/chapters";
import { anyView, blockTitle, spreadLangs, type BookDisplay } from "@/lib/book/display";
import type { RecipeCard } from "@/lib/book/level/recipe";
import { isMainRow, isShownChapter } from "@/lib/book/level/review";
import { narratorGender } from "@/lib/book/narrator";
import { chapterForeign, foreignCaption, orphanPieces, storedPieces, type ForeignPiece } from "@/lib/book/pieces";
import type { DecisionsView } from "@/lib/decisions/items";
import type { BookChapter, BookLang, LifeBlock, Story, Storyteller } from "@/lib/types";
import type { EditionProfile } from "@/content/editions";
import { editionRows, foldBlock, groupOf, hasMerged, headOf, isFolded } from "@/lib/book/assemble/edition";
import type { BookCapabilities } from "./capabilities";
import type { Locale } from "@/lib/i18n/locales";
import { translate, translatePlural } from "@/lib/i18n/translate";
import { chapterRecordLabel, type ChapterRecord } from "./record-status";
import type { BookHrefs, BookView, FragmentView, SectionRecord, SectionStatus, SectionView, StoryRef, StoryState } from "./types";

/** Рассказ, как его читает модель: сводка страницы семьи + текст (для кусков) — если загружен. */
export type ViewStory = Pick<Story, "id" | "storyteller_id" | "block" | "status" | "parent_story_id" | "created_at"> &
  Partial<Pick<Story, "title" | "text_ru" | "question_id">> & {
    /**
     * Л6a (#1382, флаг book_any_lang): оригинал истории на языке рассказа (nativeOriginal) — текст куска у главы на этом
     * языке и заголовок истории. Нет — история по-русски, как было.
     */
    original?: { lang: BookLang; title: string | null; text: string | null } | null;
  };

export type ViewStoryteller = Pick<Storyteller, "id" | "name" | "name_ko" | "birth_year" | "death_year" | "birth_place"> & Partial<Pick<Storyteller, "gender">>;

export interface BuildBookViewInput {
  familyId: string;
  familyName: string;
  /** Языки показа глав (effectiveBookLangs: RU первым) */
  langs: readonly BookLang[];
  /** Корейские подписи — книга с корейским в базовой паре */
  ko: boolean;
  storyteller: ViewStoryteller | null;
  stories: readonly ViewStory[];
  /** Строки book_chapters семьи (пусто — глав нет) */
  rows: readonly BookChapter[];
  decisions: DecisionsView | null;
  recipes?: readonly RecipeCard[];
  /** «2 главы (4 рассказа)»; нет — «Записано рассказов: N» */
  bookCount?: string | null;
  caps: BookCapabilities;
  hrefs: BookHrefs;
  /** Страница рассказа (null — без токена) */
  storyHref: (storyId: string) => string | null;
  /** Страница голосов главы */
  listenHref: (storytellerId: string, block: LifeBlock) => string | null;
  /** #894 (флаг record_loop): разделы, где рассказчик пропустил все обязательные темы — «Пропущено рассказчиком» */
  skippedBlocks?: readonly LifeBlock[];
  /** 1B (флаг record_loop): статусы записи глав (./record-status.ts) — подпись главы в оглавлении */
  records?: readonly ChapterRecord[];
  /** #1177: язык подписей статуса главы (по умолчанию русский) */
  locale?: Locale;
  /** Ф2 (флаг accounts_v1): «есть начало · N историй» вместо «ещё не начато» и карточки историй в главе */
  ux?: boolean;
  /**
   * Л2c (флаг book_any_lang): модель показа книги на любом языке (lib/book/display.ts). Задана и пара новая (anyView) —
   * названия разделов на языках книги, глава на основном и втором языке, служебная русская строка не показывается.
   * Не задана или пара прежняя (ru,ko / ru,kk / ru) — модель как раньше (байт в байт).
   */
  display?: BookDisplay;
  /** Л2c: наложить ручные правки семьи на строку главы перед показом (lib/book/assemble/manual.ts) */
  manualEdit?: (row: BookChapter, mains: readonly BookChapter[]) => BookChapter;
  /**
   * В3a (#1495 #1504, флаг book_editions): профиль версии книги семьи. У версии с главами из нескольких разделов (Короткая —
   * 5 глав) разделы книги — главы версии, как в PDF: рассказы вошедших разделов — в главе «головы», название главы — из
   * профиля на языке показа. Нет профиля, Стандарт и Полная — модель как раньше, байт в байт.
   */
  profile?: EditionProfile | null;
}

/** «1 история», «3 истории», «5 историй» — Л4b (#1304): на языке интерфейса (ключи book.stories.*), по умолчанию ru. */
export function storiesCountText(n: number, locale: Locale = "ru"): string {
  return translatePlural(locale, "book.stories", n);
}

/** Ф2: подпись главы, где вопросов ещё не было, а истории уже есть (из других ответов, куски других рассказов). */
export function startedLabel(n: number, locale: Locale = "ru"): string {
  return translate(locale, "book.started", { stories: storiesCountText(n, locale) });
}

/**
 * Ф2: статус записи «ещё не начато» у раздела, в котором уже что-то есть, — «есть начало · N историй» (раздел
 * кликабелен: статус сборки не «пока нет»). Остальные статусы — как были.
 */
export function sectionRecord(record: SectionRecord | null, status: SectionStatus, storyCount: number, ux: boolean, locale: Locale = "ru"): SectionRecord | null {
  if (!ux || status === "none" || storyCount < 1) return record;
  if (record && record.status !== "not_started") return record;
  // до вехи у начатой главы статуса записи нет (null) — оглавление показывает статус сборки, как раньше
  if (!record) return null;
  return { status: "started", label: startedLabel(storyCount, locale) };
}

type Langs = BookLang[];

const STATE = (s: string): StoryState => (s === "ready" ? "ready" : s === "failed" ? "failed" : "pending");

/** Подпись рассказа — как на прежней странице семьи (#166): название, «глава собирается…» или раздел. */
export function storyLabel(s: { status: string; title?: string | null }, sectionRu: string, locale: Locale = "ru"): string {
  const title = s.title?.trim();
  if (title) return title;
  return s.status === "ready" ? sectionRu : translate(locale, "book.storyAssembling");
}

/** Текст куска — предложения рассказа с номерами из разметки; текст стал короче — null (как lib/book/pieces.ts). */
export function fragmentText(text: string | null | undefined, sentences: readonly number[]): string | null {
  const body = text?.trim();
  if (!body || !sentences.length) return null;
  const total = sentencesOf(body).length;
  if (sentences.some((n) => n >= total)) return null;
  return textOnly(body, new Set(sentences)) || null;
}

const blockMeta = (b: LifeBlock | null) => BLOCKS.find((x) => x.id === b);

/** «1940 г. р.» / «1940–2019 г. р.» — как на прежней странице семьи. */
export function lifeYearsText(st: Pick<Storyteller, "birth_year" | "death_year"> | null, locale: Locale = "ru"): string | null {
  return st?.birth_year ? translate(locale, "book.lifeYears", { years: `${st.birth_year}${st.death_year ? `–${st.death_year}` : ""}` }) : null;
}

export function buildBookView(input: BuildBookViewInput): BookView {
  // В3a (#1495): версия с главами из нескольких разделов — строки глав нужного состава, рассказы — в главе «головы»
  const profile = hasMerged(input.profile) ? input.profile! : null;
  const rawBlock = new Map(input.stories.map((s) => [s.id, s.block]));
  // строки глав другого состава (апгрейд разделил главу, сборщик ещё не пересобрал) — не показываем: раздел рассказами
  const rows = input.profile ? editionRows(input.rows, input.profile) : input.rows;
  const o: BuildBookViewInput = profile ? { ...input, rows, stories: input.stories.map((s) => foldBlock(profile, s)) } : input.profile ? { ...input, rows } : input;
  const st = o.storyteller;
  // Д7a: запись-отказ («не хочу отвечать», status skipped) главой не становится — в раздел не попадает: иначе раздел,
  // где пропущены все вопросы, получал номер «Глава N» и вечное «глава собирается…» (в PDF его нет — isBookChapter).
  // Д8b: ответы блока «Рецепт семьи» — не рассказы книги (у них свой раздел «Рецепты нашей семьи»)
  const own = o.stories.filter((s) => s.status !== "skipped" && !s.parent_story_id && !isRecipeAnswer(s.question_id) && !isKinAnswer(s.question_id) && (!st || s.storyteller_id === st.id));
  const any = o.display && anyView(o.display) ? o.display : null;
  // Л2c: книга на любом языке — тексты только языков книги, раздел главой, когда готов текст основного языка
  const anyShown: Langs = any ? spreadLangs(any) : [];
  const assembled: Map<LifeBlock, Pick<ReadyChapter, "storyOrder"> & { texts: Partial<Record<BookLang, ChapterText>> }> = !st
    ? new Map()
    : any || (o.display?.any && o.manualEdit)
      ? readyChaptersAny(o.rows as BookChapter[], st.id, (any ?? o.display!).langs, o.manualEdit)
      : readyChapters(o.rows as BookChapter[], st.id);
  // Л2c: у книги на любом языке глава собирается и на языке рассказа — «собирается» по любой главной строке раздела
  const assembling = new Set(
    o.rows.filter((r) => st && (any ? isMainRow(r) || r.lang === "ru" : r.lang === "ru") && r.storyteller_id === st.id && (r.status === "assembling" || r.status === "checking")).map((r) => r.block),
  );
  const pieces = st && o.rows.length > 0;
  const orphansRaw = pieces ? orphanPieces(o.rows, st!.id, own) : new Map<LifeBlock, ForeignPiece[]>();
  // В3a: куски раздела, вошедшего в главу другого раздела, — в главе «головы»
  const orphans = profile ? foldOrphans(orphansRaw, profile) : orphansRaw;

  const byBlock = new Map<LifeBlock | null, ViewStory[]>();
  for (const s of [...own].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const b = s.block && blockMeta(s.block) ? s.block : null;
    byBlock.set(b, [...(byBlock.get(b) ?? []), s]);
  }
  const keys: (LifeBlock | null)[] = [...BLOCKS.map((b) => b.id).filter((b) => !profile || !isFolded(profile, b)), ...(byBlock.has(null) ? [null] : [])];
  const hasContent = (b: LifeBlock | null) => (byBlock.get(b)?.length ?? 0) > 0 || (b !== null && (assembled.has(b) || (orphans.get(b)?.length ?? 0) > 0));
  const present = keys.filter(hasContent);

  const ref = (s: ViewStory, sectionRu: string): StoryRef => ({ id: s.id, title: storyLabel(s, sectionRu, o.locale), state: STATE(s.status), href: o.caps.showTokens ? o.storyHref(s.id) : null });
  // Л6a (#1382): кусок главы на языке рассказа — из оригинала истории на языке главы (предложения считаны по нему); у
  // истории без оригинала — русский текст, как было
  const textOf = (id: string, lang: BookLang | null) => {
    const s = o.stories.find((x) => x.id === id);
    if (s?.original) return lang && s.original.lang === lang ? s.original.text : lang === "ru" ? (s.text_ru ?? null) : null;
    return s?.text_ru ?? null;
  };
  const fragment = (p: ForeignPiece, inChapter: boolean, sentences: readonly number[] | null, lang: BookLang | null = null): FragmentView => ({
    storyId: p.storyId,
    storyTitle: p.title,
    from: p.from,
    fromRu: p.fromRu,
    caption: foreignCaption(p),
    text: p.text ?? (sentences ? fragmentText(textOf(p.storyId, lang), sentences) : null),
    href: o.caps.showTokens ? o.storyHref(p.storyId) : null,
    inChapter,
  });

  const sections: SectionView[] = keys.map((block) => {
    const meta = blockMeta(block);
    // Л2c: «ru» — название раздела на основном языке книги (у прежних пар — русское, как было)
    // Л4b (#1304): у прежних пар — на языке интерфейса (у ru — как было: русское название)
    const ru = any ? blockTitle(block, any.main) : blockTitle(block, o.locale ?? "ru");
    // В3a (#1504): глава версии из нескольких разделов — название главы профиля на языке показа (5 языков)
    const group = profile && block ? groupOf(profile, block) : null;
    const merged = group?.title && group.blocks.length > 1 ? group : null;
    const items = byBlock.get(block) ?? [];
    const ready = block ? assembled.get(block) : undefined;
    const number = block && hasContent(block) ? chapterNumber(block, present) : null;
    const rec = block ? o.records?.find((r) => r.block === block) : undefined;
    const label = rec ? chapterRecordLabel(rec, o.locale) : null;
    const record: SectionRecord | null = rec?.status && label ? { status: rec.status, label } : null;
    const base = {
      block,
      ...(merged ? { blocks: [...merged.blocks] } : {}),
      key: block ?? "other",
      number,
      ru: merged ? editionTitle(merged.title!, any ? any.main : (o.locale ?? "ru")) : ru,
      ...(any
        ? { second: any.second ? (merged ? editionTitle(merged.title!, any.second) : blockTitle(block, any.second)) : null, secondLang: any.second, titleLang: any.main }
        : { second: o.ko && meta ? (merged ? merged.title!.ko : meta.ko) : null, secondLang: o.ko && meta ? ("ko" as const) : null }),
      ...(record ? { record } : {}),
    };
    if (ready && block && st) {
      const { inChapter, later } = storiesInChapterOrder(ready.storyOrder, items);
      // #684: чужие куски главы; текст — по номерам предложений строки главы (scores.fragments.in)
      const main = o.rows.filter((r) => r.storyteller_id === st.id && r.block === block && isMainRow(r));
      const mainRow = main.find((r) => isShownChapter(r)) ?? main[0];
      const stored = storedPieces(mainRow, "in");
      const foreign = pieces ? chapterForeign(o.rows, st.id, block, own).map((p) => fragment(p, true, stored.find((x) => x.storyId === p.storyId)?.sentences ?? null, mainRow?.lang ?? null)) : [];
      const sources = inChapter.length || new Set(foreign.map((f) => f.storyId)).size;
      const started = sectionRecord(record, "chapter", new Set([...items.map((s) => s.id), ...foreign.map((f) => f.storyId)]).size, Boolean(o.ux), o.locale);
      return {
        ...base,
        ...(started && started !== record ? { record: started } : {}),
        status: "chapter" as SectionStatus,
        chapter: any
          ? { texts: anyShown.flatMap((l) => (ready.texts[l] ? [ready.texts[l]!] : [])), byStories: anyShown.filter((l) => !ready.texts[l]) }
          : {
              texts: o.langs.flatMap((l) => (ready.texts[l] ? [ready.texts[l]!] : [])),
              byStories: o.langs.filter((l): l is "ko" | "kk" => (l === "ko" || l === "kk") && !ready.texts[l]),
            },
        stories: inChapter.map((s) => ref(s, ru)),
        later: later.map((s) => ref(s, ru)),
        fragments: foreign,
        listenHref: o.caps.showVoices ? o.listenHref(st.id, block) : null,
        listenCount: sources,
      };
    }
    const orphanList = block ? (orphans.get(block) ?? []) : [];
    const status: SectionStatus = !items.length && !orphanList.length ? "none" : block && assembling.has(block) ? "assembling" : "stories";
    const started = sectionRecord(record, status, new Set([...items.map((s) => s.id), ...orphanList.map((p) => p.storyId)]).size, Boolean(o.ux), o.locale);
    return {
      ...base,
      ...(started && started !== record ? { record: started } : {}),
      status,
      ...(status === "none" && block && (o.skippedBlocks?.includes(block) || record?.status === "skipped") ? { skipped: true as const } : {}),
      chapter: null,
      stories: items.map((s) => ref(s, ru)),
      later: [],
      fragments: orphanList.map((p) => fragment(p, false, null)),
      listenHref: null,
      listenCount: 0,
    };
  });

  return {
    familyId: o.familyId,
    familyName: o.familyName,
    langs: any ? [...any.langs] : [...o.langs],
    ko: any ? false : o.ko,
    ...(any ? { display: any } : {}),
    storyteller: st
      ? {
          id: st.id,
          name: st.name,
          nameKo: st.name_ko ?? null,
          years: lifeYearsText(st, o.locale),
          birthPlace: st.birth_place ?? null,
          gender: narratorGender({ storyteller: st.gender ?? null, name: st.name }),
        }
      : null,
    progress: {
      // В3a: охват — по разделам карты жизни, как записано (до сведения в главы версии)
      covered: BLOCKS.map((b) => b.id).filter((b) => own.some((s) => (rawBlock.get(s.id) ?? s.block) === b)),
      stories: own.length,
      bookCount: o.bookCount ?? null,
    },
    // Л4b (#1304): подпись статуса на языке интерфейса — потребители зовут sectionStatusLabel(s) без языка
    sections: o.locale && o.locale !== "ru" ? sections.map((s) => ({ ...s, statusText: sectionStatusLabelIn(s, o.locale!) })) : sections,
    // Л5b (#1363): язык подписей — компонентам (надзаголовок раздела, статус на полке); ru — поля нет, как было
    ...(o.locale && o.locale !== "ru" ? { locale: o.locale } : {}),
    decisions: o.caps.canDecide ? o.decisions : null,
    recipes: [...(o.recipes ?? [])],
    voices: o.caps.showVoices ? own.filter((s) => s.status === "ready").length : 0,
    hrefs: o.hrefs,
    ...(o.ux ? { ux: true } : {}),
  };
}

/**
 * Раздел по ключу адреса (/f/<токен>/chapter/<раздел>). В3a: раздел, вошедший в главу версии другого раздела (Короткая), —
 * эта глава (старые ссылки и QR раздела не ломаются).
 */
export function sectionByKey(view: Pick<BookView, "sections">, key: string): SectionView | null {
  return view.sections.find((s) => s.key === key) ?? view.sections.find((s) => s.blocks?.includes(key as LifeBlock)) ?? null;
}

/** В3a (#1504): название главы версии на языке показа; языка нет в профиле — по-русски. */
function editionTitle(title: Readonly<Record<string, string>>, lang: string): string {
  return title[lang] ?? title.ru!;
}

/** В3a (#1495): куски разделов, вошедших в главу другого раздела, — к «голове» главы (порядок кусков сохраняется). */
function foldOrphans(map: Map<LifeBlock, ForeignPiece[]>, profile: EditionProfile): Map<LifeBlock, ForeignPiece[]> {
  const out = new Map<LifeBlock, ForeignPiece[]>();
  for (const [b, list] of map) {
    const h = headOf(profile, b);
    out.set(h, [...(out.get(h) ?? []), ...list]);
  }
  return out;
}

/** Следующий раздел, где что-то есть («Следующая глава →»); «пока нет» пропускаем. */
export function nextSection(view: Pick<BookView, "sections">, key: string): SectionView | null {
  const i = view.sections.findIndex((s) => s.key === key);
  if (i < 0) return null;
  return view.sections.slice(i + 1).find((s) => s.status !== "none") ?? null;
}

/** #894: подпись раздела, где рассказчик пропустил все темы, — осознанный выбор, а не «пока нет». Л4b: ключ book.status.skipped. */
export const SKIPPED_LABEL = translate("ru", "book.status.skipped");

/** Л4b (#1304): «пропущено рассказчиком» на языке интерфейса. */
export const skippedLabel = (locale: Locale = "ru"): string => translate(locale, "book.status.skipped");

/** Подпись статуса в оглавлении — тёплая, коротко. Русская — для прежних потребителей; на языке — statusLabelOf. */
export const STATUS_LABEL: Readonly<Record<SectionStatus, string>> = {
  chapter: translate("ru", "book.section.chapter"),
  stories: translate("ru", "book.section.stories"),
  assembling: translate("ru", "book.section.assembling"),
  none: translate("ru", "book.section.none"),
};

/** Л4b (#1304): подпись статуса сборки на языке интерфейса (ключи book.section.*). */
export const statusLabelOf = (status: SectionStatus, locale: Locale = "ru"): string => translate(locale, `book.section.${status}`);

/**
 * Л5b (#1363): надзаголовок раздела — «Глава 2 · рассказами» на языке интерфейса (ключи bookAny.chapterN / bookAny.section
 * и book.section.*). По-русски — та же строка, что была в компонентах.
 */
export function sectionEyebrow(s: Pick<SectionView, "number" | "status">, locale: Locale = "ru"): string {
  const head = s.number ? translate(locale, "bookAny.chapterN", { n: s.number }) : translate(locale, "bookAny.section");
  return [head, s.status === "chapter" ? null : statusLabelOf(s.status, locale)].filter(Boolean).join(" · ");
}

/** Подпись статуса в оглавлении: статус записи главы (1B, флаг record_loop), иначе «пропущено рассказчиком» (1A) или статус сборки. */
export function sectionStatusLabel(s: Pick<SectionView, "status" | "skipped" | "record" | "statusText">): string {
  return s.statusText ?? sectionStatusLabelIn(s, "ru");
}

/** Л4b (#1304): то же на языке интерфейса. */
export function sectionStatusLabelIn(s: Pick<SectionView, "status" | "skipped" | "record">, locale: Locale): string {
  return s.record?.label ?? (s.skipped ? skippedLabel(locale) : statusLabelOf(s.status, locale));
}
