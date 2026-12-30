// П1 (#2064, флаг steps_forward): куда вперёд от рассказа — следующий готовый рассказ того же раздела, после последнего —
// следующий раздел, где что-то есть. Порядок — как на странице раздела («Рассказы», ниже «Ещё в рассказах»). Чистый модуль.
import { nextSection, sectionByKey } from "./build";
import type { BookView } from "./types";

export interface StoryForward {
  kind: "story" | "section";
  href: string;
}

export function storyForward(view: Pick<BookView, "sections" | "hrefs">, story: { id: string; block: string | null }): StoryForward | null {
  const section =
    view.sections.find((s) => [...s.stories, ...s.later].some((x) => x.id === story.id)) ?? sectionByKey(view, story.block ?? "other");
  if (!section) return null;
  const list = [...section.stories, ...section.later];
  // рассказа в списке нет (ушёл в другой раздел) — внутри раздела не прыгаем, сразу следующая глава
  const at = list.findIndex((x) => x.id === story.id);
  const next = at < 0 ? undefined : list.slice(at + 1).find((x) => x.state === "ready" && x.href);
  if (next?.href) return { kind: "story", href: next.href };
  const chapter = nextSection(view, section.key);
  const href = chapter ? view.hrefs.section(chapter.key) : null;
  return href ? { kind: "section", href } : null;
}
