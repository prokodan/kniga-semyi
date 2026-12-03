// Волна 3a (§3.7): один заход модели на связку между главами и ОДИН повтор с замечанием проверок. Без базы: вызывают
// сервер (lib/book/assemble/job.ts) и eval. Ответ модели проверяет код (checkLink); не прошла и вторая попытка — связки
// нет (link: null), глава выходит без неё.
// #643: модель ответила не по формату («неверный формат: too_big», «ответ не JSON») — один повтор мимо кэша, потом
// следующая модель маршрута assemble (runAssemble, как у оценщика #527); не помогло — AiUnavailableError: «сбой ИИ»,
// связку повторит таймер. Это не «связка не прошла проверку».
import type { AiRouter } from "@/lib/ai/router";
import { runAssemble } from "../assemble/chapter";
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
  const first = checkLink(linkText((await runAssemble(ai, linkInput(src), opts)).parts), ctx);
  if (first.ok) return { link: first.link, reasons: [], attempts: 1 };
  const second = checkLink(linkText((await runAssemble(ai, linkInput(src, first.retryNote), opts)).parts), ctx);
  if (second.ok) return { link: second.link, reasons: [], attempts: 2 };
  return { link: null, reasons: second.reasons.length ? second.reasons : first.reasons, attempts: 2 };
}
