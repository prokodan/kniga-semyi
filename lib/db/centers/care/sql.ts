import "server-only";
// Ц8: числа, обращения и заявки на печать на Kysely. Контракт — ./types.ts, двойник в памяти — ./memory.ts.
// Порядок замков: orgs → org_prints → org_books → org_balance. Остаток меняет только lib/centers/balance.ts.
import { movePrint, sqlLedger } from "@/lib/centers/balance";
import { isOrgId } from "@/lib/centers/ids";
import type { OrgStatus, PrintStatus, TicketStatus } from "@/lib/types";
import { withTx, type DbOrTx, type Tx } from "../../sql/core";
import { ofCenter } from "../query";
import { writeEvent } from "../sql";
import type { CenterActor } from "../types";
import { askedAt, onlyCounted, PRINT_NEXT, printPath, readyAt, type DatedStory } from "./rules";
import {
  authorRef, ownTicket, MESSAGE_COLS, PRINT_COLS, printable, TICKET_COLS, UUID,
  type BookMark, type CareStore, type CenterPrint, type NewMessage, type NewPrint, type NewTicket, type TeamPrint, type TeamTicket, type TicketMessage,
} from "./types";

const now = () => new Date().toISOString();
const LIST = 300;

const teamPrintOf = ({ billing, family_id, custody, ...r }: { billing: string; family_id: string | null; custody: string }): TeamPrint => ({ ...(r as unknown as TeamPrint), bookGone: !printable({ custody, family_id }), free: billing === "free" });

export class SqlCareStore implements CareStore {
  constructor(private db: DbOrTx) {}

  // ── числа ──

  async bookMarks(orgId: string): Promise<BookMark[]> {
    if (!isOrgId(orgId)) return [];
    // id семьи нужен только здесь, чтобы собрать даты; наружу он не выходит. Примеры (is_demo) в отчёт не попадают.
    const own = () => this.db.selectFrom("families").where((eb) => ofCenter(eb, orgId, true)).where("families.is_demo", "=", false);
    const ids = () => own().select("families.id");
    const [families, rows, tellers, stories] = await Promise.all([
      own().select(["families.id", "families.created_at"]).execute(),
      this.db
        .selectFrom("org_books")
        .leftJoin("families", "families.id", "org_books.family_id")
        .select(["org_books.family_id", "org_books.custody", "org_books.origin", "org_books.show_staff", "org_books.show_screen", "org_books.created_at", "org_books.handed_at", "families.is_demo", "families.moved_to"])
        .where("org_books.org_id", "=", orgId)
        .execute(),
      this.db.selectFrom("storytellers").select(["id", "family_id"]).where("family_id", "in", ids()).orderBy("created_at").orderBy("id").execute(),
      this.db.selectFrom("stories").select(["family_id", "storyteller_id", "question_id", "block", "status", "parent_story_id", "created_at"]).where("family_id", "in", ids()).execute(),
    ]);
    const tellerOf = new Map<string, string>();
    for (const t of tellers) if (!tellerOf.has(t.family_id)) tellerOf.set(t.family_id, t.id);
    const storiesOf = new Map<string, DatedStory[]>();
    for (const s of stories as unknown as (DatedStory & { family_id: string })[]) storiesOf.set(s.family_id, [...(storiesOf.get(s.family_id) ?? []), s]);
    const live = new Map(families.map((f) => [f.id, f]));
    const ready = (familyId: string) => readyAt(storiesOf.get(familyId) ?? [], tellerOf.get(familyId) ?? null);
    const seen = new Set<string>();
    const marks = rows
      .filter((r) => !r.is_demo)
      .map((r): BookMark => {
        const mine = r.family_id !== null && live.has(r.family_id);
        if (r.family_id) seen.add(r.family_id);
        const community = onlyCounted(r);
        return {
          createdAt: r.created_at,
          readyAt: mine && !community ? ready(r.family_id!) : null,
          handedAt: community ? null : r.handed_at,
          gone: r.custody === "detached" || !r.family_id || r.moved_to !== null, // уехала в другой регион — как после чистки
          community,
        };
      });
    // старые книги АКНЦ без строки (§3.5)
    for (const f of families) if (!seen.has(f.id)) marks.push({ createdAt: f.created_at, readyAt: ready(f.id), handedAt: null, gone: false, community: false });
    return marks;
  }

