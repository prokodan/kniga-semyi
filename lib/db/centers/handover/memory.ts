import "server-only";
// Ц6: передачи, отвязка и уход центра в памяти процесса — запуск без базы, тесты и e2e. Контракт — ./types.ts, двойник — ./sql.ts.
// Книги, журнал, старейшины и сами передачи — в MemoryCenterStore: их читают список книг и сводка.
import { isKioskSource } from "@/lib/centers/books";
import { AKNC } from "@/lib/centers/ids";
import { CENTER, SHOW_TEXT_VERSION } from "@/lib/centers/settings";
import type { NewEntitlement } from "@/lib/payments/store";
import type { Family, OrgBookRow, OrgTabletRow, Storyteller } from "@/lib/types";
import { newToken } from "../../token-core";
import type { MemoryCenterStore, MemoryHandover } from "../memory";
import type { CenterActor } from "../types";
import type { Claimant, ClaimResult, ClosedCenter, ConfirmResult, HandedBook, HandoverBook, HandoverStore, HandoverView, NewHandover, OpenResult, StaleHandover, Swept } from "./types";

export interface MemoryHandoverDeps {
  families(): Map<string, Family>;
  tellers(): Iterable<Storyteller>;
  ownerOf(familyId: string): string | null;
  /** false — владелец уже есть */
  setOwner(familyId: string, accountId: string, at: string): Promise<boolean>;
  hasAccount(id: string): boolean;
  hasBookRight(familyId: string): Promise<boolean>;
  grant(row: NewEntitlement): Promise<void>;
  tablets(): OrgTabletRow[];
}

const JOB: CenterActor = { kind: "job" };
const at = () => new Date().toISOString();
const live = (h: MemoryHandover) => h.status === "open" || h.status === "waiting";
const stale = (h: MemoryHandover): StaleHandover => ({ id: h.id, orgId: h.org_id, claimedAccount: h.claimed_account! });

export class MemoryHandoverStore implements HandoverStore {
  constructor(
    private center: MemoryCenterStore,
    private deps: MemoryHandoverDeps,
  ) {}

