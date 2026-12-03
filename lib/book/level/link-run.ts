// Волна 3a (§3.7): один заход модели на связку между главами и ОДИН повтор с замечанием проверок. Без базы: вызывают
// сервер (lib/book/assemble/job.ts) и eval. Ответ модели проверяет код (checkLink); не прошла и вторая попытка — связки
// нет (link: null), глава выходит без неё.
// #643: модель ответила не по формату — один повтор, потом следующая модель маршрута assemble (runAssemble, как у
// оценщика #527); не помогло — AiUnavailableError: «сбой ИИ», связку повторит таймер. Это не «связка не прошла проверку».
// Что именно не по формату (замер 03.12, Actions 47055546482, пять связок из пяти): `too_big … maximum 8` — это
// parts[0].stories: Flash-Lite пишет туда ТЕКСТ (фразу главы или саму связку) вместо номера истории «s1», и схема ответа
// (номер ≤ 8 знаков) его отклоняет; тот же вход мимо кэша даёт тот же сбой. Поэтому повтор идёт с замечанием о форме
// (LINK_FORMAT_NOTE во входе retry_note — промпт его уже знает): вход другой, ключ ai_cache свой.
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

/** #643: замечание к повтору связки, если ответ не прошёл схему или не JSON (вход retry_note шага assemble). */
export const LINK_FORMAT_NOTE =
  'Прошлый ответ был не по форме. Верни только JSON: {"parts": [{"stories": ["s1"], "text": "<связка>", "ladder": false}], "epigraph": "", "subtitle": ""}. В stories — только номер истории из входа ("s1"), не текст; сама связка — только в text.';

export async function makeLink(ai: Ai, src: LinkSource, ctx: LinkContext, opts?: RunOpts): Promise<MadeLink> {
  const first = checkLink(linkText((await runAssemble(ai, linkInput(src), opts, { formatNote: LINK_FORMAT_NOTE })).parts), ctx);
  if (first.ok) return { link: first.link, reasons: [], attempts: 1 };
  const second = checkLink(linkText((await runAssemble(ai, linkInput(src, first.retryNote), opts, { formatNote: LINK_FORMAT_NOTE })).parts), ctx);
  if (second.ok) return { link: second.link, reasons: [], attempts: 2 };
  return { link: null, reasons: second.reasons.length ? second.reasons : first.reasons, attempts: 2 };
}
