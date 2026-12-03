// #587 «Киоск на v2» (чат N4): кабинет центра у семьи со сборщиком книги (флаг book_assembler) — связные главы
// (book_chapters), статусы глав по разделам, «Рецепт семьи», древо. Семьи без флага — как раньше (v1), этот модуль их
// не касается. Чистая сборка (без базы и без next/*) — тестируется; загрузка — ./v2-load.ts.
import { BLOCKS } from "@/content/questions/blocks";
import { readyChapters, type ChapterPiece } from "@/lib/book/chapters";
import { isMainRow } from "@/lib/book/level/review";
import type { BookChapter, LifeBlock } from "@/lib/types";

/** Статус главы-раздела для центра. */
export type V2ChapterStatus = "ready" | "assembling" | "stories" | "waiting";

export const V2_STATUS_LABEL: Record<V2ChapterStatus, string> = {
  ready: "связная глава готова",
  assembling: "глава собирается",
  stories: "показывается рассказами",
  waiting: "ждёт сборки",
};

export interface V2Chapter {
  block: LifeBlock;
  section: string;
  sectionKo: string;
  status: V2ChapterStatus;
  /** Готовых рассказов раздела (без уточнений и пропусков) */
  stories: number;
  /** Только у готовой главы: подзаголовок, эпиграф, начало текста, корейский подзаголовок */
  title: string | null;
  titleKo: string | null;
  epigraph: string | null;
  excerpt: string | null;
  /** Глава на странице семьи (якорь раздела) — ссылка с токеном, видна только в кабинете */
  href: string;
  /** Голоса главы — подписанная ссылка, как QR главы в книге; только у готовой главы */
  listenHref: string | null;
}

export interface V2Recipe {
  storyId: string;
  dish: string | null;
  cook: string | null;
  ingredients: string[];
  steps: string[];
}

export interface CenterV2Family {
  chapters: V2Chapter[];
  counts: Record<V2ChapterStatus, number>;
  recipes: V2Recipe[];
  /** Древо семьи (флаг family_tree) — /f/<токен>/tree; null — без древа */
  treeHref: string | null;
}

export interface V2Input {
  familyId: string;
  storytellerId: string | null;
  tree: boolean;
  token: string;
  stories: { block: LifeBlock | null; status: string; parent_story_id: string | null; storyteller_id: string | null }[];
  rows: BookChapter[];
  recipes?: V2Recipe[];
  /** Подписанная ссылка «голоса главы» (lib/book/qr chapterListenPath) — передаёт загрузчик */
  listen?: (storytellerId: string, block: LifeBlock) => string;
}

const EXCERPT = 240;

function excerptOf(pieces: readonly ChapterPiece[]): string | null {
  const first = pieces.find((p) => p.kind === "para");
  if (!first || first.kind !== "para") return null;
  const t = first.text.trim();
  if (t.length <= EXCERPT) return t;
  const cut = t.slice(0, EXCERPT);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), EXCERPT - 40)).trim()}…`;
}

/**
 * Главы-разделы рассказчика по порядку карты жизни: разделы, где есть хоть один рассказ. Готовая глава (её показывает и
 * страница семьи — readyChapters) → «связная глава»; сборка главы на шаге assembling / checking / translating →
 * «собирается»; отклонена / сбой / готова, но не показывается → «рассказами»; строки нет → «ждёт сборки».
 */
export function buildV2Family(input: V2Input): CenterV2Family {
  const own = input.stories.filter((s) => !s.parent_story_id && s.status !== "skipped" && (!input.storytellerId || s.storyteller_id === input.storytellerId));
  const ready = readyChapters(input.rows, input.storytellerId);
  const mainRows = input.rows.filter((r) => isMainRow(r) && r.storyteller_id === input.storytellerId);
  const counts: Record<V2ChapterStatus, number> = { ready: 0, assembling: 0, stories: 0, waiting: 0 };
  const chapters: V2Chapter[] = [];
  for (const b of BLOCKS) {
    const inSection = own.filter((s) => s.block === b.id);
    const shown = ready.get(b.id);
    if (!inSection.length && !shown) continue;
    const row = mainRows.find((r) => r.block === b.id);
    const status: V2ChapterStatus = shown
      ? "ready"
      : row && (row.status === "assembling" || row.status === "checking" || row.status === "translating")
        ? "assembling"
        : row
          ? "stories"
          : "waiting";
    counts[status] += 1;
    chapters.push({
      block: b.id,
      section: b.ru,
      sectionKo: b.ko,
      status,
      stories: inSection.filter((s) => s.status === "ready").length,
      title: shown?.texts.ru.title ?? null,
      titleKo: shown?.texts.ko?.title ?? null,
      epigraph: shown?.texts.ru.epigraph ?? null,
      excerpt: shown ? excerptOf(shown.texts.ru.pieces) : null,
      href: `/f/${encodeURIComponent(input.token)}#chapter-${b.id}`,
      listenHref: shown && input.storytellerId && input.listen ? input.listen(input.storytellerId, b.id) : null,
    });
  }
  return {
    chapters,
    counts,
    recipes: input.recipes ?? [],
    treeHref: input.tree ? `/f/${encodeURIComponent(input.token)}/tree` : null,
  };
}

/** Строка статусов для карточки семьи: «2 связные главы · 1 собирается · 1 рассказами». */
export function v2CountsText(c: Record<V2ChapterStatus, number>): string {
  const parts: string[] = [];
  if (c.ready) parts.push(`${c.ready} ${plural(c.ready, "связная глава", "связные главы", "связных глав")}`);
  if (c.assembling) parts.push(`${c.assembling} собирается`);
  if (c.stories) parts.push(`${c.stories} рассказами`);
  if (c.waiting) parts.push(`${c.waiting} ждёт сборки`);
  return parts.length ? parts.join(" · ") : "глав пока нет";
}

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** Сводка по всем семьям книги 2.0 — для /center. */
export function v2Totals(list: readonly CenterV2Family[]): { families: number; ready: number; assembling: number } {
  return {
    families: list.length,
    ready: list.reduce((n, f) => n + f.counts.ready, 0),
    assembling: list.reduce((n, f) => n + f.counts.assembling, 0),
  };
}
