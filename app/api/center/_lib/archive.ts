import "server-only";
// Витрина архива (кабинет центра): книги и главы рассказчиков, разрешивших показывать их сотрудникам (у книг АКНЦ до Ц1 — archive_consent).
// #201, Ц1: только книги этого центра (centerOf); семьи /start в кабинет не попадают.
// Ссылки: книга /book/<токен>, глава /chapter/<id>?token=…, голос /listen/<id>?s=<подпись> (как QR в книге).
// Кабинет закрыт PIN — ссылки с токеном семьи видит только центр.
import { BLOCKS } from "@/content/questions/blocks";
import { orderByLife } from "@/lib/book/order";
import { chapterText, loadStoryTexts, nativeOriginal } from "@/lib/book/texts";
import { listenPath } from "@/lib/book/qr";
import { getDbOrNull } from "@/lib/db";
import { archiveDbSource } from "@/lib/db/api";
import { getFamilyStore, serviceLinkToken, type MemoryFamilyStore } from "@/lib/db/access";
import { centerOf, inCenter, type CenterRow } from "@/lib/centers/books";
import { memoryRowsOf } from "@/lib/centers/memory-rows";
import { namesHidden } from "@/lib/centers/support";
import type { Book, BookStatus, Family, LifeBlock, Story, Storyteller } from "@/lib/types";

export interface ArchiveChapter {
  id: string;
  block: LifeBlock | null;
  section: string;
  sectionKo: string;
  title: string;
  titleKo: string | null;
  quote: string | null;
  minutes: number;
  chapterHref: string;
  /** null — голоса нет (запись удалена или это демо без загруженного голоса) */
  voiceHref: string | null;
}

export interface ArchiveFamily {
  id: string;
  name: string;
  isDemo: boolean;
  storyteller: { name: string; nameKo: string | null; birthYear: number | null; birthPlace: string | null } | null;
  book: { status: BookStatus | "none"; pages: number | null };
  bookHref: string;
  chapters: ArchiveChapter[];
}

type FamilyPick = Pick<Family, "id" | "name" | "source" | "access_token" | "is_demo" | "created_at"> & { archive_consent?: boolean; row?: CenterRow | null };
type StPick = Pick<Storyteller, "family_id" | "name" | "name_ko" | "birth_year" | "birth_place" | "created_at">;
type StoryPick = Pick<Story, "id" | "family_id" | "block" | "title" | "title_ko" | "quote" | "duration_sec" | "audio_url" | "created_at">;
type BookPick = Pick<Book, "family_id" | "status" | "page_count" | "created_at">;

interface ArchiveRows {
  families: FamilyPick[];
  storytellers: StPick[];
  stories: StoryPick[];
  books: BookPick[];
}

async function rows(orgId: string): Promise<ArchiveRows> {
  const src = archiveDbSource(); // А3б: Kysely или supabase-js; null — базы нет
  if (!src) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const g = globalThis as { __bookMemory?: Map<string, { book: Book }> };
    const all = [...(store.families?.values() ?? [])];
    const marks = await memoryRowsOf(all.map((f) => f.id));
    const families = all
      .map((f) => ({ ...f, ...(marks ? { row: marks.get(f.id) ?? null } : {}) }))
      .filter((f) => {
        const ref = centerOf(f, f.row);
        return inCenter(orgId, ref) && ref.showStaff;
      });
    const ids = new Set(families.map((f) => f.id));
    return structuredClone({
      families,
      storytellers: [...(store.storytellers?.values() ?? [])].filter((s) => ids.has(s.family_id)),
      stories: [...(store.stories?.values() ?? [])].filter((s) => ids.has(s.family_id) && s.status === "ready" && !s.parent_story_id),
      books: [...(g.__bookMemory?.values() ?? [])].map(({ book }) => book).filter((b) => ids.has(b.family_id)),
    });
  }
  // А1б: открытого токена в базе нет — ссылки архива идут по ссылке киоска / центра (serviceLinkToken)
  const families = await Promise.all((await src.centerFamilies(orgId)).map(async (f) => ({ ...f, access_token: (await serviceLinkToken(f.id)) ?? "" })));
  const ids = families.map((f) => f.id);
  if (ids.length === 0) return { families, storytellers: [], stories: [], books: [] };
  const { storytellers, stories: list, books } = await src.centerContent(orgId, ids);
  // #245: название и цитата — story_texts, если строка есть, иначе колонки (одна загрузка на запрос; таблица — область lib/book)
  const db = getDbOrNull();
  const texts = db ? await loadStoryTexts(db, list.map((s) => s.id)) : [];
  return {
    families,
    storytellers,
    stories: list.map((s) => {
      const cols = { ...s, text_ru: null, text_ko: null, quote_ko: null };
      const ru = chapterText(cols, texts, "ru");
      // Л6b (#1382): история на языке рассказа без русского перевода — название и цитата оригинала (а не «Рассказ N»)
      const own = ru.title?.trim() ? null : nativeOriginal(cols, texts);
      return { ...s, title: own?.title ?? ru.title, quote: own ? own.quote : ru.quote, title_ko: own?.lang === "ko" ? null : chapterText(cols, texts, "ko").title };
    }),
    books,
  };
}

/** Чистая сборка витрины из строк (тестируется без базы). */
export function buildArchive(orgId: string, r: ArchiveRows, opts: { hideDemo?: boolean } = {}): ArchiveFamily[] {
  const byCreated = <T extends { created_at: string }>(xs: T[]) => [...xs].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return byCreated(r.families)
    .filter((f) => inCenter(orgId, centerOf(f, f.row)) && !(opts.hideDemo && f.is_demo))
    .map((f) => {
      const token = encodeURIComponent(f.access_token);
      const st = byCreated(r.storytellers.filter((s) => s.family_id === f.id))[0] ?? null;
      const book = byCreated(r.books.filter((b) => b.family_id === f.id)).at(-1) ?? null;
      const chapters = orderByLife(r.stories.filter((s) => s.family_id === f.id)).map((s, i): ArchiveChapter => {
        const b = BLOCKS.find((x) => x.id === s.block);
        return {
          id: s.id,
          block: s.block,
          section: b?.ru ?? "Рассказ",
          sectionKo: b?.ko ?? "이야기",
          title: s.title?.trim() || `Рассказ ${i + 1}`,
          titleKo: s.title_ko?.trim() || null,
          quote: s.quote?.trim() || null,
          minutes: Math.round(((s.duration_sec ?? 0) / 60) * 10) / 10,
          chapterHref: `/chapter/${s.id}?token=${token}`,
          voiceHref: s.audio_url ? listenPath(s.id) : null,
        };
      });
      return {
        id: f.id,
        name: f.name,
        isDemo: f.is_demo,
        storyteller: st ? { name: st.name, nameKo: st.name_ko, birthYear: st.birth_year, birthPlace: st.birth_place } : null,
        book: { status: book?.status ?? "none", pages: book?.page_count ?? null },
        bookHref: `/book/${token}`,
        chapters,
      };
    });
}

export async function loadArchive(orgId: string, opts: { hideDemo?: boolean } = {}): Promise<ArchiveFamily[]> {
  // Ц2 (§5.7): в архиве имена, тексты и ссылки книг — в админский режим и закрытому центру он не отдаётся, кто бы его ни позвал
  if (await namesHidden(orgId)) return [];
  return buildArchive(orgId, await rows(orgId), opts);
}
