// #554: экран «Спасибо вам огромное! Все вопросы позади…» — полоса разделов с ✓ у пройденных. Вопроса на экране уже нет,
// поэтому берём progress последнего ответа движка (doneBlocks), а если его нет — то, что знали на последнем вопросе.
import type { LifeBlock } from "@/lib/types";
import type { InterviewProgressView } from "../../_ui/progress-line";

/** Прогресс для экрана завершения: только пройденные разделы (текущего раздела и строки «Вопрос N из M» там нет). */
export function finishedProgress(
  end: InterviewProgressView | null | undefined,
  last: InterviewProgressView | null | undefined,
): InterviewProgressView | null {
  if (end?.doneBlocks?.length) return { doneBlocks: [...end.doneBlocks] };
  // ответа с прогрессом нет — то, что знали на последнем вопросе; его раздел тоже пройден: после него вопросов не осталось
  const done = last?.doneBlocks ?? [];
  const lastBlock = last?.block?.id;
  const all = lastBlock && !done.includes(lastBlock) ? [...done, lastBlock] : done;
  return all.length ? { doneBlocks: [...all] } : null;
}

/** Запасной путь без движка (идём по банку сами): разделы, где закрыты все вопросы. */
export function localDoneBlocks(questions: readonly { id: string; block: LifeBlock }[], done: ReadonlySet<string>): LifeBlock[] {
  const blocks = [...new Set(questions.map((q) => q.block))];
  return blocks.filter((b) => questions.filter((q) => q.block === b).every((q) => done.has(q.id)));
}
