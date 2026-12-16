// Л2b-1 (#1307, решения Данила 16.12): «сборка двумя путями» — для eval и песочницы, НИКОГДА для живых семей.
// Одна и та же глава двумя путями: (1) на языке рассказа — из слов рассказчика (origin.ts), (2) через русский — сборка из
// русской версии историй и один перевод ru → язык рассказа. Рядом — метрики «Голос» (доля предложений почти дословно из
// слов рассказчика, voiceMetric) и факты (годы оригинала; проверки главы кодом). По ним Данил и носители решают, поднимать
// ли язык по лестнице (native-stage.ts): eval → review → pilot → on.
// Вход — только вымышленные персонажи eval (`persona`) и демо-семьи песочницы (`family` с is_demo). Живая семья — ошибка
// до любого вызова ИИ (тест two-path.test.ts): её рассказы не уходят во второй, экспериментальный путь.
import type { AiRouter } from "@/lib/ai/router";
import type { BookLang } from "@/lib/types";
import { assembleOnce, readerText } from "./chapter";
import type { ChapterScores, Composed } from "./checks";
import { voiceMetric, type VoiceMetric } from "./metrics";
import { type LangStage, stageAtLeast } from "./native-stage";
import { originalText } from "./origin";
import type { ChapterSource } from "./source";
import { translateChapter, type TranslationFlag } from "./translate";

type Ai = Pick<AiRouter, "run">;
type RunOpts = Parameters<AiRouter["run"]>[2];

/** Кто даёт рассказы: вымышленный персонаж eval или семья песочницы (только is_demo). */
export type TwoPathSubject = { kind: "persona"; id: string } | { kind: "family"; id: string; is_demo: boolean };

export class TwoPathForbiddenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TwoPathForbiddenError";
  }
}

/** Можно ли гнать этот вход двумя путями. Живая семья (is_demo = false) — никогда. */
export function twoPathAllowed(subject: TwoPathSubject): boolean {
  if (subject.kind === "persona") return true;
  return subject.kind === "family" && subject.is_demo === true;
}

export function assertTwoPathAllowed(subject: TwoPathSubject): void {
  if (!twoPathAllowed(subject)) throw new TwoPathForbiddenError("Сборка двумя путями — только для вымышленных персонажей eval и демо-семей песочницы");
}

export interface PathResult {
  /** Глава на языке рассказа: абзацы через пустую строку, подзаголовки «## » */
  text: string;
  /** «Голос»: доля предложений почти дословно из слов рассказчика */
  voice: VoiceMetric;
  /** Годы из слов рассказчика, которых нет в главе */
  lostYears: string[];
  /** Проверки главы кодом (факты, имена, длина) — у пути через русский это проверки русской главы */
  scores: ChapterScores;
  ok: boolean;
}

export interface TwoPathResult {
  lang: BookLang;
  native: PathResult;
  viaRu: PathResult & { translation: { ok: boolean; flags: TranslationFlag[] } };
  /** Какой путь ближе к словам рассказчика (больше «Голос», при равенстве — меньше потерянных годов); tie — одинаково */
  closer: "native" | "viaRu" | "tie";
}

const years = (s: string) => new Set([...s.matchAll(/(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g)].map((m) => m[1]!));
const lost = (said: string[], text: string) => {
  const have = years(text);
  return [...years(said.join("\n"))].filter((y) => !have.has(y));
};

/**
 * Глава двумя путями. src — источник главы, как его собирает сервер «через русский» (тексты историй — text_ru после
 * редактора, answers — слова рассказчика). lang — язык рассказа (не ru), stage — его ступень: на off двух путей нет.
 */
export async function assembleTwoPaths(
  ai: Ai,
  i: { subject: TwoPathSubject; src: ChapterSource; lang: BookLang; stage: LangStage },
  opts?: RunOpts,
): Promise<TwoPathResult> {
  assertTwoPathAllowed(i.subject);
  if (i.lang === "ru") throw new Error("Сборка двумя путями — для языка рассказа, не для русского");
  if (!stageAtLeast(i.stage, "eval")) throw new Error(`Язык «${i.lang}» на ступени off — двух путей нет`);
  const said = i.src.stories.flatMap((s) => s.answers);

  // 1) на языке рассказа: тексты историй — слова рассказчика на этом языке
  const nativeSrc = {
    ...i.src,
    lang: i.lang,
    // Л2b-2: глава на языке рассказа проверяется правилами своего языка (lib/book/assemble/lang-rules.ts)
    langRules: true,
    stories: i.src.stories.map((s) => {
      const own = originalText({ answers: s.answers, textRu: s.text }, i.lang);
      const kept = own.lang === i.lang && own.text !== s.text;
      return { ...s, text: own.text, ...(kept ? { title: "", quote: "" } : {}) };
    }),
  };
  const native = await assembleOnce(ai, nativeSrc, null, opts);
  const nativeText = readerText(native.composed);

  // 2) через русский: русская глава → один перевод на язык рассказа
  const ru = await assembleOnce(ai, { ...i.src }, null, opts);
  const tr = await translateChapter(
    ai,
    { lang: i.lang, block: i.src.block, chapter: ru.composed as Pick<Composed, "paragraphs" | "captions" | "epigraph" | "subtitle">, names: [], required: [] },
    opts,
  );
  const viaText = tr.text;

  const nativeRes: PathResult = { text: nativeText, voice: voiceMetric(nativeText, said), lostYears: lost(said, nativeText), scores: native.checks.scores, ok: native.checks.ok };
  const viaRes: PathResult = { text: viaText, voice: voiceMetric(viaText, said), lostYears: lost(said, viaText), scores: ru.checks.scores, ok: ru.checks.ok && tr.ok };
  const dv = nativeRes.voice.share - viaRes.voice.share;
  const dy = viaRes.lostYears.length - nativeRes.lostYears.length;
  const closer = Math.abs(dv) > 1e-9 ? (dv > 0 ? "native" : "viaRu") : dy !== 0 ? (dy > 0 ? "native" : "viaRu") : "tie";
  return { lang: i.lang, native: nativeRes, viaRu: { ...viaRes, translation: { ok: tr.ok, flags: tr.flags } }, closer };
}
