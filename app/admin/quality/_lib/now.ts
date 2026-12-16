import "server-only";
// #465: данные экрана «Что сделать сейчас» (/admin/quality): ссылки и прогресс носителей, находки без решения,
// принятые (ждут предложения), «спросить второго», карточки банка «непонятен оригинал» и брак банка.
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
}

export interface NowData {
  reviewers: ReviewerRow[];
  decide: QualityFinding[];
  accepted: QualityFinding[];
  second: QualityFinding[];
  bank: BankCard[];
  defects: Material[];
  memory: boolean;
  errors: string[];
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

export async function loadNow(): Promise<NowData> {
  const errors: string[] = [];
  const { store, memory } = checkStore();
  const reviewers: ReviewerRow[] = [];
  const bundles: CheckBundle[] = [];
  try {
    const links = (await store.links()).filter((l) => l.kind && !isV2Kind(l.kind)).slice(0, 20);
    for (const l of links) {
      const b = await store.bundle(l);
      bundles.push(b);
      const states = statesOf(b);
      const st = linkStatus(l);
      const prog = progressCount(states);
      const lastAt = b.feedback.reduce<string | null>((m, f) => (!m || f.updated_at > m ? f.updated_at : m), null);
      const fixes = b.feedback.reduce((n, f) => {
        const m = (f.terms as Record<string, { edits?: unknown[] }> | null)?.$;
        return n + (Array.isArray(m?.edits) ? m.edits.length : 0);
      }, 0);
      reviewers.push({
        id: l.id,
        label: l.reviewer_label,
        pair: l.pair,
        kind: l.kind === "terms" ? "слова" : "текст",
        phase: st === "active" ? linkPhase(states, l.completed_at) : st,
        done: prog.done,
        total: prog.total,
        skipped: states.filter((s) => s === "skipped").length,
        fixes,
        lastAt,
        minutesLeft: (prog.total - prog.done) * (l.kind === "terms" ? 1 : 2),
        createdAt: l.created_at,
      });
    }
  } catch (e) {
    errors.push(`ссылки: ${e instanceof Error ? e.message : String(e)}`);
  }

  let open: QualityFinding[] = [];
  try {
    open = await digestRepo().repo.findings({ statuses: OPEN_STATUSES });
  } catch (e) {
    errors.push(`находки: ${e instanceof Error ? e.message : String(e)}`);
  }
  // #477: решения по карточкам банка — в находках component = bank; решённые тексты карточкой не показываем
  let bankDecided = new Set<string>();
  try {
    bankDecided = await decidedBank(digestRepo().repo);
  } catch (e) {
    errors.push(`решения по банку: ${e instanceof Error ? e.message : String(e)}`);
  }

  const bank = bankCards(
    bundles.flatMap((b) =>
      b.items.map((item) => ({
        link: { id: b.link.id, reviewer_label: b.link.reviewer_label, pair: b.link.pair },
        item: { id: item.id, title: item.title, source_text: item.source_text, item_ref: item.item_ref, persona: item.persona },
        feedback: b.feedback.filter((f) => f.item_id === item.id).map((f) => ({ id: `${f.item_id}:${f.paragraph}`, paragraph: f.paragraph, terms: f.terms, comment: f.comment, updated_at: f.updated_at })),
      })),
    ),
    bankDecided,
  );

  let defects: Material[] = [];
  try {
    const loaded = await Promise.all(REVIEW_PAIRS.map((p) => loadMaterials(p)));
    defects = loaded.flatMap((l) => l.materials.filter((m) => m.defect));
  } catch (e) {
    errors.push(`банк: ${e instanceof Error ? e.message : String(e)}`);
  }

  return {
    reviewers,
    decide: open.filter(needsDecision),
    accepted: open.filter((f) => !f.proposal_id && f.component !== BANK_COMPONENT && isAccepted(f)),
    second: open.filter((f) => !f.proposal_id && f.status === "new" && decisionOf(f)?.verdict === "second"),
    bank,
    defects,
    memory,
    errors,
  };
}
