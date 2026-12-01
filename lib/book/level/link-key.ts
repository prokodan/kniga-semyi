// Волна 3a (§3.7): ключ связки между главами и порядок глав — без сервера, без хэшей и без проверок: этот файл читает и
// показ главы (lib/book/chapters.ts, попадает в клиентский пакет страницы семьи), и сборка (job.ts), и eval.
// Связка действительна, только пока обе главы те же: ключ = версия правил + раздел и сборка предыдущей главы + сборка
// этой. Пересобрана любая из двух — ключ другой, старая связка не показывается (глава выходит без связки, пока шаг
// сборщика не сделает новую).
import type { LifeBlock } from "@/lib/types";

/** Версия правил связки: меняется, когда код строит или проверяет её иначе. */
export const LINK_VERSION = 1;
/** link_hash главы, у которой связки быть не может (первая глава; перед ней рассказы, а не глава). */
export const NO_LINK = "none";

/** «Слова внукам» — после разворота-разделителя («То, что … просит передать детям и внукам»): связка там лишняя. */
export const linkable = (block: LifeBlock) => block !== "legacy";

export function linkHash(previousHash: string, hash: string, previousBlock: LifeBlock): string {
  return `v${LINK_VERSION}|${previousBlock}|${previousHash}|${hash}`;
}

type RowRef = { block: LifeBlock };

/**
 * Предыдущая глава рассказчика по порядку карты жизни среди разделов, у которых есть строка сборщика. Если строка
 * ближайшего раздела не показывается главой (отклонена — раздел идёт рассказами), связки нет: перед главой в книге
 * стоят рассказы. Это решает вызывающий (isShownChapter); здесь — только «кто перед кем». `order` — BLOCKS.
 */
export function previousChapter<T extends RowRef>(block: LifeBlock, rows: readonly T[], order: readonly LifeBlock[]): T | null {
  const at = order.indexOf(block);
  for (let i = at - 1; i >= 0; i--) {
    const row = rows.find((r) => r.block === order[i]);
    if (row) return row;
  }
  return null;
}

/** Следующая глава рассказчика по порядку карты жизни (у которой есть строка сборщика). */
export function nextChapter<T extends RowRef>(block: LifeBlock, rows: readonly T[], order: readonly LifeBlock[]): T | null {
  const at = order.indexOf(block);
  if (at < 0) return null;
  for (let i = at + 1; i < order.length; i++) {
    const row = rows.find((r) => r.block === order[i]);
    if (row) return row;
  }
  return null;
}
