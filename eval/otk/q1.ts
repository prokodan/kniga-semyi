// Чат Q1 (#1083 #1084 #1085, флаг assembler_q1): блок отчёта ОТК — повторы соседнего абзаца, «лесенка» коротких абзацев и
// рассказы о родственнике в разделе о самом рассказчике. Числа — по собранному тексту глав; у прогона без поля q1 (main до
// Q1) повторы и серии считаются по тексту главы (texts.chapter), рассказы о родственнике — не мерили.
import type { OtkChapter, OtkPersonaResult } from "@/lib/otk/result";
import { adjacentRepeats, shortRuns } from "@/lib/book/assemble/q1";

/** Абзацы текста главы так, как его хранит отчёт (readerText): «## …» — подзаголовки, лесенка — строки через \n. */
function paragraphsOf(text: string): { text: string; ladder: boolean }[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p && !/^#{1,6}\s/.test(p))
    .map((p) => ({ text: p, ladder: p.includes("\n") }));
}

/** Метрики главы: из поля q1, иначе — по тексту собранной главы (kinInSelf тогда null — не мерили). */
export function q1Of(c: Pick<OtkChapter, "q1" | "texts">): { repeats: string[]; shortRuns: number; kinInSelf: string[] | null } | null {
  if (c.q1) return c.q1;
  if (!c.texts?.chapter) return null;
  const ps = paragraphsOf(c.texts.chapter);
  return { repeats: adjacentRepeats(ps).map((r) => r.sentence.slice(0, 160)), shortRuns: shortRuns(ps), kinInSelf: null };
}

export interface Q1Summary {
  chapters: number;
  repeats: number;
  shortRuns: number;
  /** null — не мерили (прогон до Q1) */
  kinInSelf: number | null;
  examples: string[];
}

export function q1Summary(results: readonly OtkPersonaResult[]): Q1Summary | null {
  const all = results.flatMap((r) => r.chapters.map((c) => ({ persona: r.persona, c, m: q1Of(c) }))).filter((x) => x.m);
  if (!all.length) return null;
  const measured = all.filter((x) => x.m!.kinInSelf !== null);
  return {
    chapters: all.length,
    repeats: all.reduce((n, x) => n + x.m!.repeats.length, 0),
    shortRuns: all.reduce((n, x) => n + x.m!.shortRuns, 0),
    kinInSelf: measured.length ? measured.reduce((n, x) => n + x.m!.kinInSelf!.length, 0) : null,
    examples: [
      ...all.flatMap((x) => x.m!.kinInSelf ?? []).map((k) => `рассказ о родственнике в разделе рассказчика: ${k}`),
      ...all.filter((x) => x.m!.shortRuns).map((x) => `«лесенка» коротких абзацев: ${x.persona} · ${x.c.title}`),
      ...all.flatMap((x) => x.m!.repeats.map(() => `повтор соседнего абзаца: ${x.persona} · ${x.c.title}`)),
    ].slice(0, 8),
  };
}

/** Блок комментария PR; null — собранных глав нет. Тексты фраз в комментарий не идут — только где (личность и глава). */
export function q1Markdown(results: readonly OtkPersonaResult[]): string | null {
  const s = q1Summary(results);
  if (!s) return null;
  const ok = !s.repeats && !s.shortRuns && !s.kinInSelf;
  return [
    `### Сборщик Q1: повторы, «лесенка», раздел по субъекту — ${ok ? "🟢" : "🟡"}`,
    "",
    `Собранных глав: ${s.chapters} · повторов соседнего абзаца (фраз): **${s.repeats}** · серий из ≥ 3 коротких абзацев: **${s.shortRuns}** · рассказов о родственнике в разделе о рассказчике: **${s.kinInSelf ?? "не мерили"}**`,
    ...(s.examples.length ? ["", ...s.examples.map((e) => `- ${e}`)] : []),
    "",
  ].join("\n");
}
