// #354: хранилище разбора отзывов — интерфейс, память (тесты, локально без базы) и общие помощники адаптеров.
// Читает ссылки / тексты / отзывы проверяющих (review_*, #232 + #353), пишет quality_findings / quality_digests /
// quality_digest_items / quality_proposals. А3-8: доступ к базе — lib/db/quality (supabase.ts, sql.ts, index.ts).
// Без server-only: тот же код у scripts/quality-propose.ts.
import { randomUUID } from "node:crypto";
import { EMPTY_FIX, legacyDecisionShape, type FindingComponent, type FindingDraft, type FindingStatus, type QualityDigest, type QualityFinding, type QualityProposal, type RawUnit } from "./findings";

export type FindingsQuery = { pair?: string; statuses?: FindingStatus[]; ids?: string[]; component?: FindingComponent; fingerprints?: string[] };

export type NewProposal = Pick<QualityProposal, "pair" | "findings" | "components" | "summary" | "trigger"> & Partial<Pick<QualityProposal, "run_id" | "status">>;
export type ProposalPatch = Partial<Pick<QualityProposal, "branch" | "pr_number" | "pr_url" | "files" | "issues" | "summary" | "status" | "reject_reason" | "error">>;

export interface DigestRepo {
  /** Тексты ссылок с отзывами (новые ссылки сверху); linkId — только эта ссылка */
  reviewUnits(opts?: { linkId?: string; limit?: number }): Promise<RawUnit[]>;
  /** item_id → отметка отзыва, которую разбор уже видел */
  seen(itemIds: string[]): Promise<Map<string, string>>;
  markSeen(rows: { item_id: string; feedback_at: string; digest_id: string; findings: number }[]): Promise<void>;
  findings(opts?: FindingsQuery): Promise<QualityFinding[]>;
  insertFindings(drafts: FindingDraft[]): Promise<QualityFinding[]>;
  updateFinding(id: string, patch: Partial<Omit<QualityFinding, "id" | "created_at" | "updated_at">>): Promise<void>;
  setFindingStatus(ids: string[], status: FindingStatus, proposalId?: string | null): Promise<void>;
  /** null — уже идёт другой разбор (моложе 3 мин) */
  startDigest(trigger: string): Promise<QualityDigest | null>;
  finishDigest(id: string, patch: Partial<Omit<QualityDigest, "id" | "started_at">>): Promise<void>;
  digests(limit?: number): Promise<QualityDigest[]>;
  /** $ шага quality_analyze (ai_usage) с момента since — лимит разбора на сутки */
  spentSince(since: Date): Promise<number>;
  addProposal(p: NewProposal): Promise<QualityProposal>;
  updateProposal(id: string, patch: ProposalPatch): Promise<void>;
  /** Предложения, новые сверху; statuses — только если непустой (пустой = без фильтра). */
  proposals(opts?: { pair?: string; statuses?: readonly string[]; limit?: number }): Promise<QualityProposal[]>;
  proposal(id: string): Promise<QualityProposal | null>;
  /**
   * #388: находки отклонённого предложения → patch (скрыть / вернуть в новые); трогаем только те, что ещё привязаны к этому
   * предложению (ушедшие в новое — не трогаем). Возвращает, сколько изменено. proposal_id меняется, только если он есть в patch.
   */
  releaseFindings(ids: string[], proposalId: string, patch: { status: FindingStatus; proposal_id?: null }): Promise<number>;
}

export const F_COLS_LEGACY =
  "id, feedback_id, feedback_ids, item_ids, link_ids, pair, component, severity, summary, evidence, fix, fingerprint, count, status, proposal_id, digest_id, created_at, updated_at";
/** #477: + колонка decision (миграция 20261202180000) */
export const F_COLS = `${F_COLS_LEGACY}, decision`;

// #477: код выкладывается раньше, чем workflow migrate применит миграцию (и превью других веток смотрят в ту же базу
// staging). Пока колонки decision / статуса accepted / компонента bank в базе нет — читаем и пишем по-старому
// (решение в fix.decision, «принято» = new), а не роняем /admin/quality. Проверяем каждый раз: после миграции
// запасной путь просто перестаёт срабатывать.
export type DbError = { code?: string; message?: string } | null;
export const noDecisionColumn = (e: DbError) => Boolean(e && (e.code === "42703" || e.code === "PGRST204") && /decision/.test(e.message ?? ""));
/** База до миграции #477: нет колонки decision или проверки схемы не знают accepted / bank */
export const beforeQualityB = (e: DbError) => noDecisionColumn(e) || Boolean(e && e.code === "23514" && /quality_findings_(status|component)_check/.test(e.message ?? ""));
export const D_COLS = "id, trigger, status, items_seen, items_analyzed, findings_new, findings_merged, calls, cost_usd, proposed, error, started_at, finished_at";
export const P_COLS =
  "id, pair, findings, components, branch, pr_number, pr_url, files, issues, summary, eval_before, eval_after, status, reject_reason, trigger, run_id, error, created_at, updated_at";
/** Разбор, который не отчитался за это время, считаем упавшим (лимит функции 60 с, workflow — свои 10 мин) */
export const DIGEST_STALE_MS = 3 * 60_000;

export const chunks = <T>(xs: T[], n = 100): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

