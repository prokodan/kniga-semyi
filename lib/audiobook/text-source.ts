// А2 (#1553, флаг audiobook_v1): откуда дорожка A берёт текст — тот же текст книги, что печатает PDF на языке дорожки:
//   • раздел с готовой главой сборщика — её текст на языке дорожки (оригинал или готовый перевод той же сборки, с ручными
//     правками семьи и правками имён — как anyBookInput в lib/book/build.ts);
//   • раздел без готовой главы — рассказы раздела на языке дорожки (название + текст), как книга печатает раздел рассказами;
//   • главы — по версии книги строки (Короткая / Стандарт / Полная), строки глав нужного состава — editionRows.
// Имена и места — уже в написании семьи на языке дорожки (правки имён, spelled); у русского текста — ещё формы
// произношения словаря семьи (ударения, lib/voice/pronounce.ts), числа и годы — как в тексте.
// Только чтение через порты книги и голоса: база с сервера, без прямых вызовов supabase-js. Ничего не пишет.
import "server-only";
import { EDITION_PROFILES, type Edition } from "@/content/editions";
import { readyChaptersAny } from "@/lib/book/chapters";
import { loadChapterRows } from "@/lib/book/chapters-db";
import { loadSource, spelled } from "@/lib/book/build";
import { editionRows, profileFor } from "@/lib/book/assemble/edition";
import { withManual } from "@/lib/book/manual-show";
import { isBookChapter } from "@/lib/book/pdf/model";
import { storyTextIn } from "@/lib/book/texts";
import { spellChapterRow } from "@/lib/spelling";
import { bookRepoOrNull } from "@/lib/db/book";
import { pronounceText } from "@/lib/voice/pronounce";
import { familySays } from "@/lib/voice/synth";
import type { BookLang } from "@/lib/types";
import { audiobookChapters } from "./intro";
import { appendExtraA } from "./extra";
import { loadExtraSource } from "./extra-source";
import { planTrackA, type SourceSection, type TrackAPlan } from "./text";
import type { AudiobookRow } from "./types";
import type { NarratorGender } from "./narrator";

export interface TrackAText {
  plan: TrackAPlan;
  /** Пол рассказчика (поле рассказчика, иначе человек древа) — для голоса диктора; не указан — null */
  gender: NarratorGender;
  /** Текст для голоса: формы произношения семьи (только русский) */
  speak(text: string): string;
}

const editionOf = (e: string | null | undefined): Edition | null => (e && e in EDITION_PROFILES ? (e as Edition) : null);

/** Текст дорожки A семьи по строке аудиокниги. Нет семьи / рассказчика — пустой план. */
export async function loadTrackAText(row: Pick<AudiobookRow, "family_id" | "lang" | "edition">): Promise<TrackAText> {
  const lang = row.lang as BookLang;
  const edition = editionOf(row.edition);
  const chapters = audiobookChapters(edition);
  const empty: TrackAText = { plan: { lang, chapters: [], chars: 0 }, gender: null, speak: (t) => t };
  const raw = await loadSource(row.family_id);
  if (!raw?.storyteller) return empty;
  const { src, spell } = await spelled(raw);
  const st = src.storyteller!;
  const profile = profileFor(edition ?? "standard");

  // 1. готовые главы сборщика на языке дорожки (с ручными правками семьи)
  const rawRows = editionRows(await loadChapterRows(row.family_id), profile);
  const rows = spell.active ? rawRows.map((r) => spellChapterRow(r, spell)) : rawRows;
  const repo = bookRepoOrNull();
  const manual = new Map<string, Partial<Record<string, unknown>>>();
  if (repo) {
    const blocks = [...new Set(rows.filter((r) => r.storyteller_id === st.id).map((r) => r.block))];
    await Promise.all(blocks.map(async (block) => manual.set(block, await repo.chapterManual({ familyId: row.family_id, storytellerId: st.id, block }).catch(() => ({})))));
  }
  const ready = readyChaptersAny(rows, st.id, [lang], (r, mains) => withManual(manual.get(r.block) ?? {}, r, mains));
  const byBlock = new Map<string, SourceSection[]>();
  for (const c of ready.values()) {
    const t = c.texts[lang];
    if (t?.pieces.length) byBlock.set(c.block, [{ title: t.title, pieces: t.pieces }]);
  }

  // 2. разделы без готовой главы — рассказы раздела на языке дорожки, по порядку книги. Глава версии из нескольких
  // разделов с готовой главой сборщика (она одна на всю главу, у «головы») рассказами не дополняется — иначе текст дважды
  const covered = new Set(chapters.filter((c) => c.blocks.some((b) => byBlock.has(b))).flatMap((c) => c.blocks as readonly string[]));
  const stories = src.stories
    .filter((s) => s.storyteller_id === st.id && isBookChapter(s) && s.block && !covered.has(s.block))
    .sort((a, b) => (a.sort_order ?? Number.MAX_SAFE_INTEGER) - (b.sort_order ?? Number.MAX_SAFE_INTEGER) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  const fromStories = new Map<string, SourceSection[]>();
  for (const s of stories) {
    const t = storyTextIn(s, src.texts ?? [], lang);
    if (!t?.text?.trim()) continue;
    const pieces = t.text
      .replace(/\r\n?/g, "\n")
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((text) => ({ kind: "para" as const, text }));
    const list = fromStories.get(s.block!) ?? [];
    list.push({ title: t.title?.trim() || null, pieces });
    fromStories.set(s.block!, list);
  }
  for (const [b, l] of fromStories) byBlock.set(b, l);

  const words = lang === "ru" ? await familySays(row.family_id) : [];
  // Х1 (#1574): новые главы Полной — после глав разделов, только если в книге есть главы разделов
  const base = planTrackA(chapters, byBlock, lang);
  const plan = base.chapters.length ? appendExtraA(base, edition, await loadExtraSource(src, lang, edition), lang) : base;
  return {
    plan,
    gender: st.gender === "f" || st.gender === "m" ? st.gender : (src.entityGender ?? null),
    speak: (t) => (words.length ? pronounceText(t, words) : t),
  };
}
