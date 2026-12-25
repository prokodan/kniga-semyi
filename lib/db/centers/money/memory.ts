import "server-only";
// Ц7: прайс, баланс, счета и ссылки в памяти процесса — запуск без базы, тесты и e2e. Контракт — ./types.ts, двойник — ./sql.ts.
// Центры, книги, ссылки, счета и журнал — те же, что у MemoryCenterStore.
import { addPurchased, adjust, giftHeld, holdBook, holdGift, releaseBook, releaseGift, spendBook, takeUnit } from "@/lib/centers/balance";
import { AKNC } from "@/lib/centers/ids";
import type { BookLedger } from "@/lib/centers/print-add";
import { CENTER } from "@/lib/centers/settings";
import { unitsOf } from "@/lib/centers/units";
import type { InvoiceStatus, OrgBookRow, OrgInvoiceRow, OrgLinkRow } from "@/lib/types";
import type { MemoryFamilyStore } from "../../access";
import type { NewFamily } from "../../family/types";
import type { MemoryCenterStore } from "../memory";
import type { CenterActor } from "../types";
import { EXAMPLE_PRICES, type PriceSeed } from "./example-prices";
import { bestPrices, countMismatches } from "./sums";
import { daysAgo, giftRevocable, UUID, type Adjust, type Charged, type ExtraResult, type MoneyStore, type NewExtra, type NewInvoice, type NewLink } from "./types";

const JOB: CenterActor = { kind: "job", ref: null };
const at = () => new Date().toISOString();

export interface MemoryMoneyDeps {
  /** Когда у книги появилась первая готовая глава */
  firstChapter(familyId: string): Promise<string | null>;
  grant(familyId: string, sku?: string): Promise<void>;
  /** Есть ли у семьи действующее право */
  has(familyId: string, sku: string): Promise<boolean>;
  /** Снять право книги от центра */
  revoke(familyId: string): Promise<void>;
  linkOrg(familyId: string, orgRef: string): Promise<void>;
  families(): Pick<MemoryFamilyStore, "createFamily" | "families" | "storytellers">;
}

export class MemoryMoneyStore implements MoneyStore {
  priceRows: PriceSeed[] = [...EXAMPLE_PRICES];
  /** книга → ссылка общины */
  community = new Map<string, string>();

  constructor(
    private center: Pick<MemoryCenterStore, "orgs" | "events" | "rows" | "ledger" | "links" | "invoices" | "book" | "chargeFamily" | "openExtras">,
    private deps: MemoryMoneyDeps,
  ) {}