export const normF = (f: QualityFinding): QualityFinding => ({
  ...f,
  feedback_ids: f.feedback_ids ?? [],
  item_ids: f.item_ids ?? [],
  link_ids: f.link_ids ?? [],
  evidence: Array.isArray(f.evidence) ? f.evidence : [],
  fix: { ...EMPTY_FIX, ...((f.fix ?? {}) as Partial<QualityFinding["fix"]>) },
});
export const normD = (d: QualityDigest): QualityDigest => ({ ...d, cost_usd: Number(d.cost_usd ?? 0), proposed: Array.isArray(d.proposed) ? d.proposed : [] });

/** Память процесса: тесты и локально без Supabase (ссылки — через addUnit). */
export class MemoryDigestRepo implements DigestRepo {
  readonly units: RawUnit[] = [];
  readonly seenRows = new Map<string, string>();
  readonly findingRows: QualityFinding[] = [];
  readonly digestRows: QualityDigest[] = [];
  readonly proposalRows: QualityProposal[] = [];
  spent = 0;
  constructor(private readonly now: () => Date = () => new Date()) {}

  addUnit(u: RawUnit) {
    this.units.push(u);
  }
  async reviewUnits(opts: { linkId?: string } = {}) {
    return this.units.filter((u) => !opts.linkId || u.link.id === opts.linkId);
  }
  async seen(itemIds: string[]) {
    return new Map([...this.seenRows].filter(([k]) => itemIds.includes(k)));
  }
  async markSeen(rows: { item_id: string; feedback_at: string }[]) {
    for (const r of rows) this.seenRows.set(r.item_id, r.feedback_at);
  }
  async findings(opts: FindingsQuery = {}) {
    return this.findingRows
      .filter(
        (f) =>
          (!opts.pair || f.pair === opts.pair) &&
          (!opts.statuses?.length || opts.statuses.includes(f.status)) &&
          (!opts.ids?.length || opts.ids.includes(f.id)) &&
          (!opts.component || f.component === opts.component) &&
          (!opts.fingerprints?.length || opts.fingerprints.includes(f.fingerprint)),
      )
      .map((f) => structuredClone(f));
  }
  async insertFindings(drafts: FindingDraft[]) {
    const at = this.now().toISOString();
    const rows = drafts.map((d) => ({ ...structuredClone(d), id: randomUUID(), status: "new" as const, proposal_id: null, created_at: at, updated_at: at }));
    this.findingRows.push(...rows);
    return rows.map((r) => structuredClone(r));
  }
  async updateFinding(id: string, patch: Partial<QualityFinding>) {
    const f = this.findingRows.find((x) => x.id === id);
    if (f) Object.assign(f, structuredClone(patch), { updated_at: this.now().toISOString() });
  }
  async setFindingStatus(ids: string[], status: FindingStatus, proposalId?: string | null) {
    for (const f of this.findingRows)
      if (ids.includes(f.id)) {
        f.status = status;
        if (proposalId !== undefined) f.proposal_id = proposalId;
      }
  }
  async startDigest(trigger: string) {
    const stale = this.now().getTime() - DIGEST_STALE_MS;
    if (this.digestRows.some((d) => d.status === "running" && Date.parse(d.started_at) >= stale)) return null;
    const d: QualityDigest = {
      id: randomUUID(),
      trigger,
      status: "running",
      items_seen: 0,
      items_analyzed: 0,
      findings_new: 0,
      findings_merged: 0,
      calls: 0,
      cost_usd: 0,
      proposed: [],
      error: null,
      started_at: this.now().toISOString(),
      finished_at: null,
    };
    this.digestRows.push(d);
    return { ...d };
  }
  async finishDigest(id: string, patch: Partial<QualityDigest>) {
    const d = this.digestRows.find((x) => x.id === id);
    if (d) Object.assign(d, patch, { finished_at: this.now().toISOString() });
  }
  async digests(limit = 10) {
    return [...this.digestRows].reverse().slice(0, limit);
  }
  async spentSince() {
    return this.spent;
  }
  async addProposal(p: NewProposal) {
    const at = this.now().toISOString();
    const row: QualityProposal = {
      branch: null,
      pr_number: null,
      pr_url: null,
      files: [],
      issues: [],
      eval_before: null,
      eval_after: null,
      status: "draft",
      reject_reason: null,
      run_id: null,
      error: null,
      ...p,
      id: randomUUID(),
      created_at: at,
      updated_at: at,
    };
    this.proposalRows.push(row);
    return { ...row };
  }
  async updateProposal(id: string, patch: ProposalPatch) {
    const p = this.proposalRows.find((x) => x.id === id);
    // undefined не затирает поле — как у адаптеров базы (supabase-js и Kysely такие ключи выбрасывают)
    if (p) Object.assign(p, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)));
  }
  async proposals(opts: { pair?: string; statuses?: readonly string[]; limit?: number } = {}) {
    return [...this.proposalRows]
      .reverse()
      .filter((p) => (!opts.pair || p.pair === opts.pair) && (!opts.statuses?.length || opts.statuses.includes(p.status)))
      .slice(0, opts.limit ?? 20);
  }
  async proposal(id: string) {
    const p = this.proposalRows.find((x) => x.id === id);
    return p ? { ...p } : null;
  }
  async releaseFindings(ids: string[], proposalId: string, patch: { status: FindingStatus; proposal_id?: null }) {
    let n = 0;
    for (const f of this.findingRows)
      if (ids.includes(f.id) && f.proposal_id === proposalId) {
        f.status = patch.status;
        if ("proposal_id" in patch) f.proposal_id = null;
        n++;
      }
    return n;
  }
}