  async giftMarks(orgId: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db.selectFrom("org_links").select(["created_at", "started_at"]).where("org_id", "=", orgId).where("kind", "=", "gift").where("status", "<>", "revoked").execute();
    return rows.map((r) => ({ createdAt: r.created_at, startedAt: r.started_at }));
  }

  // ── печать ──

  private printRows() {
    return this.db
      .selectFrom("org_prints")
      .innerJoin("org_books", "org_books.id", "org_prints.org_book_id")
      .select(PRINT_COLS.map((c) => `org_prints.${c}` as const))
      .select("org_books.number as bookNumber")
      .orderBy("org_prints.created_at", "desc");
  }

  async prints(orgId: string) {
    if (!isOrgId(orgId)) return [];
    return (await this.printRows().where("org_prints.org_id", "=", orgId).limit(LIST).execute()) as CenterPrint[];
  }

  async createPrint(orgId: string, p: NewPrint, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(p.id) || !UUID.test(p.bookId)) return "gone" as const;
    class Empty extends Error {}
    try {
      return await withTx(this.db, async (tx) => {
        const org = await tx.selectFrom("orgs").select(["status", "billing"]).where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
        if (org?.status !== "active") return "closed" as const;
        const book = await tx.selectFrom("org_books").select(["id", "custody", "family_id"]).where("id", "=", p.bookId).where("org_id", "=", orgId).forUpdate().executeTakeFirst();
        const before = await tx.selectFrom("org_prints").select("org_id").where("id", "=", p.id).executeTakeFirst();
        if (before) return before.org_id === orgId ? ("ok" as const) : ("gone" as const);
        if (!book || !printable(book)) return "gone" as const;
        await tx.insertInto("org_prints").values({ id: p.id, org_id: orgId, org_book_id: book.id, copies: p.copies, delivery_enc: p.deliveryEnc, created_by: p.by }).execute();
        if (org.billing !== "free" && !(await movePrint(sqlLedger(tx), orgId, "hold", { printId: p.id, bookId: book.id, n: p.copies }, actor))) throw new Empty();
        await writeEvent(tx, orgId, actor, "print_ordered", `print:${p.id}`);
        return "ok" as const;
      });
    } catch (e) {
      if (e instanceof Empty) return "empty" as const;
      throw e;
    }
  }

  async cancelPrint(orgId: string, id: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return "gone" as const;
    return withTx(this.db, async (tx) => {
      const r = await step(tx, id, "cancelled", actor, orgId);
      return r === "ok" ? ("ok" as const) : r === "gone" ? ("gone" as const) : ("late" as const);
    });
  }

  // ── обращения ──

  private ticketRows() {
    return this.db
      .selectFrom("org_tickets")
      .innerJoin("orgs", "orgs.id", "org_tickets.org_id")
      .leftJoin("org_books", "org_books.id", "org_tickets.org_book_id")
      .select(TICKET_COLS.map((c) => `org_tickets.${c}` as const))
      .select(["org_books.number as bookNumber", "orgs.name as orgName", "orgs.status as orgStatus"])
      .orderBy("org_tickets.created_at", "desc");
  }

  /** Дописать «ждёт с …» — по датам сообщений, без текстов. */
  private async dated(rows: Awaited<ReturnType<ReturnType<SqlCareStore["ticketRows"]>["execute"]>>): Promise<TeamTicket[]> {
    if (!rows.length) return [];
    const marks = await this.db.selectFrom("org_ticket_messages").select(["ticket_id", "author", "at"]).where("ticket_id", "in", rows.map((r) => r.id)).execute();
    return rows.map((r) => ({
      ...(r as unknown as TeamTicket),
      number: Number(r.number),
      orgStatus: r.orgStatus as OrgStatus,
      askedAt: askedAt(marks.filter((m) => m.ticket_id === r.id), r.created_at),
    }));
  }

  private async messages(ticketId: string) {
    return (await this.db.selectFrom("org_ticket_messages").select(MESSAGE_COLS).where("ticket_id", "=", ticketId).orderBy("at").orderBy("id").execute()) as TicketMessage[];
  }

  async tickets(orgId: string, pay: boolean) {
    if (!isOrgId(orgId)) return [];
    const q = this.ticketRows().where("org_tickets.org_id", "=", orgId);
    return (await this.dated(await (pay ? q : q.where("org_tickets.topic", "<>", "pay")).limit(LIST).execute())).map(ownTicket);
  }

  async ticket(orgId: string, id: string, pay: boolean) {
    if (!isOrgId(orgId) || !UUID.test(id)) return null;
    const [t] = await this.dated(await this.ticketRows().where("org_tickets.org_id", "=", orgId).where("org_tickets.id", "=", id).execute());
    return t && (pay || t.topic !== "pay") ? { ticket: ownTicket(t), messages: await this.messages(id) } : null;
  }

  async createTicket(orgId: string, t: NewTicket, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(t.id)) return null;
    return withTx(this.db, async (tx) => {
      const book = t.bookNumber === null ? undefined : await tx.selectFrom("org_books").select("id").where("org_id", "=", orgId).where("number", "=", t.bookNumber).executeTakeFirst();
      const made = await tx
        .insertInto("org_tickets")
        .values({ id: t.id, org_id: orgId, topic: t.topic, org_book_id: book?.id ?? null, created_by: t.by })
        .onConflict((oc) => oc.column("id").doNothing())
        .returning("number")
        .executeTakeFirst();
      if (!made) {
        const before = await tx.selectFrom("org_tickets").select("number").where("id", "=", t.id).where("org_id", "=", orgId).executeTakeFirst();
        return before ? { number: Number(before.number), made: false } : null;
      }
      await say(tx, t.id, "center", t.message, actor);
      await writeEvent(tx, orgId, actor, "ticket_created", `ticket:${t.id}`);
      return { number: Number(made.number), made: true };
    });
  }

  async reply(orgId: string, id: string, m: NewMessage, pay: boolean, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id) || !UUID.test(m.id)) return null;
    return withTx(this.db, async (tx) => {
      const t = await tx.selectFrom("org_tickets").select(["id", "number", "topic"]).where("id", "=", id).where("org_id", "=", orgId).forUpdate().executeTakeFirst();
      if (!t || (!pay && t.topic === "pay")) return null;
      const made = await say(tx, id, "center", m, actor);
      if (made) {
        await tx.updateTable("org_tickets").set({ status: "new", closed_at: null }).where("id", "=", id).execute();
        await writeEvent(tx, orgId, actor, "ticket_replied", `ticket:${id}`);
      }
      return { number: Number(t.number), made };
    });
  }

  async close(orgId: string, id: string, pay: boolean, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return false;
    return withTx(this.db, (tx) => shut(tx, id, actor, { orgId, pay }));
  }

  // ── команда ──

  private teamPrintRows() {
    return this.printRows()
      .innerJoin("orgs", "orgs.id", "org_prints.org_id")
      .select(["orgs.name as orgName", "orgs.billing", "org_books.family_id", "org_books.custody"]);
  }

  async teamPrints(status: PrintStatus | null, limit: number) {
    const q = this.teamPrintRows();
    return (await (status ? q.where("org_prints.status", "=", status) : q).limit(limit).execute()).map(teamPrintOf);
  }

  async teamPrint(id: string) {
    const r = UUID.test(id) ? await this.teamPrintRows().where("org_prints.id", "=", id).executeTakeFirst() : null;
    return r ? teamPrintOf(r) : null;
  }

  async movePrintTo(id: string, to: PrintStatus, actor: CenterActor) {
    if (!UUID.test(id)) return "gone" as const;
    return withTx(this.db, (tx) => step(tx, id, to, actor));
  }

  async teamTickets(status: TicketStatus | null, limit: number) {
    const q = this.ticketRows();
    return this.dated(await (status ? q.where("org_tickets.status", "=", status) : q).limit(limit).execute());
  }

  async teamTicket(id: string) {
    if (!UUID.test(id)) return null;
    const [ticket] = await this.dated(await this.ticketRows().where("org_tickets.id", "=", id).execute());
    return ticket ? { ticket, messages: await this.messages(id) } : null;
  }

  async teamReply(id: string, m: NewMessage, actor: CenterActor) {
    if (!UUID.test(id) || !UUID.test(m.id)) return null;
    const made = await withTx(this.db, async (tx) => {
      const t = await tx.selectFrom("org_tickets").select("org_id").where("id", "=", id).forUpdate().executeTakeFirst();
      if (!t) return null;
      if (!(await say(tx, id, "team", m, actor))) return false;
      await tx.updateTable("org_tickets").set({ status: "answered", answered_at: now(), closed_at: null }).where("id", "=", id).execute();
      await writeEvent(tx, t.org_id, actor, "ticket_answered", `ticket:${id}`);
      return true;
    });
    const found = made === null ? null : await this.teamTicket(id);
    return found && made !== null ? { ticket: found.ticket, made } : null;
  }

  async teamClose(id: string, actor: CenterActor) {
    if (!UUID.test(id)) return false;
    return withTx(this.db, (tx) => shut(tx, id, actor));
  }
}

