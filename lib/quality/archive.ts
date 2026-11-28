// #364 (docs/v2/QUALITY_LOOP.md §3.1): автоархив банка — отработавшие личности и тексты («проверены ≥ 1 раз и нет новых
// находок») уходят в архив сами, после разбора отзывов quality-digest. Открытые находки — new и proposed (предложение
// ещё не одобрено / не отклонено): пока такая есть по тексту карточки, карточка остаётся в «проверены».
// Связь находки с карточкой: quality_findings.item_ids (review_items) → item_ref → quality_items → прогон → ref_id.
import type { QualityRepo } from "./repo";
import { QUALITY_PAIRS, type CardCounters, type QualityKind, type QualityPair, type QualityStatus } from "./types";

export interface ArchiveCard {
  id: string;
  kind: QualityKind;
  status: QualityStatus;
}

/** Карточки, которые пора в архив: не в архиве, проверены ≥ 1 раз, ни одной открытой находки по их текстам. */
export function autoArchiveIds(cards: readonly ArchiveCard[], counters: ReadonlyMap<string, CardCounters>, openCards: ReadonlySet<string>): ArchiveCard[] {
  return cards.filter((c) => c.status !== "archived" && (counters.get(c.id)?.reviewed ?? 0) >= 1 && !openCards.has(c.id));
}

export interface AutoArchiveResult {
  personas: number;
  texts: number;
}

/**
 * По всем парам: открытые находки (new + proposed) → карточки с ними; остальные проверенные → архив.
 * `openFindings` — находки пары со статусами new / proposed (из DigestRepo.findings).
 */
export async function autoArchive(
  bank: Pick<QualityRepo, "personas" | "texts" | "counters" | "setStatus" | "reviewItemCards">,
  openFindings: (pair: QualityPair) => Promise<{ item_ids: string[] }[]>,
  pairs: readonly QualityPair[] = QUALITY_PAIRS,
): Promise<AutoArchiveResult> {
  const res: AutoArchiveResult = { personas: 0, texts: 0 };
  for (const pair of pairs) {
    const [personas, texts, counters, open] = await Promise.all([bank.personas(pair), bank.texts(pair), bank.counters(pair), openFindings(pair)]);
    const cards: ArchiveCard[] = [
      ...personas.map((p) => ({ id: p.id, kind: "persona" as const, status: p.status })),
      ...texts.map((t) => ({ id: t.id, kind: "text" as const, status: t.status })),
    ];
    if (!cards.some((c) => c.status !== "archived" && (counters.get(c.id)?.reviewed ?? 0) >= 1)) continue;
    const refs = await bank.reviewItemCards(open.flatMap((f) => f.item_ids));
    const go = autoArchiveIds(cards, counters, new Set(refs.values()));
    const ids = (k: QualityKind) => go.filter((c) => c.kind === k).map((c) => c.id);
    // только из «рабочих» статусов: карточку, которую за это время уже убрали руками, не трогаем
    for (const from of ["active", "new"] as const) {
      await bank.setStatus("persona", ids("persona"), "archived", from);
      await bank.setStatus("text", ids("text"), "archived", from);
    }
    res.personas += ids("persona").length;
    res.texts += ids("text").length;
  }
  return res;
}
