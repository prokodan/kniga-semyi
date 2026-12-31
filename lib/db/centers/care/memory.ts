import "server-only";
// Ц8: числа, обращения и заявки на печать в памяти процесса — запуск без базы, тесты и e2e. Контракт — ./types.ts, двойник — ./sql.ts.
// Центры, книги, ссылки и журнал — те же, что у MemoryCenterStore.
import { movePrint } from "@/lib/centers/balance";
import type { Family, OrgPrintRow, OrgTicketRow, PrintStatus, Story, Storyteller, TicketStatus } from "@/lib/types";
import type { MemoryCenterStore } from "../memory";
import type { CenterActor } from "../types";
import { askedAt, onlyCounted, PRINT_NEXT, printPath, readyAt } from "./rules";
import {
  authorRef, ownTicket, printable,
  type BookMark, type CareStore, type CenterPrint, type CenterTicket, type NewMessage, type NewPrint, type NewTicket, type TeamPrint, type TeamTicket, type TicketMessage,
} from "./types";

export interface MemoryCareDeps {
  family(id: string): Family | null;
  tellers(): Iterable<Storyteller>;
  stories(): Iterable<Story>;
}

const now = () => new Date().toISOString();
const newest = <T extends { created_at: string }>(rows: T[]) => rows.reverse().sort((a, b) => b.created_at.localeCompare(a.created_at));

export class MemoryCareStore implements CareStore {
  printMap = new Map<string, OrgPrintRow>();
  ticketMap = new Map<string, OrgTicketRow>();
  messageRows: (TicketMessage & { ticket_id: string })[] = [];

  constructor(
    private center: MemoryCenterStore,
    private deps: MemoryCareDeps,
  ) {}