/** false — такое сообщение уже есть (форму отправили дважды). */
async function say(tx: Tx, ticketId: string, author: "center" | "team", m: NewMessage, actor: CenterActor): Promise<boolean> {
  const row = await tx
    .insertInto("org_ticket_messages")
    .values({ id: m.id, ticket_id: ticketId, author, author_ref: authorRef(actor), body_enc: m.bodyEnc })
    .onConflict((oc) => oc.column("id").doNothing())
    .returning("id")
    .executeTakeFirst();
  return Boolean(row);
}

async function shut(tx: Tx, id: string, actor: CenterActor, own?: { orgId: string; pay: boolean }): Promise<boolean> {
  let q = tx.updateTable("org_tickets").set({ status: "closed", closed_at: now() }).where("id", "=", id).where("status", "<>", "closed");
  if (own) q = q.where("org_id", "=", own.orgId);
  if (own && !own.pay) q = q.where("topic", "<>", "pay");
  const row = await q.returning("org_id").executeTakeFirst();
  if (row) await writeEvent(tx, row.org_id, actor, "ticket_closed", `ticket:${id}`);
  return Boolean(row);
}

/**
 * Следующий статус заявки вместе с единицами на балансе: «в печати» — потрачены, отмена — вернулись. Единиц не откладывали (центр без
 * баланса) — их и не трогаем: смотрим на журнал, а не на нынешний договор, он мог поменяться.
 */
