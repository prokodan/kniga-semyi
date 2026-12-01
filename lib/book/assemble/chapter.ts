// #447 (docs/v2/BOOK_ASSEMBLER.md §3.4–3.5): один заход сборки главы и оценка «Связности». Без базы: сервер
// (lib/book/assemble/job.ts) и eval (eval/assembler.ts) вызывают одно и то же.
//   assembleOnce — шаг ИИ assemble (ai_cache по хэшу входа — в роутере) → compose → проверки кодом;
//   assembleWithRetry — то же + ОДИН повтор с замечанием проверок (eval; сервер делает повтор отдельным заходом);
//   judgeChapter — отдельная модель-оценщик (шаг judge, eval/judge.coherence.md): видит главу и пары «вопрос → ответ».
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { COHERENCE_MIN, checkChapter, compose, readerText, type ChapterChecks, type Composed } from "./checks";
import { assembleInput, chapterTitle, orderStories, type ChapterSource } from "./source";

type Ai = Pick<AiRouter, "run">;
type RunOpts = Parameters<AiRouter["run"]>[2];

export interface Assembled {
  composed: Composed;
  checks: ChapterChecks;
  /** Сколько заходов модели сделано (1 или 2) */
  attempts: number;
}

export async function assembleOnce(ai: Ai, src: ChapterSource, retryNote?: string | null, opts?: RunOpts): Promise<Omit<Assembled, "attempts">> {
  const out = await ai.run("assemble", assembleInput(src, retryNote ?? undefined), opts);
  const composed = compose(src, out);
  return { composed, checks: checkChapter(src, composed) };
}

export async function assembleWithRetry(ai: Ai, src: ChapterSource, opts?: RunOpts): Promise<Assembled> {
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
export function coherenceInput(src: Pick<ChapterSource, "block" | "stories">, text: string) {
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
          stories: orderStories(src.stories)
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

export async function judgeChapter(ai: Ai, src: Pick<ChapterSource, "block" | "stories">, text: string, opts?: RunOpts): Promise<Coherence> {
  const res = await ai.run("judge", coherenceInput(src, text), opts);
  const c = res.coherence?.find((x) => x.id === src.block) ?? res.coherence?.[0];
  if (!c) throw new AiUnavailableError("judge", [{ provider: "—", model: "—", reason: `нет оценки связности для «${chapterTitle(src.block)}»` }]);
  return { seams: c.seams, flow: c.flow, order: c.order, consistency: c.consistency, repeats: c.repeats, comment: c.comment, avg: (c.seams + c.flow + c.order + c.consistency + c.repeats) / 5 };
}

export const coherencePasses = (c: Pick<Coherence, "avg">) => c.avg >= COHERENCE_MIN;

export { readerText };