  private write(orgId: string, actor: CenterActor, action: string, ref: string | null) {
    this.center.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref, at: at() });
  }

  private active(orgId: string) {
    const org = this.center.orgs.get(orgId);
    return org?.status === "active" ? org : null;
  }

  async prices(orgId: string) {
    return this.center.orgs.has(orgId) ? bestPrices(this.priceRows, orgId) : [];
  }

  async balance(orgId: string) {
    return structuredClone([...this.center.ledger.rows.values()].filter((r) => r.org_id === orgId));
  }

  async spent(orgId: string) {
    return this.center.ledger.log.filter((m) => m.org_id === orgId && m.unit === "book" && m.kind === "spend").length;
  }

  async history(orgId: string, limit: number) {
    return structuredClone(this.center.ledger.log.filter((m) => m.org_id === orgId).reverse().slice(0, limit));
  }

  async bookLedger(orgId: string, bookId: string): Promise<BookLedger> {
    const moves = this.center.ledger.log.filter((m) => m.org_id === orgId && m.unit === "book");
    const ids = new Set(moves.map((m) => m.invoice_id));
    return structuredClone({
      moves,
      links: [...this.center.links.values()].filter((l) => l.org_id === orgId && l.org_book_id === bookId).map((l) => l.id),
      invoices: Object.fromEntries([...this.center.invoices.values()].filter((i) => i.org_id === orgId && ids.has(i.id)).map((i) => [i.id, i.lines])),
    });
  }

  // ── счета ──

  private invoiceRow({ idem: _, ...row }: OrgInvoiceRow & { idem: string }): OrgInvoiceRow {
    return structuredClone(row);
  }

  async invoices(orgId: string) {
    return [...this.center.invoices.values()].filter((i) => i.org_id === orgId).sort((a, b) => b.number - a.number).map((i) => this.invoiceRow(i));
  }

  async invoice(orgId: string, id: string) {
    const row = this.center.invoices.get(id);
    return row && row.org_id === orgId ? this.invoiceRow(row) : null;
  }

  async createInvoice(orgId: string, i: NewInvoice, actor: CenterActor) {
    if (!this.active(orgId)) return null;
    const forBook = i.lines.find((l) => l.bookId)?.bookId;
    const has = forBook && [...this.center.invoices.values()].find((x) => x.org_id === orgId && x.status !== "cancelled" && x.lines.some((l) => l.bookId === forBook));
    if (has) return { ...this.invoiceRow(has), repeat: true as const };
    const before = [...this.center.invoices.values()].find((x) => x.idem === i.idem);
    if (before) return before.org_id === orgId ? { ...this.invoiceRow(before), repeat: true as const } : null;
    const row = {
      id: crypto.randomUUID(),
      org_id: orgId,
      number: this.center.invoices.size + 1,
      lines: structuredClone(i.lines),
      total_kzt: i.totalKzt,
      status: "issued" as const,
      demo: i.demo,
      created_by: i.by,
      created_at: at(),
      paid_by: null,
      paid_at: null,
      cancelled_at: null,
      idem: i.idem,
    };
    this.center.invoices.set(row.id, row);
    this.write(orgId, actor, "invoice_created", `invoice:${row.id}`);
    return this.invoiceRow(row);
  }

  async cancelInvoice(orgId: string, id: string, actor: CenterActor) {
    const row = this.center.invoices.get(id);
    if (!row || row.org_id !== orgId || row.status !== "issued") return false;
    Object.assign(row, { status: "cancelled", cancelled_at: at() });
    this.write(orgId, actor, "invoice_cancelled", `invoice:${id}`);
    return true;
  }

  // ── ссылки ──

  private linkRow({ token_hmac: _, ...row }: OrgLinkRow & { token_hmac: string }): OrgLinkRow {
    return structuredClone(row);
  }

  async links(orgId: string) {
    return [...this.center.links.values()]
      .filter((l) => l.org_id === orgId)
      .reverse()
      .map((l) => {
        const book = this.center.rows.get(l.org_book_id ?? "");
        return { ...this.linkRow(l), bookNumber: book?.number ?? null, revocable: giftRevocable(l, Boolean(book && (book.first_chapter_at || this.center.chargeFamily.has(book.id)))) };
      });
  }

  private addLink(orgId: string, kind: OrgLinkRow["kind"], i: NewLink, recipient: string | null) {
    this.center.links.set(i.id, {
      id: i.id, org_id: orgId, kind, token_hmac: i.tokenHmac, recipient_enc: recipient, status: "created", org_book_id: null, created_by: i.by,
      created_at: at(), opened_at: null, started_at: null, spent_at: null, revoked_at: null,
    });
  }

  async createGift(orgId: string, i: NewLink & { recipientEnc: string }, actor: CenterActor) {
    const org = this.active(orgId);
    const before = this.center.links.get(i.id);
    if (!org || !UUID.test(i.id) || (before && before.org_id !== orgId)) return "closed" as const;
    if (before) return "ok" as const;
    if (!(await holdGift(this.center.ledger, org, i.id, actor))) return "empty" as const;
    this.addLink(orgId, "gift", i, i.recipientEnc);
    this.write(orgId, actor, "gift_created", `link:${i.id}`);
    return "ok" as const;
  }

  async revokeGift(orgId: string, id: string, actor: CenterActor) {
    const link = this.center.links.get(id);
    if (!link || link.org_id !== orgId || link.kind !== "gift" || link.status === "revoked") return "gone" as const;
    if (link.status === "spent") return "started" as const;
    if (link.status === "started") {
      const book = this.center.rows.get(link.org_book_id ?? "");
      if (!link.started_at || link.started_at > daysAgo(CENTER.releaseGiftDays)) return "started" as const;
      if (book && this.center.chargeFamily.has(book.id)) return "started" as const; // семья отвязала книгу: право у неё
      if (book?.first_chapter_at || (book?.family_id && (await this.deps.firstChapter(book.family_id)))) return "started" as const;
      if (book) book.paid = "none";
      if (book?.family_id) await this.deps.revoke(book.family_id);
    }
    Object.assign(link, { status: "revoked", revoked_at: at() });
    await releaseGift(this.center.ledger, orgId, id, actor, link.org_book_id);
    this.write(orgId, actor, "gift_revoked", `link:${id}`);
    return "ok" as const;
  }

  private liveCommunity(orgId: string) {
    return [...this.center.links.values()].find((l) => l.org_id === orgId && l.kind === "community" && !l.revoked_at);
  }

  async newCommunity(orgId: string, i: NewLink, actor: CenterActor) {
    const before = this.center.links.get(i.id);
    if (!this.active(orgId) || !UUID.test(i.id) || (before && before.org_id !== orgId)) return "closed" as const;
    if (before) return "ok" as const;
    const live = this.liveCommunity(orgId);
    if (live) Object.assign(live, { status: "revoked", revoked_at: at() });
    this.addLink(orgId, "community", i, null);
    this.write(orgId, actor, "community_created", `link:${i.id}`);
    return "ok" as const;
  }

  async closeCommunity(orgId: string, actor: CenterActor) {
    const live = this.liveCommunity(orgId);
    if (!live) return false;
    Object.assign(live, { status: "revoked", revoked_at: at() });
    this.write(orgId, actor, "community_closed", `link:${live.id}`);
    return true;
  }

  async communityBooks(orgId: string) {
    return [...this.community.values()].filter((l) => this.center.links.get(l)?.org_id === orgId).length;
  }

  // ── отложенные книги ──

  private async stale(orgId: string, before: string): Promise<OrgBookRow[]> {
    const rows = [...this.center.rows.values()].filter((b) => b.org_id === orgId && b.paid === "held" && b.custody === "center" && b.family_id && !b.first_chapter_at && b.created_at < before);
    const ready = await Promise.all(rows.map((b) => this.deps.firstChapter(b.family_id!)));
    return rows.filter((_, i) => !ready[i]).sort((a, b) => a.number - b.number);
  }

  async waiting(orgId: string, before: string) {
    return (await this.stale(orgId, before)).map((b) => ({ id: b.id, number: b.number, created_at: b.created_at }));
  }

  async releaseBook(orgId: string, bookId: string, before: string, actor: CenterActor) {
    const row = (await this.stale(orgId, before)).find((b) => b.id === bookId);
    if (!row) return false;
    row.paid = "none";
    await releaseBook(this.center.ledger, orgId, bookId, actor);
    await this.deps.revoke(row.family_id!);
    this.write(orgId, actor, "book_released", `book:${bookId}`);
    return true;
  }

  async adjust(orgId: string, i: Adjust, actor: CenterActor) {
    if (this.center.orgs.get(orgId)?.billing !== "balance" || !UUID.test(i.id) || !(await adjust(this.center.ledger, orgId, i, actor))) return false;
    this.write(orgId, actor, "balance_adjusted", null);
    return true;
  }

  async startBalance(orgId: string, i: { n: number; reason: string }, actor: CenterActor) {
    const org = orgId === AKNC ? this.active(orgId) : null;
    if (!org) return "gone" as const;
    if (org.billing === "balance") return "already" as const;
    org.billing = "balance"; // до первого await: второе нажатие уже видит баланс
    await adjust(this.center.ledger, orgId, { id: `start:${orgId}`, kind: "grant", unit: "book", ...i }, actor);
    this.center.openExtras();
    this.write(orgId, actor, "balance_started", null);
    return "ok" as const;
  }

  /** Два вызова сразу идут по одному, как под замком строки центра в базе. */
  private extras: Promise<unknown> = Promise.resolve();
  takeExtra(orgId: string, i: NewExtra, actor: CenterActor): Promise<ExtraResult> {
    const run = async (): Promise<ExtraResult> => {
      const book = this.active(orgId) ? await this.center.book(orgId, i.familyId) : null;
      if (!book || book.custody !== "center") return "closed";
      if (await this.deps.has(i.familyId, i.sku)) return "repeated";
      if (!(await takeUnit(this.center.ledger, orgId, { unit: i.unit, bookId: book.id, lang: i.lang }, actor))) return "empty";
      await this.deps.grant(i.familyId, i.sku);
      this.write(orgId, actor, "extra_taken", `book:${book.id}`);
      return "ok";
    };
    const done = this.extras.then(run);
    this.extras = done.catch(() => undefined);
    return done;
  }

  // ── по ключу ссылки или книги ──

  async linkByHash(tokenHmac: string) {
    const l = [...this.center.links.values()].find((x) => x.token_hmac === tokenHmac);
    const org = l && this.center.orgs.get(l.org_id);
    return l && org ? { ...this.linkRow(l), orgName: org.name, orgStatus: org.status } : null;
  }

  async markOpened(linkId: string) {
    const l = this.center.links.get(linkId);
    if (l?.status === "created") Object.assign(l, { status: "opened", opened_at: at() });
  }

  async startCommunity(linkId: string, orgRef: string, input: NewFamily) {
    const store = this.deps.families();
    const made = await store.createFamily(input);
    try {
      if (!this.center.links.has(linkId)) throw new Error("ссылки общины нет");
      await this.deps.linkOrg(made.family.id, orgRef);
      this.community.set(made.family.id, linkId);
    } catch (e) {
      store.storytellers.delete(made.storyteller.id);
      store.families.delete(made.family.id);
      throw e;
    }
    return made;
  }

  async communityOf(familyId: string) {
    const org = this.center.orgs.get(this.center.links.get(this.community.get(familyId) ?? "")?.org_id ?? "");
    return org ? { orgId: org.id, name: org.name } : null;
  }

  // ── команда и задания ──

  async teamInvoices(status: InvoiceStatus | null, limit: number) {
    return [...this.center.invoices.values()]
      .filter((i) => !status || i.status === status)
      .sort((a, b) => b.number - a.number)
      .slice(0, limit)
      .map((i) => ({ ...this.invoiceRow(i), orgName: this.center.orgs.get(i.org_id)?.name ?? "" }));
  }

  async teamInvoice(id: string) {
    return (await this.teamInvoices(null, Infinity)).find((i) => i.id === id) ?? null;
  }

  async payInvoice(id: string, staffId: string | null, actor: CenterActor) {
    const row = this.center.invoices.get(id);
    if (!row) return "gone" as const;
    if (row.status !== "issued") return row.status === "paid" ? ("already" as const) : ("cancelled" as const);
    Object.assign(row, { status: "paid", paid_at: at(), paid_by: staffId });
    await addPurchased(this.center.ledger, row.org_id, id, unitsOf(row.lines), actor);
    this.write(row.org_id, actor, "invoice_paid", `invoice:${id}`);
    return "ok" as const;
  }

  /** Два запуска сразу идут по одному, как под замком строки книги в базе. */
  private charging: Promise<unknown> = Promise.resolve();
  charge(limit: number): Promise<Charged> {
    const done = this.charging.then(() => this.chargeAll(limit));
    this.charging = done.catch(() => undefined);
    return done;
  }

  private async chargeAll(limit: number): Promise<Charged> {
    const done: Charged = { spent: 0, again: 0, returned: 0, failed: 0 };
    const l = this.center.ledger;
    for (const book of [...this.center.rows.values()].filter((b) => !b.first_chapter_at).slice(0, limit)) {
      const familyId = book.family_id ?? this.center.chargeFamily.get(book.id);
      const chapter = familyId ? await this.deps.firstChapter(familyId) : null;
      if (familyId ? !chapter : book.paid !== "held") continue;
      let did: "spent" | "again" | null = book.paid === "held" ? "spent" : null;
      if (book.paid === "none" && book.origin !== "gift" && (await l.turns(book.org_id, { bookId: book.id })).releases > 0) {
        const again = await holdBook(l, this.center.orgs.get(book.org_id)!, book.id, JOB);
        if (!again) continue;
        if (again === "held") did = "again";
        if (!(await this.deps.has(familyId!, CENTER.bookSku))) await this.deps.grant(familyId!);
      }
      if (did) {
        const link = [...this.center.links.values()].find((x) => x.org_book_id === book.id && x.status === "started");
        await spendBook(l, book.org_id, book.id, link?.id ?? null, JOB);
        book.paid = "spent";
        if (link) Object.assign(link, { status: "spent", spent_at: at() });
        this.write(book.org_id, JOB, "book_spent", `book:${book.id}`);
        done[did] += 1;
      }
      book.first_chapter_at = chapter;
      this.center.chargeFamily.delete(book.id);
    }
    for (const g of [...this.center.links.values()].filter((x) => x.kind === "gift" && x.status === "revoked")) {
      if (!(await giftHeld(l, g.org_id, g.id))) continue;
      await releaseGift(l, g.org_id, g.id, JOB, g.org_book_id);
      done.returned += 1;
    }
    for (const book of this.center.rows.values()) {
      const since = book.detached_at ?? book.handed_at;
      const familyId = book.family_id ?? this.center.chargeFamily.get(book.id);
      if (book.paid !== "held" || book.origin === "gift" || !["family", "detached"].includes(book.custody) || !since || since > daysAgo(CENTER.releaseFamilyDays)) continue;
      if (!familyId || (await this.deps.firstChapter(familyId))) continue;
      book.paid = "none";
      await releaseBook(l, book.org_id, book.id, JOB);
      this.write(book.org_id, JOB, "book_released", `book:${book.id}`);
      done.returned += 1;
    }
    return done;
  }

  async lowBalances() {
    const low = [...this.center.ledger.rows.values()].filter((r) => {
      const org = this.active(r.org_id);
      return r.unit === "book" && r.available <= CENTER.lowBalance && !r.warned_at && org?.billing === "balance";
    });
    for (const r of low) r.warned_at = at();
    return low.map((r) => ({ orgId: r.org_id, available: r.available }));
  }

  async mismatches() {
    const sums = new Map<string, { org_id: string; unit: string; available: number; held: number }>();
    for (const m of this.center.ledger.log) {
      const s = sums.get(`${m.org_id}:${m.unit}`) ?? { org_id: m.org_id, unit: m.unit, available: 0, held: 0 };
      sums.set(`${m.org_id}:${m.unit}`, { ...s, available: s.available + m.d_available, held: s.held + m.d_held });
    }
    return countMismatches([...this.center.ledger.rows.values()], [...sums.values()]);
  }
}
