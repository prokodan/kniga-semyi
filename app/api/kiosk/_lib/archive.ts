import "server-only";
// #200: «Архив» киоска и полноэкранный «▶ Показ» — публичный экран в центре. Только семьи киоска (source = 'kiosk')
// с archive_consent = true (демо «Ли Нина · пример» — тоже). Только чтение и только то, что можно показать залу:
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
import { loadStoryTexts, withStoryTexts } from "@/lib/book/texts";
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { loadViews, onBookModule } from "@/lib/book/view/audience";
import type { BookView } from "@/lib/book/view/types";
import type { BookChapter, Family, Story, Storyteller } from "@/lib/types";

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
}

const FAMILY_COLS = "id, name, is_demo, created_at";
const ST_COLS = "id, family_id, name, name_ko, birth_year, birth_place, created_at";
const STORY_COLS = "id, family_id, storyteller_id, block, title, title_ko, quote, quote_ko, text_ru, text_ko, created_at";

const pick = <T extends object, K extends keyof T>(o: T, keys: K[]) => Object.fromEntries(keys.map((k) => [k, o[k]])) as Pick<T, K>;

/** Отбор из полных строк (локальный режим и тесты): только киоск + согласие, только готовые главы, без лишних полей. */
export function pickShowRows(all: { families: Family[]; storytellers: Storyteller[]; stories: Story[] }): ShowRows {
  const families = all.families.filter((f) => f.source === "kiosk" && f.archive_consent);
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

async function rows(): Promise<ShowRows> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const all = [...(store.families?.values() ?? [])];
    const picked = pickShowRows({
      families: all,
      storytellers: [...(store.storytellers?.values() ?? [])],
      stories: [...(store.stories?.values() ?? [])],
    });
    // U5: модуль и без базы (локальный режим); главы сборщика без базы не читаются — разделы рассказами
    const moduleIds = all.filter((f) => f.source === "kiosk" && f.archive_consent && onBookModule(f)).map((f) => f.id);
    return moduleIds.length ? { ...picked, moduleIds } : picked;
  }
  // labs — только чтобы решить флаг сборщика здесь, на сервере; в витрину не попадают
  const fam = await db.from("families").select(`${FAMILY_COLS}, labs`).eq("source", "kiosk").eq("archive_consent", true).limit(500);
  if (fam.error) throw new Error(`архив киоска: ${fam.error.message}`);
  const withLabs = (fam.data ?? []) as (FamilyPick & { labs?: string[] | null })[];
  const families = withLabs.map((f) => pick(f, ["id", "name", "is_demo", "created_at"]));
  // U5: семьи на книжном модуле — своим путём (модель книги), не #729
  const moduleIds = withLabs.filter((f) => onBookModule({ id: f.id, source: "kiosk", labs: f.labs ?? null })).map((f) => f.id);
  const assembledIds = withLabs
    .filter((f) => !moduleIds.includes(f.id) && flag("book_assembler", { familyId: f.id, labs: f.labs ?? null }))
    .map((f) => f.id);
  const ids = families.map((f) => f.id);
  if (ids.length === 0) return { families, storytellers: [], stories: [] };
  const [st, stories] = await Promise.all([
    db.from("storytellers").select(ST_COLS).in("family_id", ids),
    db.from("stories").select(STORY_COLS).in("family_id", ids).eq("status", "ready").is("parent_story_id", null).limit(5000),
  ]);
  if (st.error) throw new Error(`архив киоска, рассказчики: ${st.error.message}`);
  if (stories.error) throw new Error(`архив киоска, главы: ${stories.error.message}`);
  // #245: текст глав — story_texts, если строка есть, иначе колонки (одна загрузка на запрос)
  const list = (stories.data ?? []) as StoryPick[];
  const texts = await loadStoryTexts(db, list.map((s) => s.id));
  const out: ShowRows = {
    families,
    storytellers: (st.data ?? []) as StPick[],
    stories: list.map((s) => withStoryTexts(s, texts)),
    ...(moduleIds.length ? { moduleIds } : {}),
  };
  if (assembledIds.length === 0) return out;
  // #729: главы сборщика; не прочитались — эти семьи показываются рассказами, как раньше
  const ch = await db.from("book_chapters").select("*").in("family_id", assembledIds).limit(5000);
  if (ch.error) console.warn("[kiosk] архив, главы сборщика не прочитаны —", ch.error.message);
  return { ...out, assembled: { familyIds: assembledIds, chapters: ch.error ? [] : ((ch.data ?? []) as BookChapter[]) } };
}

/** Текст главы для витрины: абзацы и подзаголовки через пустую строку, «лесенка» — строками. */
function piecesText(pieces: readonly ChapterPiece[]): string {
  return pieces
    .map((p) => (p.kind === "ladder" ? p.lines.join("\n") : p.text).trim())
    .filter(Boolean)
    .join("\n\n");
}

function chapterSlide(t: { ru: ChapterText; ko?: ChapterText }, id: string, section: { ru: string; ko: string }): ShowChapter {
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
export function buildShow(r: ShowRows): ShowFamily[] {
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
      const stories = orderByLife(r.stories.filter((s) => s.family_id === f.id && (s.text_ru ?? "").trim()));
      const chapters = stories.map((s, i): ShowChapter => {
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
        ? viewSlides(view, stories)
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
export function viewSlides(view: BookView, stories: readonly StoryPick[]): ShowChapter[] {
  const out: ShowChapter[] = [];
  let n = 0;
  for (const s of view.sections) {
    if (s.status === "none") continue;
    const meta = BLOCKS.find((b) => b.id === s.block);
    const section = { ru: meta?.ru ?? "Рассказ", ko: meta?.ko ?? "이야기" };
    const ru = s.chapter?.texts.find((t) => t.lang === "ru");
    if (ru && view.storyteller && s.block) {
      const ko = s.chapter!.texts.find((t) => t.lang === "ko");
      out.push(chapterSlide(ko ? { ru, ko } : { ru }, `chapter-${view.storyteller.id}-${s.block}`, section));
    }
    let any = false;
    for (const ref of [...(ru ? [] : s.stories), ...s.later]) {
      n += 1;
      const story = stories.find((x) => x.id === ref.id && (x.text_ru ?? "").trim());
      if (!story) continue;
      any = true;
      out.push(storySlide(story, `Рассказ ${n}`));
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

export async function loadShow(): Promise<ShowFamily[]> {
  const r = await rows();
  if (!r.moduleIds?.length) return buildShow(r);
  // U5: модель семьи не прочиталась — её нет в views, семья показывается рассказами (v1)
  const views = await loadViews(r.moduleIds, { audience: "kiosk" }).catch(() => new Map<string, BookView>());
  return buildShow({ ...r, views });
}