async function step(tx: Tx, id: string, to: PrintStatus, actor: CenterActor, orgId?: string): Promise<"ok" | "bad" | "gone" | "no_book"> {
  const of = await tx.selectFrom("org_prints").select("org_id").where("id", "=", id).executeTakeFirst();
  if (!of || (orgId !== undefined && of.org_id !== orgId)) return "gone";
  await tx.selectFrom("orgs").select("id").where("id", "=", of.org_id).forNoKeyUpdate().executeTakeFirst();
  const p = await tx.selectFrom("org_prints").select(["status", "copies", "org_book_id"]).where("id", "=", id).forUpdate().executeTakeFirstOrThrow();
  if (!PRINT_NEXT[p.status as PrintStatus].includes(to)) return "bad";
  // передали семье, отвязали или закрыли в хранение — это уже не книга центра: печатать то, что семья дописала, ему нельзя (У3)
  if (to === "printing" && !printable(await tx.selectFrom("org_books").select(["custody", "family_id"]).where("id", "=", p.org_book_id).executeTakeFirstOrThrow())) return "no_book";
  const kind = to === "printing" ? "spend" : to === "cancelled" ? "release" : null;
  if (kind && (await tx.selectFrom("org_balance_log").select("id").where("idem", "=", `hold:print:${id}`).executeTakeFirst())) {
    const done = await movePrint(sqlLedger(tx), of.org_id, kind, { printId: id, bookId: p.org_book_id, n: p.copies }, actor);
    if (!done) throw new Error("печать: журнал и остаток разошлись");
  }
  // заявка закончена — имя и адрес получателя больше не нужны
  await tx.updateTable("org_prints").set({ status: to, changed_at: now(), ...(to === "handed" || to === "cancelled" ? { delivery_enc: "" } : {}) }).where("id", "=", id).execute();
  await writeEvent(tx, of.org_id, actor, `print_${to}`, `print:${id}`);
  return "ok";
}

/**
 * П6: заказ печати (print_orders) перешёл — заявка идёт за ним в ТОЙ ЖЕ транзакции: «В печати» тратит единицы, отмена возвращает, «Доставлен»
 * стирает адрес. Зовёт только lib/db/print/orders/sql.ts, строка print_orders уже под замком. false — печатать или отменять эту заявку нельзя.
 */
export async function followPrint(tx: Tx, id: string, to: PrintStatus, actor: CenterActor): Promise<boolean> {
  // без замка: его в своём порядке (центр → заявка) берёт step и там же проверяет статус ещё раз
  const p = await tx.selectFrom("org_prints").select("status").where("id", "=", id).executeTakeFirst();
  if (!p) return to !== "printing"; // центр удалён вместе с заявками: печатать нечего, закончить можно
  const path = printPath(p.status as PrintStatus, to);
  if (!path) return false;
  for (const next of path) if ((await step(tx, id, next, actor)) !== "ok") return false;
  return true;
}