  private write(orgId: string, actor: CenterActor, action: string, ref: string) {
    this.center.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref, at: now() });
  }

  // ── числа ──

  async bookMarks(orgId: string): Promise<BookMark[]> {
    const live = new Set(await this.center.familyIds(orgId));
    const tellers = [...this.deps.tellers()].sort((a, b) => a.created_at.localeCompare(b.created_at));
    const stories = [...this.deps.stories()];
    const ready = (id: string) => readyAt(stories.filter((s) => s.family_id === id), tellers.find((t) => t.family_id === id)?.id ?? null);
    const rows = [...this.center.rows.values()].filter((r) => r.org_id === orgId);
    const demo = (id: string | null) => Boolean(id && this.deps.family(id)?.is_demo);
    const marks = rows
      .filter((r) => !demo(r.family_id))
      .map((r): BookMark => {
        const community = onlyCounted(r);
        return {
          createdAt: r.created_at,
          readyAt: r.family_id && live.has(r.family_id) && !community ? ready(r.family_id) : null,
          handedAt: community ? null : r.handed_at,
          gone: r.custody === "detached" || !r.family_id,
          community,
        };
      });
    for (const id of live)
      if (!rows.some((r) => r.family_id === id) && !demo(id)) marks.push({ createdAt: this.deps.family(id)!.created_at, readyAt: ready(id), handedAt: null, gone: false, community: false });
    return marks;
  }

  async giftMarks(orgId: string) {
    return [...this.center.links.values()].filter((l) => l.org_id === orgId && l.kind === "gift" && l.status !== "revoked").map((l) => ({ createdAt: l.created_at, startedAt: l.started_at }));
  }

  // ── печать ──

  private print(p: OrgPrintRow): CenterPrint {
    return { ...structuredClone(p), bookNumber: this.center.rows.get(p.org_book_id)!.number };
  }

  async prints(orgId: string) {
    return newest([...this.printMap.values()].filter((p) => p.org_id === orgId)).map((p) => this.print(p));
  }

  async createPrint(orgId: string, p: NewPrint, actor: CenterActor) {
    const org = this.center.orgs.get(orgId);
    if (org?.status !== "active") return "closed" as const;
    const before = this.printMap.get(p.id);
    if (before) return before.org_id === orgId ? ("ok" as const) : ("gone" as const);
    const book = this.center.rows.get(p.bookId);
    if (!book || book.org_id !== orgId || !printable(book)) return "gone" as const;
    if (org.billing !== "free" && !(await movePrint(this.center.ledger, orgId, "hold", { printId: p.id, bookId: book.id, n: p.copies }, actor))) return "empty" as const;
    const at = now();
    this.printMap.set(p.id, { id: p.id, org_id: orgId, org_book_id: book.id, copies: p.copies, delivery_enc: p.deliveryEnc, status: "new", created_by: p.by, created_at: at, changed_at: at });
    this.write(orgId, actor, "print_ordered", `print:${p.id}`);
    return "ok" as const;
  }

  async cancelPrint(orgId: string, id: string, actor: CenterActor) {
    if (this.printMap.get(id)?.org_id !== orgId) return "gone" as const;
    return (await this.movePrintTo(id, "cancelled", actor)) === "ok" ? ("ok" as const) : ("late" as const);
  }

  // ── обращения ──

  private view(t: OrgTicketRow): TeamTicket {
    const org = this.center.orgs.get(t.org_id)!;
    const book = t.org_book_id ? this.center.rows.get(t.org_book_id) : undefined;
    return { ...structuredClone(t), bookNumber: book?.number ?? null, askedAt: askedAt(this.messageRows.filter((m) => m.ticket_id === t.id), t.created_at), orgName: org.name, orgStatus: org.status };
  }

  private own(t: OrgTicketRow): CenterTicket {
    return ownTicket(this.view(t));
  }

  private find(orgId: string, id: string, pay: boolean): OrgTicketRow | null {
    const t = this.ticketMap.get(id);
    return t && t.org_id === orgId && (pay || t.topic !== "pay") ? t : null;
  }

  private messages(id: string): TicketMessage[] {
    return this.messageRows.filter((m) => m.ticket_id === id).map((m) => ({ id: m.id, author: m.author, author_ref: m.author_ref, body_enc: m.body_enc, at: m.at }));
  }

  private say(id: string, author: "center" | "team", m: NewMessage, actor: CenterActor): boolean {
    if (this.messageRows.some((x) => x.id === m.id)) return false;
    this.messageRows.push({ id: m.id, ticket_id: id, author, author_ref: authorRef(actor), body_enc: m.bodyEnc, at: now() });
    return true;
  }

  async tickets(orgId: string, pay: boolean) {
    return newest([...this.ticketMap.values()].filter((t) => this.find(orgId, t.id, pay))).map((t) => this.own(t));
  }

  async ticket(orgId: string, id: string, pay: boolean) {
    const t = this.find(orgId, id, pay);
    return t ? { ticket: this.own(t), messages: this.messages(id) } : null;
  }

  async createTicket(orgId: string, t: NewTicket, actor: CenterActor) {
    if (!this.center.orgs.has(orgId)) return null;
    const before = this.ticketMap.get(t.id);
    if (before) return before.org_id === orgId ? { number: before.number, made: false } : null;
    const book = [...this.center.rows.values()].find((b) => b.org_id === orgId && b.number === t.bookNumber);
    const row: OrgTicketRow = { id: t.id, org_id: orgId, number: this.ticketMap.size + 1, topic: t.topic, status: "new", org_book_id: book?.id ?? null, created_by: t.by, created_at: now(), answered_at: null, closed_at: null };
    this.ticketMap.set(row.id, row);
    this.say(row.id, "center", t.message, actor);
    this.write(orgId, actor, "ticket_created", `ticket:${row.id}`);
    return { number: row.number, made: true };
  }

  async reply(orgId: string, id: string, m: NewMessage, pay: boolean, actor: CenterActor) {
    const t = this.find(orgId, id, pay);
    if (!t) return null;
    const made = this.say(id, "center", m, actor);
    if (made) {
      Object.assign(t, { status: "new", closed_at: null });
      this.write(orgId, actor, "ticket_replied", `ticket:${id}`);
    }
    return { number: t.number, made };
  }

  async close(orgId: string, id: string, pay: boolean, actor: CenterActor) {
    return this.find(orgId, id, pay) ? this.teamClose(id, actor) : false;
  }

  // ── команда ──

  async teamPrints(status: PrintStatus | null, limit: number): Promise<TeamPrint[]> {
    return newest([...this.printMap.values()].filter((p) => !status || p.status === status))
      .slice(0, limit)
      .map((p) => {
        const org = this.center.orgs.get(p.org_id)!;
        return { ...this.print(p), orgName: org.name, bookGone: !printable(this.center.rows.get(p.org_book_id)!), free: org.billing === "free" };
      });
  }

  async teamPrint(id: string) {
    return (await this.teamPrints(null, Infinity)).find((p) => p.id === id) ?? null;
  }

  async movePrintTo(id: string, to: PrintStatus, actor: CenterActor) {
    const p = this.printMap.get(id);
    if (!p) return "gone" as const;
    if (!PRINT_NEXT[p.status].includes(to)) return "bad" as const;
    if (to === "printing" && !printable(this.center.rows.get(p.org_book_id)!)) return "no_book" as const;
    const kind = to === "printing" ? "spend" : to === "cancelled" ? "release" : null;
    if (kind && this.center.ledger.log.some((m) => m.idem === `hold:print:${id}`)) {
      if (!(await movePrint(this.center.ledger, p.org_id, kind, { printId: id, bookId: p.org_book_id, n: p.copies }, actor))) throw new Error("печать: журнал и остаток разошлись");
    }
    Object.assign(p, { status: to, changed_at: now(), ...(to === "handed" || to === "cancelled" ? { delivery_enc: "" } : {}) });
    this.write(p.org_id, actor, `print_${to}`, `print:${id}`);
    return "ok" as const;
  }

  /** П6: двойник followPrint из ./sql.ts — заявка идёт за заказом печати. */
  async followPrint(id: string, to: PrintStatus, actor: CenterActor): Promise<boolean> {
    const p = this.printMap.get(id);
    if (!p) return to !== "printing";
    const path = printPath(p.status, to);
    if (!path) return false;
    for (const next of path) if ((await this.movePrintTo(id, next, actor)) !== "ok") return false;
    return true;
  }

  async teamTickets(status: TicketStatus | null, limit: number) {
    return newest([...this.ticketMap.values()].filter((t) => !status || t.status === status)).slice(0, limit).map((t) => this.view(t));
  }

  async teamTicket(id: string) {
    const t = this.ticketMap.get(id);
    return t ? { ticket: this.view(t), messages: this.messages(id) } : null;
  }

  async teamReply(id: string, m: NewMessage, actor: CenterActor) {
    const t = this.ticketMap.get(id);
    if (!t) return null;
    const made = this.say(id, "team", m, actor);
    if (made) {
      Object.assign(t, { status: "answered", answered_at: now(), closed_at: null });
      this.write(t.org_id, actor, "ticket_answered", `ticket:${id}`);
    }
    return { ticket: this.view(t), made };
  }

  async teamClose(id: string, actor: CenterActor) {
    const t = this.ticketMap.get(id);
    if (!t || t.status === "closed") return false;
    Object.assign(t, { status: "closed", closed_at: now() });
    this.write(t.org_id, actor, "ticket_closed", `ticket:${id}`);
    return true;
  }
}
