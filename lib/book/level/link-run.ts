// Волна 3a (§3.7): один заход модели на связку между главами и ОДИН повтор с замечанием проверок. Без базы: вызывают
// сервер (lib/book/assemble/job.ts) и eval. Ответ модели проверяет код (checkLink); не прошла и вторая попытка — связки
// нет (link: null), глава выходит без неё.
import type { AiRouter } from "@/lib/ai/router";
import { checkLink, linkInput, linkText, type LinkContext, type LinkSource } from "./link";

type Ai = Pick<AiRouter, "run">;
type RunOpts = Parameters<AiRouter["run"]>[2];

export interface MadeLink {
  link: string | null;
  /** Почему связки нет (проверки последней попытки) */
  reasons: string[];
  attempts: number;
}

export async function makeLink(ai: Ai, src: LinkSource, ctx: LinkContext, opts?: RunOpts): Promise<MadeLink> {
  const first = checkLink(linkText((await ai.run("assemble", linkInput(src), opts)).parts), ctx);
  if (first.ok) return { link: first.link, reasons: [], attempts: 1 };
  const second = checkLink(linkText((await ai.run("assemble", linkInput(src, first.retryNote), opts)).parts), ctx);
  if (second.ok) return { link: second.link, reasons: [], attempts: 2 };
  return { link: null, reasons: second.reasons.length ? second.reasons : first.reasons, attempts: 2 };
}
