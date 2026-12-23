import "server-only";
// #200: «Архив» киоска и полноэкранный «▶ Показ» — публичный экран в центре. Только книги этого центра (Ц1: centerOf),
// разрешённые для общего экрана; у книг АКНЦ до Ц1 это archive_consent = true (демо «Ли Нина · пример» — тоже). Только чтение и только то, что можно показать залу:
// имя рассказчика, годы, место, главы RU / KR. Никаких access_token, ссылок /f/, /book/, /chapter/?token, /draft
// и голоса: согласие на запись говорит «записи и книгу видит только наша семья» (consent/[token]/text.ts).
// Свой загрузчик, а не app/api/center/_lib/archive.ts: там ссылки с токеном для кабинета центра.
// #729 (эпик #587): семья со сборщиком книги (флаг book_assembler) — раздел с готовой связной главой (readyChapters, та же
// глава, что на странице семьи и в книге) показывается одной главой вместо рассказов раздела; разделы без готовой
// главы — рассказами, как раньше. Без флага — витрина прежняя.
// U5: семья на книжном модуле (book_assembler + book_nav) — слайды из модели книги киоска (loadBookView, аудитория «киоск»:
// без голосов, ссылок с токеном и «Решений»): разделы по костяку, связная глава одним слайдом, рассказы раздела — своими
// слайдами, раздел из одних перенесённых кусков — слайдом с их текстом. Текст рассказов — отсюда же (готовые, как раньше).
import { BLOCKS } from "@/content/questions/blocks";
import { readyChapters, type ChapterPiece, type ChapterText } from "@/lib/book/chapters";
import { orderByLife } from "@/lib/book/order";
import { isNativeStory, loadStoryTexts, storyTextFor, storyTextIn, withStoryTexts, type StoryTextRow } from "@/lib/book/texts";
import { getDbOrNull } from "@/lib/db";
import { archiveDbSource } from "@/lib/db/api";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { loadViews, onBookModule } from "@/lib/book/view/audience";
import type { BookView } from "@/lib/book/view/types";
import { centerOf, inCenter, type CenterRow } from "@/lib/centers/books";
import { memoryRowsOf } from "@/lib/centers/memory-rows";
import type { BookChapter, BookLang, Family, Story, Storyteller } from "@/lib/types";

export interface ShowChapter {
  id: string;
  section: string;
  sectionKo: string;
  title: string;
  titleKo: string | null;
  quote: string | null;
  quoteKo: string | null;
  textRu: string;
  textKo: string | null;
  /** #729: связная глава раздела (книга 2.0), а не отдельный рассказ; у v1 поля нет */
  linked?: true;
  /**
   * К1 «Показ 2.0»: язык titleKo / quoteKo / textKo, если это казахский (RU | KZ); нет — корейский, как было.
   * Л9a (#1390): у книги на любом языке (display.any) — любой второй язык книги (en / uk / ru тоже).
   */
  lang2?: BookLang;
  /** Л9a (#1390): язык textRu / title / quote, если это не русский (основной язык книги на любом языке); нет — русский */
  lang?: BookLang;
  /** Л9a (#1390): имя раздела на втором языке (книга на любом языке); нет — sectionKo, как было */
  section2?: string;
}

/** К1: сборка витрины с казахским вторым языком (только «Показ 2.0»; прежний «▶ Показ» — как был). */
export interface ShowOpts {
  kk?: boolean;
}

export interface ShowFamily {
  id: string;
  isDemo: boolean;
  name: string;
  nameKo: string | null;
  birthYear: number | null;
  birthPlace: string | null;
  chapters: ShowChapter[];
}

type FamilyPick = Pick<Family, "id" | "name" | "is_demo" | "created_at">;
type StPick = Pick<Storyteller, "family_id" | "name" | "name_ko" | "birth_year" | "birth_place" | "created_at"> & { id?: string };
type StoryPick = Pick<Story, "id" | "family_id" | "storyteller_id" | "block" | "title" | "title_ko" | "quote" | "quote_ko" | "text_ru" | "text_ko" | "created_at">;

