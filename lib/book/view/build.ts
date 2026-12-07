// U1 (#770, флаг book_nav): модель книги из уже прочитанных строк — чистая функция без базы (тесты, три аудитории).
// Правила те же, что у прежней страницы семьи (app/(family)/f/[token]/page.tsx) — их не переписываем, а зовём:
//   • глава раздела — readyChapters (lib/book/chapters.ts), рассказы главы по её порядку — storiesInChapterOrder;
//   • «собирается» — русская строка book_chapters в assembling / checking;
//   • куски (#684, #685) — lib/book/pieces.ts; ТЕКСТ куска берём из text_ru исходного рассказа по номерам предложений
//     разметки (прежняя страница рассказов текстом не читала — у раздела из одних кусков оставалась одна ссылка);
//   • номер главы — chapterNumber среди разделов, где что-то есть (как в книге); у «пока нет» номера нет.
// Разделы — все восемь карты жизни по порядку костяка, затем «Другие рассказы» (рассказы без раздела), если они есть.
import { BLOCKS } from "@/content/questions/blocks";
import { sentencesOf, textOnly } from "@/lib/book/assemble/fragments";
import { chapterNumber, readyChapters, storiesInChapterOrder, type ReadyChapter } from "@/lib/book/chapters";
import type { RecipeCard } from "@/lib/book/level/recipe";
import { isMainRow, isShownChapter } from "@/lib/book/level/review";
import { narratorGender } from "@/lib/book/narrator";
import { chapterForeign, foreignCaption, orphanPieces, storedPieces, type ForeignPiece } from "@/lib/book/pieces";
import type { DecisionsView } from "@/lib/decisions/items";
import type { BookChapter, BookLang, LifeBlock, Story, Storyteller } from "@/lib/types";
import type { BookCapabilities } from "./capabilities";
import { chapterRecordLabel, type ChapterRecord } from "./record-status";
import type { BookHrefs, BookView, FragmentView, SectionRecord, SectionStatus, SectionView, StoryRef, StoryState } from "./types";

/** Рассказ, как его читает модель: сводка страницы семьи + текст (для кусков) — если загружен. */
export type ViewStory = Pick<Story, "id" | "storyteller_id" | "block" | "status" | "parent_story_id" | "created_at"> &
  Partial<Pick<Story, "title" | "text_ru" | "question_id">>;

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
  /** Строки book_chapters семьи (пусто — сборщик выключен или глав нет) */
  rows: readonly BookChapter[];
  /** Флаги семьи, которые меняют показ */
  assembler: boolean;
  multiTopic: boolean;
  tree: boolean;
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
}

const STATE = (s: string): StoryState => (s === "ready" ? "ready" : s === "failed" ? "failed" : "pending");

