// #447 (docs/v2/BOOK_ASSEMBLER.md §3.4–3.5): один заход сборки главы и оценка «Связности». Без базы: сервер
// (lib/book/assemble/job.ts) и eval (eval/assembler.ts) вызывают одно и то же.
//   assembleOnce — шаг ИИ assemble (ai_cache по хэшу входа — в роутере) → compose → проверки кодом;
//   assembleWithRetry — то же + ОДИН повтор с замечанием проверок (eval; сервер делает повтор отдельным заходом);
//   judgeChapter — отдельная модель-оценщик (шаг judge, eval/judge.coherence.md): видит главу и пары «вопрос → ответ».
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { COHERENCE_MIN, checkChapter, compose, readerText, type ChapterChecks, type Composed } from "./checks";
import type { ChapterOrigin } from "./origin";
import { assembleInput, chapterTitle, orderStories, type ChapterSource } from "./source";

type Ai = Pick<AiRouter, "run">;
/** Оценщику полезно знать, какая модель ответила (runWithMeta): ответившую не по формату исключаем из следующего захода. */
type JudgeAi = Ai & Partial<Pick<AiRouter, "runWithMeta">>;
type RunOpts = Parameters<AiRouter["run"]>[2];

export interface Assembled {
  composed: Composed;
  checks: ChapterChecks;
  /** Сколько заходов модели сделано (1 или 2) */
  attempts: number;
}

/**
 * #495: глава из оригинала на языке рассказа. `lang: "kk"` — тексты историй в src казахские (lib/book/assemble/origin.ts):
 * модель получает дополнение prompts/assemble.kk.md и складывает главу по-казахски; проверки кодом — те же (они сверяют
 * главу с текстами и ответами src, на каком бы языке те ни были). Нет поля — русская глава, вход и ключ кэша прежние.
 */
export type OriginSource = ChapterSource & { lang?: ChapterOrigin };

export async function assembleOnce(ai: Ai, src: OriginSource, retryNote?: string | null, opts?: RunOpts): Promise<Omit<Assembled, "attempts">> {
  const input = assembleInput(src, retryNote ?? undefined);
  const out = await ai.run("assemble", src.lang === "kk" ? { ...input, lang: "kk" as const } : input, opts);
  const composed = compose(src, out);
  return { composed, checks: checkChapter(src, composed) };
}

export async function assembleWithRetry(ai: Ai, src: OriginSource, opts?: RunOpts): Promise<Assembled> {
  const first = await assembleOnce(ai, src, null, opts);
  if (first.checks.ok || !first.checks.retryNote) return { ...first, attempts: 1 };
  const second = await assembleOnce(ai, src, first.checks.retryNote, opts);
  // повтор хуже первой попытки не берём
  const fails = (a: { checks: ChapterChecks }) => a.checks.issues.filter((i) => i.severity === "fail").length;
  return { ...(second.checks.ok || fails(second) <= fails(first) ? second : first), attempts: 2 };
}

export interface Coherence {
  seams: number;
  flow: number;
  order: number;
  consistency: number;
  repeats: number;
  comment: string;
  avg: number;
}

/** Вход оценщика: глава так, как её читает читатель, и её истории с уточнениями «вопрос → ответ» (как судья в #463). */
export function coherenceInput(src: Pick<ChapterSource, "block" | "stories" | "birthYear">, text: string) {
  return {
    storytellerName: "",
    manner: "",
    chapters: [],
    coherence: {
      chapters: [
        {
          id: src.block,
          title: chapterTitle(src.block),
          text,
          stories: orderStories(src.stories, src.birthYear)
            .slice(0, 20)
            .map((s) => ({
              id: s.id,
              question: s.question,
              answer: s.answers[0] ?? "",
              followups: s.followups.slice(0, 8).map((f) => ({ question: f.question, answer: f.answer })),
            })),
        },
      ],
    },
  };
}

/**
 * #527: глава НЕ ОЦЕНЕНА — оценщик ответил не по формату (или без оценки связности), и повтор со следующей моделью
 * маршрута не помог. Это не отказ главе: текст оценён не был. Сервер оставляет главу «ждёт оценщика» и повторяет по
 * таймеру (lib/book/assemble/job.ts), eval пишет «не оценено» отдельно от отклонённых.
 */
export class JudgeUnratedError extends AiUnavailableError {
  constructor(attempts: ConstructorParameters<typeof AiUnavailableError>[1]) {
    super("judge", attempts);
    this.name = "JudgeUnratedError";
  }
}

const BAD_FORMAT = /неверный формат/;

/**
 * Оценка «Связности» главы. #527: «неверный формат» главу не отклоняет —
 *   1) оценка; 2) ОДИН повтор (мимо кэша: в нём мог остаться ответ без оценки); 3) следующая модель маршрута judge —
 *   без моделей, ответивших не по формату, и без модели сборки (avoidModels вызывающего);
 *   не ответил никто — JudgeUnratedError («не оценено, повторить»).
 * Лимит, таймаут, бюджет, «не хватило времени шага» — не формат: AiUnavailableError уходит вызывающему как раньше.
 */
export async function judgeChapter(ai: JudgeAi, src: Pick<ChapterSource, "block" | "stories" | "birthYear">, text: string, opts?: RunOpts): Promise<Coherence> {
  const input = coherenceInput(src, text);
  const bad: string[] = [];
  const log: ConstructorParameters<typeof AiUnavailableError>[1] = [];
  for (const round of [1, 2, 3]) {
    if (round === 3 && !bad.length) break; // кто ответил не по формату — неизвестно: исключать некого
    const o: RunOpts = { ...opts, ...(round > 1 ? { noCache: true } : {}), ...(round === 3 ? { avoidModels: [...(opts?.avoidModels ?? []), ...bad] } : {}) };
    try {
      const res = ai.runWithMeta ? await ai.runWithMeta("judge", input, o) : { output: await ai.run("judge", input, o), provider: "—", model: "" };
      const c = res.output.coherence?.find((x) => x.id === src.block) ?? res.output.coherence?.[0];
      if (c) return { seams: c.seams, flow: c.flow, order: c.order, consistency: c.consistency, repeats: c.repeats, comment: c.comment, avg: (c.seams + c.flow + c.order + c.consistency + c.repeats) / 5 };
      log.push({ provider: res.provider, model: res.model || "—", reason: `неверный формат: нет оценки связности для «${chapterTitle(src.block)}»` });
      if (res.model && res.model !== "cache" && !bad.includes(res.model)) bad.push(res.model);
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      const format = e.attempts.filter((a) => BAD_FORMAT.test(a.reason));
      if (!format.length) throw e;
      log.push(...e.attempts);
      for (const a of format) if (!bad.includes(a.model)) bad.push(a.model);
    }
  }
  throw new JudgeUnratedError(log);
}

export const coherencePasses = (c: Pick<Coherence, "avg">) => c.avg >= COHERENCE_MIN;

export { readerText };