export interface ShowRows {
  families: FamilyPick[];
  storytellers: StPick[];
  stories: StoryPick[];
  /** #729: семьи со сборщиком книги (флаг решён на сервере) и их главы book_chapters; нет — витрина v1 */
  assembled?: { familyIds: string[]; chapters: BookChapter[] };
  /** U5: id семей на книжном модуле (модели читает loadShow); у них #729 не действует */
  moduleIds?: string[];
  /** U5: модели книги киоска этих семей (id семьи → модель) */
  views?: Map<string, BookView>;
  /**
   * Л6b (#1382): строки story_texts историй — у истории на языке рассказа (Л4e) русских колонок нет, её текст — здесь.
   * Нет — витрина как до Л6b (такие истории молча пропускались).
   */
  texts?: readonly StoryTextRow[];
}

const pick = <T extends object, K extends keyof T>(o: T, keys: K[]) => Object.fromEntries(keys.map((k) => [k, o[k]])) as Pick<T, K>;

/** Отбор из полных строк (локальный режим и тесты): только книги этого центра, разрешённые для экрана, только готовые главы, без лишних полей. */
export function pickShowRows(orgId: string, all: { families: (Family & { row?: CenterRow | null })[]; storytellers: Storyteller[]; stories: Story[] }): ShowRows {
  const families = all.families.filter((f) => onScreen(orgId, f));
  const ids = new Set(families.map((f) => f.id));
  return {
    families: families.map((f) => pick(f, ["id", "name", "is_demo", "created_at"])),
    storytellers: all.storytellers
      .filter((s) => ids.has(s.family_id))
      .map((s) => pick(s, ["id", "family_id", "name", "name_ko", "birth_year", "birth_place", "created_at"])),
    stories: all.stories
      .filter((s) => ids.has(s.family_id) && s.status === "ready" && !s.parent_story_id)
      .map((s) => pick(s, ["id", "family_id", "storyteller_id", "block", "title", "title_ko", "quote", "quote_ko", "text_ru", "text_ko", "created_at"])),
  };
}

/** Книга этого центра, и её можно показать на общем экране. */
function onScreen(orgId: string, f: Pick<Family, "source" | "archive_consent"> & { row?: CenterRow | null }): boolean {
  const ref = centerOf(f, f.row);
  return inCenter(orgId, ref) && ref.showScreen;
}

async function rows(orgId: string): Promise<ShowRows> {
  const src = archiveDbSource(); // А3б: Kysely или supabase-js; null — базы нет
  if (!src) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const list = [...(store.families?.values() ?? [])];
    const marks = await memoryRowsOf(list.map((f) => f.id));
    const all = marks ? list.map((f) => ({ ...f, row: marks.get(f.id) ?? null })) : list;
    const picked = pickShowRows(orgId, {
      families: all,
      storytellers: [...(store.storytellers?.values() ?? [])],
      stories: [...(store.stories?.values() ?? [])],
    });
    // U5: модуль и без базы (локальный режим); главы сборщика без базы не читаются — разделы рассказами
    const moduleIds = all.filter((f) => onScreen(orgId, f) && onBookModule(f)).map((f) => f.id);
    return moduleIds.length ? { ...picked, moduleIds } : picked;
  }
  const families = await src.showFamilies(orgId);
  // U5: все книги центра — на книжном модуле, своим путём (модель книги), не #729 (чат 2C-7: book_nav у всех)
  const moduleIds = families.map((f) => f.id);
  const ids = families.map((f) => f.id);
  if (ids.length === 0) return { families, storytellers: [], stories: [] };
  const { storytellers, stories: list } = await src.showContent(orgId, ids);
  // #245: текст глав — story_texts, если строка есть, иначе колонки (одна загрузка на запрос; таблица — область lib/book)
  const db = getDbOrNull();
  const texts = db ? await loadStoryTexts(db, list.map((s) => s.id)) : [];
  return {
    families,
    storytellers,
    stories: list.map((s) => withStoryTexts(s, texts)),
    ...(moduleIds.length ? { moduleIds } : {}),
    ...(texts.length ? { texts } : {}),
  };
}

