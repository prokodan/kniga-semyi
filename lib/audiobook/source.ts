// А1 (#1519): откуда дорожка B берёт рассказы — готовые рассказы книги семьи (без уточнений), язык оригинала каждого,
// файлы записи (части длинной записи и голосовые уточнения по времени) и главы версии книги строки аудиокниги.
// Только чтение через порт книги (lib/db/book): база с сервера, без прямых вызовов supabase-js.
import "server-only";
import { packQuestionText, type PackLang } from "@/content/packs";
import { EDITION_PROFILES, profileOf, type Edition } from "@/content/editions";
import type { BookLang } from "@/lib/types";
import { recordingFiles, audioStoragePath } from "@/lib/book/chapter";
import { storyLang } from "@/lib/book/texts";
import { bookRepoOrNull } from "@/lib/db/book";
import { kkSpeech } from "@/lib/voice/library-texts";
import { audiobookChapters } from "./intro";
import { appendExtraB } from "./extra";
import { loadExtraSource } from "./extra-source";
import { loadSource } from "@/lib/book/build";
import { planTrackB, type PlanFile, type PlanStory, type TrackBPlan } from "./plan";
import type { AudiobookRow } from "./types";

const filesOf = (rec: Parameters<typeof recordingFiles>[0]): PlanFile[] =>
  recordingFiles(rec).flatMap((f) => (f.path ? [{ path: /^https?:\/\//i.test(f.path) ? f.path : audioStoragePath(f.path), durationSec: f.durationSec }] : []));

/** Текст вопроса банка на языке рассказа — как его говорит интервью (у kk — с бережной припиской, как в библиотеке). */
export function bankTextFor(packs: readonly string[] | null | undefined) {
  return (id: string, lang: string): string | null => {
    const t = packQuestionText(packs ?? null, id, lang as PackLang)?.trim();
    if (!t) return null;
    return lang === "kk" ? kkSpeech(id, t) : t;
  };
}

/** План дорожки B семьи по строке аудиокниги (главы — версия книги строки, язык — строки). Нет базы — пустой план. */
export async function loadTrackBPlan(row: Pick<AudiobookRow, "family_id" | "lang" | "edition">): Promise<TrackBPlan> {
  const repo = bookRepoOrNull();
  if (!repo) return { lang: row.lang, chapters: [], answers: 0 };
  const fam = await repo.assembleFamily(row.family_id);
  const stories = await repo.readyBookStories(row.family_id);
  const texts = await repo.storyTexts(stories.map((s) => s.id));
  const plan: PlanStory[] = [];
  for (const s of stories) {
    const children = await repo.voiceChildren(s.id);
    plan.push({
      id: s.id,
      block: s.block ?? null,
      sort_order: s.sort_order ?? null,
      created_at: s.created_at,
      question_id: s.question_id ?? null,
      question_text: s.question_text ?? null,
      lang: storyLang(s, texts),
      files: filesOf(s),
      followups: children.map(filesOf),
    });
  }
  const edition = row.edition && row.edition in EDITION_PROFILES ? (row.edition as Edition) : null;
  const base = planTrackB(audiobookChapters(edition), plan, { bankText: bankTextFor(fam?.culture_packs), lang: row.lang });
  // Х1 (#1574): новые главы Полной — после глав разделов, только если в дорожке есть ответы
  if (!base.answers || !profileOf(edition)?.newChapters.length) return base;
  return appendExtraB(base, edition, await loadExtraSource(await loadSource(row.family_id), row.lang as BookLang, edition), row.lang);
}
