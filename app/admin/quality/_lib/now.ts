import "server-only";
// #465, 3А: что ждёт человека в проверке перевода. Раньше всё читала одна страница «Сейчас», теперь каждый читатель у своей страницы:
// loadReviewers — ссылки и прогресс проверяющих («Задания носителям»), loadFindings — замечания без решения («Решить»), loadBank — «непонятен
// оригинал» и брак («Примеры для проверки»). Не прочиталось — исключение, страница говорит об этом сама.
import { linkStatus } from "@/app/admin/reviews/_lib/core";
import { isV2Kind } from "@/app/review/_lib/v2/core";
import { REVIEW_PAIRS } from "@/lib/types";
import { decidedBank } from "@/lib/quality/bank-findings";
import { BANK_COMPONENT, OPEN_STATUSES, decisionOf, isAccepted, needsDecision, type QualityFinding } from "@/lib/quality/findings";
import { bankCards, type BankCard } from "@/lib/quality/now";
import { itemState, linkPhase, progressCount, type ItemState, type LinkPhase } from "../checks/_lib/core";
import { loadMaterials } from "../checks/_lib/store";
import { checkStore } from "../checks/_lib/store";
import type { Material } from "../checks/_lib/materials";
import type { CheckBundle } from "../checks/_lib/repo";
import { digestRepo } from "../findings/_lib/store";

const paragraphs = (t: string) =>
  t
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean);

export interface ReviewerRow {
  id: string;
  label: string;
  pair: string;
  kind: string;
  phase: LinkPhase | "expired" | "revoked";
  done: number;
  total: number;
  skipped: number;
  fixes: number;
  lastAt: string | null;
  minutesLeft: number;
  createdAt: string;
  expiresAt: string;
}

function statesOf(b: CheckBundle): ItemState[] {
  return b.items.map((i) =>
    itemState(
      b.link.kind === "terms" ? "terms" : "text",
      { id: i.id, targets: paragraphs(i.model_text), termCount: Array.isArray(i.focus_terms) ? i.focus_terms.length : 0 },
      b.feedback,
      b.link.criteria ?? undefined,
    ),
  );
}

/** Ссылка проверяющему на перевод: кто открыл и сколько сделал. */
export async function loadReviewers(limit = 50): Promise<{ rows: ReviewerRow[]; memory: boolean; legacy: number }> {
  const { store, memory } = checkStore();
  // Л1e: задания v2 (фразы, интерфейс, книга по языку) — своим списком на той же странице
  const all = (await store.links()).filter((l) => !isV2Kind(l.kind));
  const rows = await Promise.all(
    all
      .filter((l) => l.kind)
      .slice(0, limit)
      .map(async (l): Promise<ReviewerRow> => {
        const b = await store.bundle(l);
        const states = statesOf(b);
        const st = linkStatus(l);
        const prog = progressCount(states);
        const fixes = b.feedback.reduce((n, f) => {
          const m = (f.terms as Record<string, { edits?: unknown[] }> | null)?.$;
          return n + (Array.isArray(m?.edits) ? m.edits.length : 0);
        }, 0);
        return {
          id: l.id,
          label: l.reviewer_label,
          pair: l.pair,
          kind: l.kind === "terms" ? "слова" : "текст",
          phase: st === "active" ? linkPhase(states, l.completed_at) : st,
          done: prog.done,
          total: prog.total,
          skipped: states.filter((s) => s === "skipped").length,
          fixes,
          lastAt: b.feedback.reduce<string | null>((m, f) => (!m || f.updated_at > m ? f.updated_at : m), null),
          minutesLeft: (prog.total - prog.done) * (l.kind === "terms" ? 1 : 2),
          createdAt: l.created_at,
          expiresAt: l.expires_at,
        };
      }),
  );
  return { rows, memory, legacy: all.filter((l) => !l.kind).length };
}

export interface OpenFindings {
  decide: QualityFinding[];
  accepted: QualityFinding[];
  second: QualityFinding[];
}

export async function loadFindings(): Promise<OpenFindings> {
  const open = await digestRepo().repo.findings({ statuses: OPEN_STATUSES });
  return {
    decide: open.filter(needsDecision),
    accepted: open.filter((f) => !f.proposal_id && f.component !== BANK_COMPONENT && isAccepted(f)),
    second: open.filter((f) => !f.proposal_id && f.status === "new" && decisionOf(f)?.verdict === "second"),
  };
}

/** Тексты примеров, про которые нужно решить: носителю непонятен оригинал; брак проверки. */
export async function loadBank(): Promise<{ cards: BankCard[]; defects: Material[] }> {
  const { store } = checkStore();
  const [bundles, decided, loaded] = await Promise.all([
    store
      .links()
      .then((all) => all.filter((l) => l.kind && !isV2Kind(l.kind)).slice(0, 20))
      .then((links) => Promise.all(links.map((l) => store.bundle(l)))),
    // #477: решения по карточкам — в находках component = bank; решённые тексты карточкой не показываем
    decidedBank(digestRepo().repo),
    Promise.all(REVIEW_PAIRS.map((p) => loadMaterials(p))),
  ]);
  return {
    cards: bankCards(
      bundles.flatMap((b) =>
        b.items.map((item) => ({
          link: { id: b.link.id, reviewer_label: b.link.reviewer_label, pair: b.link.pair },
          item: { id: item.id, title: item.title, source_text: item.source_text, item_ref: item.item_ref, persona: item.persona },
          feedback: b.feedback.filter((f) => f.item_id === item.id).map((f) => ({ id: `${f.item_id}:${f.paragraph}`, paragraph: f.paragraph, terms: f.terms, comment: f.comment, updated_at: f.updated_at })),
        })),
      ),
      decided,
    ),
    defects: loaded.flatMap((l) => l.materials.filter((m) => m.defect)),
  };
}
