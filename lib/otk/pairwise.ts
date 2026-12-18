// ОТК, главный вопрос (docs/v2/QUALITY_OTK.md §3; подфлаг judge_pairwise): «глава против рассказов по отдельности».
//
// Судья (шаг judge, prompts/judge-pairwise.md) видит раздел в двух вариантах — собранную главу и те же рассказы
// карточками — и отвечает «A / B / равно» с причиной по осям. Зовём его ДВАЖДЫ, в порядках A/B и B/A: модель склонна
// выбирать по месту, а не по тексту. Порядки согласны — это ответ; не согласны — «равно».
//
// Те же страховки, что у оценщика связности (#498, #527):
//   • судья ≠ модель сборки — вызывающий передаёт модель сборки в avoidModels;
//   • «неверный формат» — один повтор мимо кэша, потом следующая модель маршрута judge без ответивших не по формату;
//     не ответил никто — JudgeUnratedError: глава «не оценена», а не отклонена (сервер повторит по таймеру).
// Без базы и server-only: сервер (lib/book/assemble/job.ts) и eval (eval/otk/run.ts) вызывают одно и то же.
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, type AiInput, type AiOutput } from "@/lib/ai/types";
import { JudgeUnratedError } from "@/lib/book/assemble/chapter";
import { orderStories, sourceTitle, type ChapterSource } from "@/lib/book/assemble/source";
import { PAIRWISE_AXES, type PairwiseResult, type PairwiseVerdict } from "./result";

type Ai = Pick<AiRouter, "run"> & Partial<Pick<AiRouter, "runWithMeta">>;
type RunOpts = Parameters<AiRouter["run"]>[2];
type Src = Pick<ChapterSource, "block" | "stories" | "birthYear"> & Partial<Pick<ChapterSource, "title">>;
type Side = "chapter" | "stories";
type Choice = "A" | "B" | "tie";

const BAD_FORMAT = /неверный формат/;

/** Рассказы раздела по отдельности — так семья видит раздел без главы: заголовок и текст каждого, в порядке главы. */
export function storiesText(src: Src): string {
  return orderStories(src.stories, src.birthYear)
    .map((s) => `## ${s.title}\n\n${s.text}`)
    .join("\n\n");
}

/** Вход судьи для одного порядка: `first` — какой вариант стоит под буквой A. */
export function pairwiseInput(src: Src, texts: { chapter: string; stories: string }, first: Side): AiInput<"judge"> {
  const a = first === "chapter" ? texts.chapter : texts.stories;
  const b = first === "chapter" ? texts.stories : texts.chapter;
  return {
    storytellerName: "",
    manner: "",
    chapters: [],
    pairwise: {
      id: src.block,
      title: sourceTitle(src),
      a,
      b,
      stories: orderStories(src.stories, src.birthYear)
        .slice(0, 20)
        .map((s) => ({
          id: s.id,
          question: s.question,
          answer: s.answers[0] ?? "",
          followups: s.followups.slice(0, 8).map((f) => ({ question: f.question, answer: f.answer })),
        })),
    },
  };
}

/** Ответ судьи «A / B / tie» → «глава / рассказы / равно» с учётом того, кто стоял под A. */
export const toSide = (choice: Choice, first: Side): PairwiseVerdict => (choice === "tie" ? "tie" : (choice === "A") === (first === "chapter") ? "chapter" : "stories");

/**
 * #609 (решение Данила 03.12): попарный судья — отдельный шаг ИИ со своим маршрутом: gpt-5.4 первым, gpt-5.4-mini
 * запасным (`DEFAULT_ROUTES.judge_pairwise`, миграция 20261203070000). Рубрика «Связность» и оценщик книги остаются на
 * шаге `judge` (gpt-5.4-mini): их пороги (COHERENCE_MIN, bookReadableMin) откалиброваны на нём и от смены судьи не плывут.
 */
export const PAIRWISE_STEP = "judge_pairwise" as const;

type OrderResult = PairwiseResult["orders"][number];

/** Причина судьи говорит «A» и «B» — в двух порядках это разные варианты. Подставляем, что под буквой стояло. */
export function nameSides(reason: string, first: Side): string {
  const a = first === "chapter" ? "глава" : "рассказы";
  const b = first === "chapter" ? "рассказы" : "глава";
  // латинские A / B — всегда буквы вариантов; кириллические «А» / «Б» / «В» — только в кавычках (иначе это предлог и союз)
  return reason
    .replace(/[«"]([АБВ])[»"]/gu, (_m, l: string) => `«${l === "А" ? a : b}»`)
    .replace(/(?<![\p{L}\p{N}])[«"]?([AB])[»"]?(?![\p{L}\p{N}])/gu, (_m, l: string) => `«${l === "A" ? a : b}»`);
}

/** Два порядка → итог: согласны — их ответ, не согласны — «равно» (и так же по каждой оси). */
export function combineOrders(orders: readonly OrderResult[], judge = ""): PairwiseResult {
  const [x, y] = orders;
  if (!x) throw new Error("ОТК: нет ни одного ответа попарного судьи");
  const agree = (p: PairwiseVerdict, q: PairwiseVerdict | undefined): PairwiseVerdict => (q === undefined || p === q ? p : "tie");
  const agreed = !y || x.winner === y.winner;
  const axes = Object.fromEntries(PAIRWISE_AXES.map((k) => [k, agree(x.axes[k], y?.axes[k])])) as PairwiseResult["axes"];
  const reason = agreed ? x.reason || y?.reason || "" : `порядки не согласились — «равно». A/B: ${x.reason} · B/A: ${y?.reason ?? ""}`;
  return { verdict: agree(x.winner, y?.winner), agreed, orders: [...orders], axes, reason: reason.slice(0, 600), judge };
}