/** Подпись рассказа — как на прежней странице семьи (#166): название, «глава собирается…» или раздел. */
export function storyLabel(s: { status: string; title?: string | null }, sectionRu: string): string {
  const title = s.title?.trim();
  if (title) return title;
  return s.status === "ready" ? sectionRu : "глава собирается…";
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
export function lifeYearsText(st: Pick<Storyteller, "birth_year" | "death_year"> | null): string | null {
  return st?.birth_year ? `${st.birth_year}${st.death_year ? `–${st.death_year}` : ""} г. р.` : null;
}

export function buildBookView(o: BuildBookViewInput): BookView {
  const st = o.storyteller;
  const own = o.stories.filter((s) => !s.parent_story_id && (!st || s.storyteller_id === st.id));
  const assembled: Map<LifeBlock, ReadyChapter> = o.assembler && st ? readyChapters(o.rows as BookChapter[], st.id) : new Map();
  const assembling = new Set(
    o.rows.filter((r) => o.assembler && st && r.lang === "ru" && r.storyteller_id === st.id && (r.status === "assembling" || r.status === "checking")).map((r) => r.block),
  );
  const pieces = o.assembler && o.multiTopic && st && o.rows.length > 0;
  const orphans = pieces ? orphanPieces(o.rows, st!.id, own) : new Map<LifeBlock, ForeignPiece[]>();

  const byBlock = new Map<LifeBlock | null, ViewStory[]>();
  for (const s of [...own].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const b = s.block && blockMeta(s.block) ? s.block : null;
    byBlock.set(b, [...(byBlock.get(b) ?? []), s]);
  }
  const keys: (LifeBlock | null)[] = [...BLOCKS.map((b) => b.id), ...(byBlock.has(null) ? [null] : [])];
  const hasContent = (b: LifeBlock | null) => (byBlock.get(b)?.length ?? 0) > 0 || (b !== null && (assembled.has(b) || (orphans.get(b)?.length ?? 0) > 0));
  const present = keys.filter(hasContent);

  const ref = (s: ViewStory, sectionRu: string): StoryRef => ({ id: s.id, title: storyLabel(s, sectionRu), state: STATE(s.status), href: o.caps.showTokens ? o.storyHref(s.id) : null });
  const textOf = (id: string) => o.stories.find((s) => s.id === id)?.text_ru ?? null;
  const fragment = (p: ForeignPiece, inChapter: boolean, sentences: readonly number[] | null): FragmentView => ({
    storyId: p.storyId,
    storyTitle: p.title,
    from: p.from,
    fromRu: p.fromRu,
    caption: foreignCaption(p),
    text: p.text ?? (sentences ? fragmentText(textOf(p.storyId), sentences) : null),
    href: o.caps.showTokens ? o.storyHref(p.storyId) : null,
    inChapter,
  });

  const sections: SectionView[] = keys.map((block) => {
    const meta = blockMeta(block);
    const ru = meta?.ru ?? "Другие рассказы";
    const items = byBlock.get(block) ?? [];
    const ready = block ? assembled.get(block) : undefined;
    const number = block && hasContent(block) ? chapterNumber(block, present) : null;
    const rec = block ? o.records?.find((r) => r.block === block) : undefined;
    const label = rec ? chapterRecordLabel(rec) : null;
    const record: SectionRecord | null = rec?.status && label ? { status: rec.status, label } : null;
    const base = {
      block,
      key: block ?? "other",
      number,
      ru,
      second: o.ko && meta ? meta.ko : null,
      secondLang: o.ko && meta ? ("ko" as const) : null,
      ...(record ? { record } : {}),
    };
    if (ready && block && st) {
      const { inChapter, later } = storiesInChapterOrder(ready.storyOrder, items);
      // #684: чужие куски главы; текст — по номерам предложений строки главы (scores.fragments.in)
      const main = o.rows.filter((r) => r.storyteller_id === st.id && r.block === block && isMainRow(r));
      const stored = storedPieces(main.find((r) => isShownChapter(r)) ?? main[0], "in");
      const foreign = pieces ? chapterForeign(o.rows, st.id, block, own).map((p) => fragment(p, true, stored.find((x) => x.storyId === p.storyId)?.sentences ?? null)) : [];
      const sources = inChapter.length || new Set(foreign.map((f) => f.storyId)).size;
      return {
        ...base,
        status: "chapter" as SectionStatus,
        chapter: {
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
    return {
      ...base,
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
    langs: [...o.langs],
    ko: o.ko,
    storyteller: st
      ? {
          id: st.id,
          name: st.name,
          nameKo: st.name_ko ?? null,
          years: lifeYearsText(st),
          birthPlace: st.birth_place ?? null,
          gender: narratorGender({ storyteller: st.gender ?? null, name: st.name }),
        }
      : null,
    progress: {
      covered: BLOCKS.map((b) => b.id).filter((b) => own.some((s) => s.block === b)),
      stories: own.length,
      bookCount: o.bookCount ?? null,
    },
    sections,
    decisions: o.caps.canDecide ? o.decisions : null,
    recipes: [...(o.recipes ?? [])],
    tree: o.tree,
    voices: o.caps.showVoices ? own.filter((s) => s.status === "ready").length : 0,
    hrefs: o.hrefs,
  };
}

/** Раздел по ключу адреса (/f/<токен>/chapter/<раздел>). */
export function sectionByKey(view: Pick<BookView, "sections">, key: string): SectionView | null {
  return view.sections.find((s) => s.key === key) ?? null;
}

/** Следующий раздел, где что-то есть («Следующая глава →»); «пока нет» пропускаем. */
export function nextSection(view: Pick<BookView, "sections">, key: string): SectionView | null {
  const i = view.sections.findIndex((s) => s.key === key);
  if (i < 0) return null;
  return view.sections.slice(i + 1).find((s) => s.status !== "none") ?? null;
}

/** #894: подпись раздела, где рассказчик пропустил все темы, — осознанный выбор, а не «пока нет». */
export const SKIPPED_LABEL = "пропущено рассказчиком";

/** Подпись статуса в оглавлении — тёплая, коротко. */
export const STATUS_LABEL: Readonly<Record<SectionStatus, string>> = {
  chapter: "глава",
  stories: "рассказами",
  assembling: "собирается",
  none: "пока нет",
};

/** Подпись статуса в оглавлении: статус записи главы (1B, флаг record_loop), иначе «пропущено рассказчиком» (1A) или статус сборки. */
export function sectionStatusLabel(s: Pick<SectionView, "status" | "skipped" | "record">): string {
  return s.record?.label ?? (s.skipped ? SKIPPED_LABEL : STATUS_LABEL[s.status]);
}
