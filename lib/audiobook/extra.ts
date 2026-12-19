// Х1 (#1574, решение Данила 19.12): новые главы Полной в аудиокниге — в обеих дорожках, как в книге версии:
//   • «Внуки спрашивают» — диктор читает вопрос родного (кто спросил), затем звучит живой ответ рассказчика (его запись);
//   • «Голоса семьи» — диктор читает подпись (кто и кем приходится), затем звучит живая запись родного.
// Главы идут после глав разделов, номер — следующий. Нет вопросов с ответом / нет готовых голосов — главы нет (как в книге).
// Чистый модуль: данные собирает extra-source.ts (сервер), здесь — только раскладка в планы дорожек A и B.
import { profileOf, type Edition, type NewChapter } from "@/content/editions";
import { chapterLabel, chapterNumberText } from "./intro";
import type { PlanChapter, TrackBPlan } from "./plan";
import type { TrackAChapter, TrackAPlan } from "./text";

export interface ExtraFile {
  path: string;
  durationSec: number | null;
}

export interface KinAudio {
  /** id вопроса родных */
  id: string;
  question: string;
  /** «Аня, 9 лет» (kinAsker) */
  asker: string;
  /** id рассказа-ответа (uuid) — ключ кэша почищенной записи */
  storyId: string;
  files: ExtraFile[];
}

export interface VoiceAudio {
  /** id голоса (uuid) */
  id: string;
  /** «Аня, внучка» (voiceSignature) */
  signature: string;
  file: ExtraFile;
}

export interface ExtraSource {
  kin: KinAudio[];
  voices: VoiceAudio[];
  /** Названия глав на языке дорожки (как в книге) */
  titles: Record<NewChapter, string>;
}

/** Фраза диктора перед ответом: кто спрашивает и сам вопрос — словами родного, без правок. */
const ASKS: Readonly<Record<string, (asker: string, q: string) => string>> = {
  ru: (a, q) => `Спрашивает ${a}. ${q}`,
  uk: (a, q) => `Питає ${a}. ${q}`,
  kk: (a, q) => `${a} сұрайды. ${q}`,
  ko: (a, q) => `${a}의 질문입니다. ${q}`,
  en: (a, q) => `${a} asks. ${q}`,
  tr: (a, q) => `${a} soruyor. ${q}`,
};

const sentence = (t: string) => (/[.!?…»"]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);

export function kinSay(lang: string, asker: string, question: string): string {
  return (ASKS[lang] ?? ASKS.en!)(asker, sentence(question));
}

/** Новые главы версии, у которых есть что звучать, по порядку версии. */
export function extraChapters(edition: Edition | null | undefined, src: ExtraSource | null): NewChapter[] {
  if (!src) return [];
  return (profileOf(edition)?.newChapters ?? []).filter((id) => (id === "grandkids_ask" ? src.kin.some((k) => k.files.length) : src.voices.length > 0));
}

const titled = (id: NewChapter, title: string, lang: string, n: number) => chapterLabel({ id, title: { [lang]: title } as never }, lang, n);

/** Дорожка A: главы диктора с живыми вставками (ch.live — перед фразой с индексом at). */
export function appendExtraA(plan: TrackAPlan, edition: Edition | null | undefined, src: ExtraSource | null, lang: string): TrackAPlan {
  const out: TrackAChapter[] = [...plan.chapters];
  let chars = plan.chars;
  for (const id of extraChapters(edition, src)) {
    const n = out.length + 1;
    const intro = [chapterNumberText(lang, n), sentence(src!.titles[id])].filter((t): t is string => Boolean(t));
    const paras = [...intro];
    const live: NonNullable<TrackAChapter["live"]> = [];
    if (id === "grandkids_ask") {
      for (const k of src!.kin) {
        if (!k.files.length) continue;
        paras.push(kinSay(lang, k.asker, k.question));
        k.files.forEach((f, part) => live.push({ key: k.storyId, part, path: f.path, durationSec: f.durationSec, at: paras.length }));
      }
    } else {
      for (const v of src!.voices) {
        paras.push(sentence(v.signature));
        live.push({ key: v.id, part: 0, path: v.file.path, durationSec: v.file.durationSec, at: paras.length });
      }
    }
    chars += paras.reduce((a, p) => a + p.length, 0);
    out.push({ n, id, blocks: [], label: titled(id, src!.titles[id], lang, n), paras, intro: intro.length, live });
  }
  return { ...plan, chapters: out, chars };
}

/** Дорожка B: вопрос / подпись читает диктор (item.say), дальше — живые записи; название главы — тоже диктор (sayIntro). */
export function appendExtraB(plan: TrackBPlan, edition: Edition | null | undefined, src: ExtraSource | null, lang: string): TrackBPlan {
  const out: PlanChapter[] = [...plan.chapters];
  let answers = plan.answers;
  for (const id of extraChapters(edition, src)) {
    const n = out.length + 1;
    const items: PlanChapter["items"] =
      id === "grandkids_ask"
        ? src!.kin
            .filter((k) => k.files.length)
            .map((k) => ({ storyId: k.storyId, lang, question: [], say: kinSay(lang, k.asker, k.question), answers: k.files.map((f, part) => ({ storyId: k.storyId, part, path: f.path, durationSec: f.durationSec })) }))
        : src!.voices.map((v) => ({ storyId: v.id, lang, question: [], say: sentence(v.signature), answers: [{ storyId: v.id, part: 0, path: v.file.path, durationSec: v.file.durationSec }] }));
    answers += items.reduce((a, i) => a + i.answers.length, 0);
    out.push({
      n,
      id,
      blocks: [],
      label: titled(id, src!.titles[id], lang, n),
      intro: [chapterNumberText(lang, n)].filter((t): t is string => Boolean(t)),
      sayIntro: sentence(src!.titles[id]),
      items,
    });
  }
  return { ...plan, chapters: out, answers };
}