/** Один порядок с повтором формата (#527). Возвращает ответ и модель, которая его дала. */
async function judgeOrder(ai: Ai, input: AiInput<"judge">, first: Side, opts: RunOpts | undefined, bad: string[], log: ConstructorParameters<typeof AiUnavailableError>[1]): Promise<{ order: OrderResult; model: string } | null> {
  for (const round of [1, 2, 3]) {
    if (round === 3 && !bad.length) break; // кто ответил не по формату — неизвестно: исключать некого
    const o: RunOpts = { ...opts, ...(round > 1 ? { noCache: true } : {}), ...(round === 3 ? { avoidModels: [...(opts?.avoidModels ?? []), ...bad] } : {}) };
    try {
      const res: { output: AiOutput<"judge">; provider: string; model: string } = ai.runWithMeta ? await ai.runWithMeta(PAIRWISE_STEP, input, o) : { output: await ai.run(PAIRWISE_STEP, input, o), provider: "—", model: "" };
      const p = res.output.pairwise;
      if (p) {
        const axes = Object.fromEntries(PAIRWISE_AXES.map((k) => [k, toSide(p.axes[k], first)])) as OrderResult["axes"];
        return { order: { first, winner: toSide(p.winner, first), axes, reason: nameSides(p.reason, first).slice(0, 400) }, model: res.model };
      }
      log.push({ provider: res.provider, model: res.model || "—", reason: "неверный формат: нет ответа попарного сравнения" });
      if (res.model && res.model !== "cache" && !bad.includes(res.model)) bad.push(res.model);
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      const format = e.attempts.filter((a) => BAD_FORMAT.test(a.reason));
      // третий заход «без ответивших не по формату», а других моделей в маршруте нет — это всё ещё «не оценено»
      if (!format.length && round === 3 && log.length) break;
      if (!format.length) throw e; // лимит, таймаут, бюджет — не формат: уходит вызывающему как раньше
      log.push(...e.attempts);
      for (const a of format) if (!bad.includes(a.model)) bad.push(a.model);
    }
  }
  return null;
}

/** О чём сравнение: раздел и что рассказчик сказал на самом деле (судья сверяет оба текста с этим). */
export interface PairBase {
  id: string;
  title: string;
  stories: { id: string; question: string; answer: string; followups?: { question: string; answer: string }[] }[];
}

/**
 * Два текста одного раздела в двух порядках. Роль `chapter` — то, что проверяем (глава; в --mode ab — вариант B), роль
 * `stories` — то, с чем сравниваем (рассказы по отдельности; в ab — вариант A). Оба порядка обязательны: один не
 * получен — JudgeUnratedError («не оценено, повторить»), а не половина ответа.
 */
export async function judgeSides(ai: Ai, base: PairBase, texts: { chapter: string; stories: string }, opts?: RunOpts): Promise<PairwiseResult> {
  const bad: string[] = [];
  const log: ConstructorParameters<typeof AiUnavailableError>[1] = [];
  const orders: OrderResult[] = [];
  const models = new Set<string>();
  for (const first of ["chapter", "stories"] as const) {
    const input: AiInput<"judge"> = { storytellerName: "", manner: "", chapters: [], pairwise: { id: base.id, title: base.title, a: first === "chapter" ? texts.chapter : texts.stories, b: first === "chapter" ? texts.stories : texts.chapter, stories: base.stories.map((s) => ({ ...s, followups: s.followups ?? [] })) } };
    const res = await judgeOrder(ai, input, first, opts, bad, log);
    if (!res) throw new JudgeUnratedError(log);
    orders.push(res.order);
    if (res.model) models.add(res.model);
  }
  return combineOrders(orders, [...models].join(", "));
}

/** Попарное сравнение раздела: `chapter` — глава так, как её читает читатель (readerText), против рассказов карточками. */
export async function judgePairwise(ai: Ai, src: Src, chapter: string, opts?: RunOpts): Promise<PairwiseResult> {
  const p = pairwiseInput(src, { chapter, stories: "-" }, "chapter").pairwise!;
  return judgeSides(ai, { id: p.id, title: p.title, stories: p.stories }, { chapter, stories: storiesText(src) }, opts);
}

/**
 * Правило продукта (спецификация chapter.pairwise): судья предпочёл главу или «равно» — глава показывается (проверки
 * кодом к этому моменту уже чистые); предпочёл рассказы — раздел рассказами и пометка человеку в /admin/chapters.
 */
export const pairwiseShowsChapter = (r: Pick<PairwiseResult, "verdict">): boolean => r.verdict !== "stories";

const SIDE_RU: Record<PairwiseVerdict, string> = { chapter: "глава", stories: "рассказы", tie: "равно" };

/** Строка для /admin/chapters и отчёта: «предпочёл рассказы · связность: рассказы · порядок: равно · …». */
export function pairwiseLine(r: Pick<PairwiseResult, "verdict" | "axes" | "agreed" | "reason">): string {
  const axes = (["coherence", "order", "voice", "repeats"] as const).map((k) => `${{ coherence: "связность", order: "порядок", voice: "голос", repeats: "повторы" }[k]}: ${SIDE_RU[r.axes[k]]}`);
  const head = r.verdict === "tie" ? (r.agreed ? "равно" : "равно (порядки A/B и B/A не согласились)") : `лучше — ${SIDE_RU[r.verdict]}`;
  return `${head} · ${axes.join(" · ")}${r.reason ? ` — ${r.reason}` : ""}`;
}