/** Текст главы для витрины: абзацы и подзаголовки через пустую строку, «лесенка» — строками. */
function piecesText(pieces: readonly ChapterPiece[]): string {
  return pieces
    .map((p) => (p.kind === "ladder" ? p.lines.join("\n") : p.text).trim())
    .filter(Boolean)
    .join("\n\n");
}

// ── Л6b (#1382): история на языке рассказа (Л4e) — текст на основном языке книги ──────────────────────────────────────
// Старая история (оригинал — русские колонки) идёт прежним путём, байт в байт. У истории на языке рассказа русского текста
// может не быть вовсе: основной слот слайда — первый язык книги с текстом (модель книги: display.main при book_any_lang;
// без модели — оригинал), второй — второй язык книги, если витрина его умеет (ko / kk).

// Л9a (#1390): второй язык показа — любой язык книги (en / uk / ru тоже), а не только ko / kk: «Показ 2.0» подписывает
// разворот на любом из пяти (components/kiosk/books/Book.tsx, SECOND_LANG). Путь без модели книги (display.any) — как был.
const SHOW_SECOND = ["ko", "kk", "en", "uk", "ru"] as const;
type ShowSecond = (typeof SHOW_SECOND)[number];
const showSecond = (l: BookLang | null | undefined): ShowSecond | null => ((SHOW_SECOND as readonly string[]).includes(l ?? "") ? (l as ShowSecond) : null);
type BlockMeta = (typeof BLOCKS)[number];
/** Имя раздела на языке книги (BLOCKS знает все пять). */
const blockName = (b: BlockMeta | undefined, lang: BookLang): string | undefined => (b ? (b as Record<string, string>)[lang] : undefined);
/** Поля языков слайда книги на любом языке: основной не русский, второй — не корейский, имя раздела на втором. */
function langFields(main: BookLang, lang2: BookLang | null, b: BlockMeta | undefined): Pick<ShowChapter, "lang" | "lang2" | "section2"> {
  const second = lang2 ? blockName(b, lang2) : undefined;
  return { ...(main !== "ru" ? { lang: main } : {}), ...(lang2 && lang2 !== "ko" ? { lang2 } : {}), ...(lang2 && second ? { section2: second } : {}) };
}

/** Основной и второй язык показа семьи: модель книги с book_any_lang — её display; иначе — как было (ru, второй — ko / kk). */
function showLangs(view: BookView | undefined): { main: BookLang; second: BookLang | null } {
  return view?.display?.any ? { main: view.display.main, second: view.display.second } : { main: "ru", second: null };
}

/** Есть что показать: русский текст (как раньше) или оригинал истории на языке рассказа. */
function hasShowText(s: StoryPick, rows: readonly StoryTextRow[] | undefined): boolean {
  if ((s.text_ru ?? "").trim()) return true;
  return Boolean(rows && isNativeStory(s, rows) && storyTextFor(s, rows, [])?.text?.trim());
}

/** Слайд истории на языке рассказа; старая история — null (её слайд — прежний). */
function nativeSlide(s: StoryPick, rows: readonly StoryTextRow[] | undefined, langs: { main: BookLang; second: BookLang | null }, title: string): ShowChapter | null {
  if (!rows || !isNativeStory(s, rows)) return null;
  const main = storyTextFor(s, rows, [langs.main]);
  if (!main?.text?.trim()) return null;
  const lang2 = showSecond(langs.second);
  const sec = lang2 && lang2 !== main.lang ? storyTextIn(s, rows, lang2) : null;
  const b = BLOCKS.find((x) => x.id === s.block);
  return {
    id: s.id,
    // Л9a (#1390): имя раздела — на языке основного текста (русская книга — как было)
    section: blockName(b, main.lang) ?? b?.ru ?? "Рассказ",
    sectionKo: b?.ko ?? "이야기",
    title: main.title?.trim() || title,
    titleKo: sec?.title?.trim() || null,
    quote: main.quote?.trim() || null,
    quoteKo: sec?.quote?.trim() || null,
    textRu: main.text.trim(),
    textKo: sec?.text?.trim() || null,
    ...langFields(main.lang, sec ? lang2 : null, b),
  };
}

