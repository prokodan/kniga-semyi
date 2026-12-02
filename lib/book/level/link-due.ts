// #548 п. «таймер связок» (волна 3a, §3.7, флаг book_assembler): каким главам рассказчика пора сделать шаг связки.
// Раньше связку запускал только шаг самой главы (и шаг предыдущей — через `also`): потерялся запуск или упал шаг
// (ИИ недоступен, функция не дожила) — связки не было до кнопки «Собрать главы семьи сейчас». Теперь таймер
// (dueChapters в lib/book/assemble/job.ts) находит такие главы сам — теми же правилами, что шаг linkUnit:
//   — у главы, которая показывается главой, ключ связки (link_hash) не тот, что получается из нынешних сборок её и
//     предыдущей главы (в том числе «связки быть не должно»);
//   — у готового перевода этой сборки главы ключ связки не тот, что у русской главы.
// Чистая функция без текста главы и без проверок: таймер читает только короткие колонки. «Показывается главой» здесь —
// готова и человек не вернул её к рассказам, либо отклонена, но человек её выпустил (решение о нынешней сборке).
import type { BookChapter, LifeBlock } from "@/lib/types";
import { NO_LINK, linkHash, linkable, previousChapter } from "./link-key";
import { activeReview } from "./review";

export type LinkRow = Pick<BookChapter, "block" | "lang" | "status" | "source_hash" | "link_hash" | "link" | "review">;

const shown = (r: LinkRow) => {
  const review = activeReview(r);
  return r.status === "ready" ? review?.show !== "stories" : r.status === "rejected" && review?.show === "chapter";
};

/** Разделы ОДНОГО рассказчика, которым нужен шаг связки (или её перевода). `order` — порядок глав книги (BLOCKS). */
export function linkDueBlocks(rows: readonly LinkRow[], order: readonly LifeBlock[]): LifeBlock[] {
  const ru = rows.filter((r) => r.lang === "ru");
  const out: LifeBlock[] = [];
  for (const row of ru) {
    if (!shown(row)) continue;
    const prev = linkable(row.block) ? previousChapter(row.block, ru, order) : null;
    const want = prev && shown(prev) ? linkHash(prev.source_hash, row.source_hash, prev.block) : NO_LINK;
    if ((row.link_hash ?? null) !== want) {
      out.push(row.block);
      continue;
    }
    const target = want !== NO_LINK && row.link?.trim() ? want : NO_LINK;
    const stale = rows.some((t) => t.lang !== "ru" && t.block === row.block && t.status === "ready" && t.source_hash === row.source_hash && (t.link_hash ?? null) !== target);
    if (stale) out.push(row.block);
  }
  return order.filter((b) => out.includes(b));
}
