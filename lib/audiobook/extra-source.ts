// Х1 (#1574): данные новых глав Полной для аудиокниги — те же, что печатает книга:
//   • «Внуки спрашивают» — kinPages (вопрос не убран, ответ — запись рассказчика с расшифровкой) + файлы записи ответа;
//   • «Голоса семьи» — familyVoicesChapter (готовые голоса, лимит версии) + файл голоса.
// Только чтение через порты книги, вопросов родных и голосов. Сбой одной главы — главы нет (аудиокнига как раньше).
import "server-only";
import { profileOf, type Edition } from "@/content/editions";
import { audioStoragePath, recordingFiles } from "@/lib/book/chapter";
import { KIN_TITLE, kinAsker, kinPages } from "@/lib/book/level/kin";
import { makeT } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";
import type { BookLang } from "@/lib/types";
import { kinReadable } from "./extra";
import type { ExtraFile, ExtraSource, KinAudio, VoiceAudio } from "./extra";

const short = (id: string) => id.slice(0, 8);

type Fam = import("@/lib/voices/flag").FamilyCtx;

interface Src {
  family: Fam;
  storyteller: { id: string } | null;
  stories: readonly import("@/lib/types").Story[];
}

function filesOf(rec: Parameters<typeof recordingFiles>[0]): ExtraFile[] {
  return recordingFiles(rec).flatMap((f) => (f.path && !/^https?:\/\//i.test(f.path) ? [{ path: audioStoragePath(f.path), durationSec: f.durationSec }] : []));
}

async function kinFor(src: Src, lang: BookLang): Promise<KinAudio[]> {
  if (!src.storyteller) return [];
  try {
    const { kinOn, kinQuestions } = await import("@/lib/db/kin");
    if (!(await kinOn(src.family))) return [];
    const qs = await kinQuestions(src.family.id);
    const pages = kinPages(qs, src.stories, src.storyteller.id, (id) => id);
    return pages.flatMap((p) => {
      const q = qs.find((x) => x.id === p.id);
      const story = q?.answerStoryId ? src.stories.find((s) => s.id === q.answerStoryId) : null;
      if (!story || !kinReadable(p.question, lang)) return []; // #1592: вопрос на другом языке — вместе с ответом, пары не рвём
      return [{ id: p.id, question: p.question, asker: kinAsker(p.by, p.age, lang), storyId: story.id, files: filesOf(story) }];
    });
  } catch (e) {
    console.warn(`[audiobook] ${short(src.family.id)}: вопросы родных не собрались — ${e instanceof Error ? e.message.slice(0, 80) : e}`);
    return [];
  }
}

async function voicesFor(family: Fam, lang: BookLang): Promise<VoiceAudio[]> {
  try {
    const { voiceLimit } = await import("@/lib/voices/flag");
    const max = await voiceLimit(family);
    if (!max) return [];
    const { listVoices } = await import("@/lib/voices/server");
    const { audiobookConsent, familyVoicesChapter, voicePaths } = await import("@/lib/voices/core");
    const t = makeT(lang as Locale);
    // согласие fv-1 — только книга: такой голос в аудиокнигу не идёт (родной может записать голос заново)
    const list = (await listVoices(family.id)).filter((v) => audiobookConsent(v.row.consent_version));
    const voices = familyVoicesChapter(list, { relationLabel: (r) => t(`fv.rel.${r}`), voiceUrl: (id) => id, max });
    return voices.flatMap((v) => {
      const row = list.find((x) => x.row.id === v.id)?.row;
      if (!row) return [];
      return [{ id: v.id, signature: v.signature, file: { path: voicePaths(family.id, row.id, row.mime).audio, durationSec: row.duration_sec ?? null } }];
    });
  } catch (e) {
    console.warn(`[audiobook] ${short(family.id)}: голоса семьи не собрались — ${e instanceof Error ? e.message.slice(0, 80) : e}`);
    return [];
  }
}

/** Данные новых глав версии (у версии без новых глав — null, без чтений). */
export async function loadExtraSource(src: Src | null, lang: BookLang, edition: Edition | null): Promise<ExtraSource | null> {
  const wanted = profileOf(edition)?.newChapters ?? [];
  if (!src || !wanted.length) return null;
  const [kin, voices] = await Promise.all([
    wanted.includes("grandkids_ask") ? kinFor(src, lang) : Promise.resolve([]),
    wanted.includes("family_voices") ? voicesFor(src.family, lang) : Promise.resolve([]),
  ]);
  const t = makeT(lang as Locale);
  return { kin, voices, titles: { grandkids_ask: KIN_TITLE[lang] ?? KIN_TITLE.ru, family_voices: t("fv.chapter.title") } };
}