  private write(orgId: string, actor: CenterActor, action: string, ref: string | null) {
    this.center.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref, at: at() });
  }

  private books(ids: readonly string[]): HandoverBook[] {
    const tellers = [...this.deps.tellers()].sort((a, b) => a.created_at.localeCompare(b.created_at));
    return ids
      .map((id) => this.center.rows.get(id)!)
      .sort((a, b) => a.number - b.number)
      .map((r) => ({ orgBookId: r.id, number: r.number, familyId: r.family_id, custody: r.custody, name: tellers.find((t) => t.family_id === r.family_id)?.name ?? "" }));
  }

  private view(h: MemoryHandover | undefined): HandoverView | null {
    if (!h) return null;
    const { token_hmac: _, book_ids, ...row } = h;
    const { id, name, status } = this.center.orgs.get(h.org_id)!;
    return { row: { ...row }, org: { id, name, status }, books: this.books(book_ids) };
  }

  /** Сама строка книги, а не копия; rowsOf заодно отмечает книги, у которых появился владелец. */
  private async row(familyId: string): Promise<OrgBookRow | null> {
    const r = (await this.center.rowsOf([familyId])).get(familyId);
    return r ? this.center.rows.get(r.id)! : null;
  }

  async open(orgId: string, h: NewHandover): Promise<OpenResult> {
    if (!h.familyIds.length) return { r: "not_found" };
    if (orgId === AKNC) for (const f of h.familyIds) await this.center.ensureRow(f);
    const rows = (await Promise.all(h.familyIds.map((f) => this.row(f)))).filter((r) => r?.org_id === orgId) as OrgBookRow[];
    const status = this.center.orgs.get(orgId)?.status;
    if (!h.team && status !== "active" && status !== "leaving") return { r: "org_closed" };
    if (rows.length !== h.familyIds.length) return { r: "not_found" };
    if (rows.some((b) => b.custody !== "center" && !(h.team && b.custody === "closed"))) return { r: "not_center" };
    const ids = rows.map((r) => r.id);
    for (const o of this.center.handovers.values()) if (live(o) && o.book_ids.some((b) => ids.includes(b))) this.end(o, h.actor);
    const made: MemoryHandover = {
      id: h.id,
      org_id: orgId,
      kind: h.kind,
      status: "open",
      claimed_account: null,
      claimed_name_enc: null,
      created_by: h.by,
      created_at: at(),
      opened_at: null,
      claimed_at: null,
      confirmed_by: null,
      confirmed_at: null,
      expires_at: h.expiresAt,
      revoked_at: null,
      token_hmac: h.tokenHmac,
      book_ids: ids,
    };
    this.center.handovers.set(made.id, made);
    this.write(orgId, h.actor, "handover_created", `handover:${made.id}`);
    return { r: "ok", view: this.view(made)! };
  }

  private end(h: MemoryHandover, actor: CenterActor) {
    Object.assign(h, { status: "revoked", revoked_at: at(), claimed_account: null, claimed_name_enc: null });
    this.write(h.org_id, actor, "handover_revoked", `handover:${h.id}`);
  }

  private mine(orgId: string, id: string) {
    const h = this.center.handovers.get(id);
    return h?.org_id === orgId ? h : undefined;
  }

  async latest(orgId: string, familyId: string) {
    const row = await this.row(familyId);
    if (row?.org_id !== orgId) return null;
    return this.view([...this.center.handovers.values()].filter((h) => h.book_ids.includes(row.id)).at(-1));
  }

  async linked(orgId: string, familyId: string) {
    const me = await this.row(familyId);
    if (me?.org_id !== orgId) return [];
    const root = me.parent_id ?? me.id;
    const ids = [...this.center.rows.values()]
      .filter((r) => r.org_id === orgId && r.family_id && r.custody === "center" && r.id !== me.id && (r.id === root || (r.parent_id && [root, me.id].includes(r.parent_id))))
      .map((r) => r.id);
    return this.books(ids);
  }

  async revoke(orgId: string, id: string, actor: CenterActor) {
    const h = this.mine(orgId, id);
    if (!h || !live(h)) return false;
    this.end(h, actor);
    return true;
  }

  async refuse(orgId: string, id: string, by: string | null, actor: CenterActor) {
    const h = this.mine(orgId, id);
    if (h?.status !== "waiting") return null;
    Object.assign(h, { status: "revoked", revoked_at: at(), confirmed_by: by, claimed_name_enc: null });
    this.write(orgId, actor, "handover_refused", `handover:${id}`);
    return stale(h);
  }

  async confirm(orgId: string, id: string, by: string | null, actor: CenterActor): Promise<ConfirmResult> {
    const h = this.mine(orgId, id);
    if (h?.status !== "waiting" || !h.claimed_account) return { r: "gone" };
    const rows = this.stillCenters(h);
    if (!this.deps.hasAccount(h.claimed_account)) return Object.assign(h, { status: "revoked", revoked_at: at(), claimed_name_enc: null }), { r: "no_account" };
    if (!rows.length) return Object.assign(h, { status: "expired", claimed_name_enc: null }), { r: "used" };
    Object.assign(h, { status: "done", confirmed_by: by, confirmed_at: at(), claimed_name_enc: null });
    return { r: "done", handed: { id, orgId, kind: h.kind, accountId: h.claimed_account, books: await this.handOver(h, rows, h.claimed_account, at(), actor) } };
  }

  private stillCenters(h: MemoryHandover): OrgBookRow[] {
    return h.book_ids
      .map((id) => this.center.rows.get(id)!)
      .filter((b) => b.family_id && (b.custody === "center" || b.custody === "closed") && this.deps.families().has(b.family_id) && !this.deps.ownerOf(b.family_id));
  }

  private showOff(b: OrgBookRow, by: "handover" | "closing") {
    Object.assign(b, { show_staff: false, show_screen: false });
    this.center.consentLog.push({ org_book_id: b.id, staff: false, screen: false, by, text_version: SHOW_TEXT_VERSION, at: at() });
    const f = b.family_id ? this.deps.families().get(b.family_id) : undefined;
    if (f && isKioskSource(f.source)) f.archive_consent = false;
    for (const e of this.center.elders.values()) if (e.org_book_id === b.id) e.phone_enc = null;
  }

  private async handOver(h: MemoryHandover, rows: readonly OrgBookRow[], accountId: string, when: string, actor: CenterActor): Promise<HandedBook[]> {
    const out: HandedBook[] = [];
    for (const b of rows) {
      const familyId = b.family_id!;
      if (!(await this.deps.setOwner(familyId, accountId, when))) continue;
      const token = newToken();
      this.deps.families().get(familyId)!.access_token = token;
      Object.assign(b, { custody: "family", link_open: false, handed_at: when });
      this.showOff(b, "handover");
      if (!(await this.deps.hasBookRight(familyId))) await this.deps.grant({ family_id: familyId, sku: CENTER.bookSku, source: "org", order_id: null });
      this.write(h.org_id, actor, "book_handed", `book:${b.id}`);
      out.push({ familyId, orgBookId: b.id, number: b.number, token });
    }
    return out;
  }

  // ---------------- уход центра ----------------

  private ofCenter(orgId: string) {
    return [...this.center.rows.values()].filter((r) => r.org_id === orgId && r.custody === "center");
  }

  async leaving(orgId: string) {
    await this.center.books(orgId); // книги, у которых появился владелец, уже не у центра
    return { left: this.ofCenter(orgId).filter((r) => !r.link_open).length };
  }

  /** Ссылок и счетов здесь нет: их память — у Ц7. */
  async leave(orgId: string, when: string, actor: CenterActor) {
    const org = this.center.orgs.get(orgId);
    if (org?.status !== "active") return "not_active" as const;
    Object.assign(org, { status: "leaving", leaving_at: when });
    this.write(orgId, actor, "center_leaving", null);
    return "ok" as const;
  }

  async stay(orgId: string, now: string, undoMs: number, actor: CenterActor) {
    const org = this.center.orgs.get(orgId);
    if (org?.status !== "leaving" || !org.leaving_at) return "not_leaving" as const;
    if (Date.parse(org.leaving_at) + undoMs <= Date.parse(now)) return "late" as const;
    Object.assign(org, { status: "active", leaving_at: null });
    this.write(orgId, actor, "center_stays", null);
    return "ok" as const;
  }

  async close(orgId: string, before: string, when: string): Promise<ClosedCenter | null> {
    const org = this.center.orgs.get(orgId);
    if (org?.status !== "leaving" || !org.leaving_at || org.leaving_at > before) return null;
    if (orgId === AKNC) for (const f of [...this.deps.families().values()]) await this.center.ensureRow(f.id);
    await this.center.books(orgId);
    const books = this.ofCenter(orgId);
    for (const b of books) {
      this.showOff(b, "closing");
      if (!b.link_open) Object.assign(b, { custody: "closed", closed_at: when });
    }
    for (const h of this.center.handovers.values()) if (h.org_id === orgId && live(h)) h.status = "expired";
    for (const t of this.deps.tablets()) if (t.org_id === orgId && !t.revoked_at) Object.assign(t, { revoked_at: when, day_id: null, family_id: null });
    Object.assign(org, { status: "closed", closed_at: when });
    this.write(orgId, JOB, "center_closed", null);
    return { orgId, books: books.filter((b) => b.custody === "closed").length };
  }

  async once(orgId: string, action: string, ref: string) {
    if (!this.center.orgs.has(orgId) || this.center.events.some((e) => e.orgId === orgId && e.action === action && e.ref === ref)) return false;
    this.write(orgId, JOB, action, ref);
    return true;
  }

  // ---------------- семья ----------------

  private hashed(tokenHmac: string) {
    return [...this.center.handovers.values()].find((h) => h.token_hmac === tokenHmac);
  }

  async oldLink() {
    return false; // в памяти ссылки не перевыпускают: family_tokens есть только в базе
  }

  async byHash(tokenHmac: string) {
    return this.view(this.hashed(tokenHmac));
  }

  async opened(tokenHmac: string, when: string) {
    const h = this.hashed(tokenHmac);
    if (h) h.opened_at ??= when;
  }

  async claim(tokenHmac: string, who: Claimant, when: string): Promise<ClaimResult> {
    const h = this.hashed(tokenHmac);
    if (!h) return { r: "gone" };
    const mine = h.claimed_account === who.accountId;
    if (h.status === "done") return { r: mine ? "mine" : "used" };
    if (h.status === "waiting") return { r: mine ? "mine" : "busy" };
    if (h.status === "expired" || (h.status === "open" && Date.parse(h.expires_at) <= Date.parse(when))) return { r: "expired" };
    if (h.status !== "open") return { r: "gone" };
    const rows = this.stillCenters(h);
    if (!rows.length) return { r: "used" };
    const tablet = h.kind === "tablet";
    Object.assign(h, {
      status: tablet ? "done" : "waiting",
      claimed_account: who.accountId,
      claimed_name_enc: tablet ? null : who.nameEnc,
      claimed_at: when,
      ...(tablet ? { confirmed_at: when } : {}),
    });
    const actor: CenterActor = { kind: "family" };
    if (tablet) return { r: "done", handed: { id: h.id, orgId: h.org_id, kind: h.kind, accountId: who.accountId, books: await this.handOver(h, rows, who.accountId, when, actor) } };
    this.write(h.org_id, actor, "handover_claimed", `handover:${h.id}`);
    return { r: "waiting", id: h.id, orgId: h.org_id };
  }

  async showUnasked(familyId: string) {
    const row = await this.row(familyId);
    return row?.custody === "family" && this.center.consentLog.findLast((c) => c.org_book_id === row.id)?.by === "handover";
  }

  async detach(familyId: string, accountId: string) {
    await this.center.ensureRow(familyId);
    const row = await this.row(familyId);
    if (!row || (row.custody !== "family" && row.custody !== "center") || this.deps.ownerOf(familyId) !== accountId) return null;
    this.center.detachDeleted(familyId);
    const f = this.deps.families().get(familyId);
    if (f && isKioskSource(f.source)) Object.assign(f, { source: "family", archive_consent: false });
    for (const t of this.deps.tablets()) if (t.org_id === row.org_id && t.family_id === familyId) t.family_id = null;
    this.write(row.org_id, { kind: "family" }, "book_detached", `book:${row.id}`);
    return { id: row.id, org_id: row.org_id, number: row.number };
  }

  // ---------------- ночные задания ----------------

  async sweep(now: string, remindBefore: string, endBefore: string): Promise<Swept> {
    const done: Swept = { expired: 0, ended: [], remind: [] };
    for (const h of this.center.handovers.values()) {
      if (h.status === "open" && h.expires_at <= now) {
        h.status = "expired";
        done.expired += 1;
      } else if (h.status === "waiting" && h.claimed_at! <= endBefore) {
        Object.assign(h, { status: "expired", claimed_name_enc: null });
        this.write(h.org_id, JOB, "handover_expired", `handover:${h.id}`);
        done.ended.push(stale(h));
      } else if (h.status === "waiting" && h.claimed_at! <= remindBefore && (await this.once(h.org_id, "handover_reminded", `handover:${h.id}`))) done.remind.push(stale(h));
    }
    return done;
  }

  async leavers() {
    return structuredClone([...this.center.orgs.values()].filter((o) => o.status === "leaving"));
  }
}