function chapterSlide(t: { ru: ChapterText; ko?: ChapterText; kk?: ChapterText }, id: string, section: { ru: string; ko: string }): ShowChapter {
  if (!t.ko && t.kk) return { ...chapterSlide({ ru: t.ru, ko: t.kk }, id, section), lang2: "kk" };
  return {
    id,
    section: section.ru,
    sectionKo: section.ko,
    title: t.ru.title?.trim() || section.ru,
    titleKo: t.ko?.title?.trim() || null,
    quote: t.ru.epigraph?.trim() || null,
    quoteKo: t.ko?.epigraph?.trim() || null,
    textRu: piecesText(t.ru.pieces),
    textKo: t.ko ? piecesText(t.ko.pieces) || null : null,
    linked: true,
  };
}

const byCreated = <T extends { created_at: string }>(xs: T[]) => [...xs].sort((a, b) => a.created_at.localeCompare(b.created_at));

/** Чистая сборка витрины (тестируется без базы). Семьи без готовых глав не показываем. */
export function buildShow(r: ShowRows, opts: ShowOpts = {}): ShowFamily[] {
  return byCreated(r.families)
    .map((f): ShowFamily => {
      const st = byCreated(r.storytellers.filter((s) => s.family_id === f.id))[0] ?? null;
      const view = r.views?.get(f.id);
      const ready = view
        ? null
        : r.assembled?.familyIds.includes(f.id)
        ? readyChapters(
            r.assembled.chapters.filter((c) => c.family_id === f.id),
            st?.id,
          )
        : null;
      const stories = orderByLife(r.stories.filter((s) => s.family_id === f.id && hasShowText(s, r.texts)));
      const langs = showLangs(view);
      const chapters = stories.map((s, i): ShowChapter => {
        const own = nativeSlide(s, r.texts, langs, `Рассказ ${i + 1}`);
        if (own) return own;
        const b = BLOCKS.find((x) => x.id === s.block);
        return {
          id: s.id,
          section: b?.ru ?? "Рассказ",
          sectionKo: b?.ko ?? "이야기",
          title: s.title?.trim() || `Рассказ ${i + 1}`,
          titleKo: s.title_ko?.trim() || null,
          quote: s.quote?.trim() || null,
          quoteKo: s.quote_ko?.trim() || null,
          textRu: (s.text_ru ?? "").trim(),
          textKo: s.text_ko?.trim() || null,
        };
      });
      // #729: книга 2.0 — раздел с готовой связной главой одной главой (на месте своего раздела), остальное — рассказами
      const shown = view
        ? viewSlides(view, stories, opts, r.texts)
        : ready?.size
        ? BLOCKS.flatMap((b) => {
            const ch = ready.get(b.id);
            if (ch) return [chapterSlide(ch.texts, `chapter-${ch.storytellerId}-${b.id}`, b)];
            return chapters.filter((_, i) => stories[i]!.block === b.id);
          }).concat(chapters.filter((_, i) => !BLOCKS.some((b) => b.id === stories[i]!.block)))
        : chapters;
      return {
        id: f.id,
        isDemo: f.is_demo,
        name: st?.name ?? f.name,
        nameKo: st?.name_ko ?? null,
        birthYear: st?.birth_year ?? null,
        birthPlace: st?.birth_place ?? null,
        chapters: shown,
      };
    })
    .filter((f) => f.chapters.length > 0);
}

/** Слайд рассказа — как у витрины v1. */
function storySlide(s: StoryPick, title: string): ShowChapter {
  const b = BLOCKS.find((x) => x.id === s.block);
  return {
    id: s.id,
    section: b?.ru ?? "Рассказ",
    sectionKo: b?.ko ?? "이야기",
    title: s.title?.trim() || title,
    titleKo: s.title_ko?.trim() || null,
    quote: s.quote?.trim() || null,
    quoteKo: s.quote_ko?.trim() || null,
    textRu: (s.text_ru ?? "").trim(),
    textKo: s.text_ko?.trim() || null,
  };
}

/**
 * U5: слайды семьи на книжном модуле — по разделам модели книги киоска. Связная глава — одним слайдом (RU и корейский,
 * если он есть в книге), рассказы раздела без главы и записанные после сборки — своими слайдами, раздел из одних
 * перенесённых кусков — слайдом с их текстом и пометкой «Из рассказа…». Рассказ без готового текста не показываем (как v1).
 */
export function viewSlides(view: BookView, stories: readonly StoryPick[], opts: ShowOpts = {}, rows?: readonly StoryTextRow[]): ShowChapter[] {
  const out: ShowChapter[] = [];
  let n = 0;
  const langs = showLangs(view);
  for (const s of view.sections) {
    if (s.status === "none") continue;
    const meta = BLOCKS.find((b) => b.id === s.block);
    const section = { ru: meta?.ru ?? "Рассказ", ko: meta?.ko ?? "이야기" };
    // Л6b: книга не на русском (book_any_lang) — основной слот главы на основном языке книги; нет его — русский, как было
    const mainText = langs.main !== "ru" ? s.chapter?.texts.find((t) => t.lang === langs.main) : undefined;
    if (mainText && view.storyteller && s.block) {
      const lang2 = showSecond(langs.second);
      const sec = lang2 && lang2 !== mainText.lang ? s.chapter!.texts.find((t) => t.lang === lang2) : undefined;
      // Л9a (#1390): второй язык — любой язык книги; подписи раздела — на языках слайда
      const slide = chapterSlide(sec ? { ru: mainText, ko: sec } : { ru: mainText }, `chapter-${view.storyteller.id}-${s.block}`, section);
      out.push({ ...slide, section: blockName(meta, langs.main) ?? slide.section, ...langFields(langs.main, sec ? lang2 : null, meta) });
    }
    const ru = mainText ?? s.chapter?.texts.find((t) => t.lang === "ru");
    if (ru && !mainText && view.storyteller && s.block) {
      const ko = s.chapter!.texts.find((t) => t.lang === "ko");
      const kk = opts.kk && !ko ? s.chapter!.texts.find((t) => t.lang === "kk") : undefined;
      out.push(chapterSlide(ko ? { ru, ko } : kk ? { ru, kk } : { ru }, `chapter-${view.storyteller.id}-${s.block}`, section));
    }
    let any = false;
    for (const ref of [...(ru ? [] : s.stories), ...s.later]) {
      n += 1;
      const story = stories.find((x) => x.id === ref.id && hasShowText(x, rows));
      if (!story) continue;
      any = true;
      out.push(nativeSlide(story, rows, langs, `Рассказ ${n}`) ?? storySlide(story, `Рассказ ${n}`));
    }
    const pieces = s.fragments.filter((f) => !f.inChapter && f.text);
    if (!ru && !any && pieces.length) {
      out.push({
        id: `pieces-${view.familyId}-${s.key}`,
        section: section.ru,
        sectionKo: section.ko,
        title: section.ru,
        titleKo: null,
        quote: null,
        quoteKo: null,
        textRu: pieces.map((f) => `${f.text}\n— ${f.caption}`).join("\n\n"),
        textKo: null,
        linked: true,
      });
    }
  }
  return out;
}

export async function loadShow(orgId: string): Promise<ShowFamily[]> {
  const r = await rows(orgId);
  if (!r.moduleIds?.length) return buildShow(r);
  // U5: модель семьи не прочиталась — её нет в views, семья показывается рассказами (v1)
  const views = await loadViews(r.moduleIds, { audience: "kiosk" }).catch(() => new Map<string, BookView>());
  return buildShow({ ...r, views });
}
