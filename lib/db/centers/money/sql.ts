import "server-only";
// Ц7 (docs/v3/CENTERS.md §8): прайс, баланс, счета и ссылки центра на Kysely. Контракт — ./types.ts, двойник — ./memory.ts.
// Порядок замков: orgs → org_links → org_books → org_balance. Остаток меняет только lib/centers/balance.ts.
import type { ExpressionBuilder } from "kysely";
import { addPurchased, adjust, holdBook, holdGift, releaseBook, releaseGift, spendBook, sqlLedger, takeUnit } from "@/lib/centers/balance";
import { AKNC, isOrgId, orgIdOf } from "@/lib/centers/ids";
import type { BookLedger } from "@/lib/centers/print-add";
import { CENTER } from "@/lib/centers/settings";
import { unitsOf } from "@/lib/centers/units";
import { CENTER_EXTRAS_FLAGS, CENTER_EXTRAS_LAB } from "@/lib/source-rules";
import type { InvoiceStatus, OrgBalanceMove, OrgBalanceRow, OrgInvoiceLine, OrgInvoiceRow, OrgLinkRow, OrgPriceRow, OrgRow, OrgStatus } from "@/lib/types";
import { familyDataRegion, finishFamily, insertFamily } from "../../family/sql";
import type { NewFamily } from "../../family/types";
import { addKioskLab, hasLineForBook } from "../../sql/centers";
import { json, withTx, type DbOrTx, type Tx } from "../../sql/core";
import type { DB } from "../../sql/schema";
import { writeEvent } from "../sql";
import { firstChapter, JOB, now, revokeRight } from "./returns";
import { bestPrices, countMismatches } from "./sums";
import { SqlTokenRows } from "../../family/tokens-sql";
import { newToken } from "../../token-core";
import { tokenConfig, TokenService } from "../../tokens";
import type { CenterActor } from "../types";
import {
  daysAgo, giftRevocable, INVOICE_COLS, LINK_COLS, PRICE_REF, UUID,
  type Adjust, type CenterLink, type Charged, type ExtraResult, type MoneyStore, type NewExtra, type NewInvoice, type NewLink, type OpenLink, type TeamInvoice,
} from "./types";

const asInvoice = (r: unknown): OrgInvoiceRow => {
  const row = r as OrgInvoiceRow;
  return { ...row, number: Number(row.number) };
};
const isUnique = (e: unknown) => (e as { code?: string } | null)?.code === "23505";

export class SqlMoneyStore implements MoneyStore {
  constructor(private db: DbOrTx) {}

  async prices(orgId: string, at: string): Promise<OrgPriceRow[]> {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db
      .selectFrom("org_prices")
      .select(["org_ref", "sku", "amount_kzt", "min_qty"])
      .where("org_ref", "in", [PRICE_REF, orgId])
      .where("valid_from", "<=", at)
      .where((eb) => eb.or([eb("valid_to", "is", null), eb("valid_to", ">", at)]))
      .orderBy("valid_from", "desc")
      .limit(200)
      .execute();
    return bestPrices(rows, orgId);
  }

  async balance(orgId: string) {
    if (!isOrgId(orgId)) return [];
    return (await this.db.selectFrom("org_balance").select(["org_id", "unit", "available", "held", "warned_at"]).where("org_id", "=", orgId).execute()) as OrgBalanceRow[];
  }

  async spent(orgId: string) {
    if (!isOrgId(orgId)) return 0;
    const r = await this.db.selectFrom("org_balance_log").select((eb) => eb.fn.countAll<number>().as("n")).where("org_id", "=", orgId).where("unit", "=", "book").where("kind", "=", "spend").executeTakeFirst();
    return Number(r?.n ?? 0);
  }

  async history(orgId: string, limit: number) {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db
      .selectFrom("org_balance_log")
      .select(["id", "org_id", "unit", "kind", "d_available", "d_held", "after_available", "after_held", "idem", "org_book_id", "link_id", "invoice_id", "actor", "reason", "at"])
      .where("org_id", "=", orgId)
      .orderBy("id", "desc")
      .limit(limit)
      .execute();
    return rows.map((r) => ({ ...r, id: Number(r.id) })) as OrgBalanceMove[];
  }

  async bookLedger(orgId: string, bookId: string): Promise<BookLedger> {
    if (!isOrgId(orgId) || !UUID.test(bookId)) return { moves: [], links: [], invoices: {} };
    const [moves, links] = await Promise.all([
      this.db.selectFrom("org_balance_log").select(["kind", "d_available", "org_book_id", "link_id", "invoice_id"]).where("org_id", "=", orgId).where("unit", "=", "book").orderBy("id").execute(),
      this.db.selectFrom("org_links").select("id").where("org_id", "=", orgId).where("org_book_id", "=", bookId).execute(),
    ]);
    const ids = [...new Set(moves.flatMap((m) => (m.invoice_id ? [m.invoice_id] : [])))];
    const bills = ids.length ? await this.db.selectFrom("org_invoices").select(["id", "lines"]).where("org_id", "=", orgId).where("id", "in", ids).execute() : [];
    return { moves: moves as BookLedger["moves"], links: links.map((l) => l.id), invoices: Object.fromEntries(bills.map((b) => [b.id, b.lines as unknown as OrgInvoiceLine[]])) };
  }

  // ── счета ──

  async invoices(orgId: string) {
    if (!isOrgId(orgId)) return [];
    return (await this.db.selectFrom("org_invoices").select(INVOICE_COLS).where("org_id", "=", orgId).orderBy("number", "desc").limit(200).execute()).map(asInvoice);
  }

  async invoice(orgId: string, id: string) {
    if (!isOrgId(orgId) || !UUID.test(id)) return null;
    const row = await this.db.selectFrom("org_invoices").select(INVOICE_COLS).where("org_id", "=", orgId).where("id", "=", id).executeTakeFirst();
    return row ? asInvoice(row) : null;
  }

  async createInvoice(orgId: string, i: NewInvoice, actor: CenterActor) {
    if (!isOrgId(orgId)) return null;
    return withTx(this.db, async (tx) => {
      if (!(await activeOrg(tx, orgId))) return null;
      // А2: доплата к книге — одна. Строка центра под замком, поэтому второй руководитель увидит уже выписанный счёт
      const forBook = i.lines.find((l) => l.bookId)?.bookId;
      if (forBook) {
        const has = await tx
          .selectFrom("org_invoices")
          .select(INVOICE_COLS)
          .where("org_id", "=", orgId)
          .where("status", "<>", "cancelled")
          .where(hasLineForBook(forBook))
          .executeTakeFirst();
        if (has) return { ...asInvoice(has), repeat: true as const };
      }
      const made = await tx
        .insertInto("org_invoices")
        .values({ org_id: orgId, lines: json(i.lines), total_kzt: i.totalKzt, demo: i.demo, idem: i.idem, created_by: i.by })
        .onConflict((oc) => oc.column("idem").doNothing())
        .returning(INVOICE_COLS)
        .executeTakeFirst();
      if (made) {
        await writeEvent(tx, orgId, actor, "invoice_created", `invoice:${made.id}`);
        return asInvoice(made);
      }
      const before = await tx.selectFrom("org_invoices").select(INVOICE_COLS).where("idem", "=", i.idem).where("org_id", "=", orgId).executeTakeFirst();
      return before ? { ...asInvoice(before), repeat: true as const } : null;
    });
  }

  async cancelInvoice(orgId: string, id: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return false;
    return withTx(this.db, async (tx) => {
      const row = await tx
        .updateTable("org_invoices")
        .set({ status: "cancelled", cancelled_at: now() })
        .where("org_id", "=", orgId)
        .where("id", "=", id)
        .where("status", "=", "issued")
        .returning("id")
        .executeTakeFirst();
      if (row) await writeEvent(tx, orgId, actor, "invoice_cancelled", `invoice:${id}`);
      return Boolean(row);
    });
  }

  // ── ссылки ──

  async links(orgId: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db
      .selectFrom("org_links")
      .leftJoin("org_books", "org_books.id", "org_links.org_book_id")
      .select(LINK_COLS.map((c) => `org_links.${c}` as const))
      .leftJoin("families", "families.id", "org_books.family_id")
      .select(["org_books.number as bookNumber", "org_books.first_chapter_at as chapterAt", "org_books.charge_family_id as chargeFamily", "families.moved_to as movedTo"])
      .where("org_links.org_id", "=", orgId)
      .orderBy("org_links.created_at", "desc")
      .limit(500)
      .execute();
    return rows.map(({ chapterAt, chargeFamily, movedTo, ...l }) => ({ ...l, revocable: giftRevocable(l as OrgLinkRow, Boolean(chapterAt || chargeFamily || movedTo)) })) as CenterLink[];
  }

  async createGift(orgId: string, i: NewLink & { recipientEnc: string }, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(i.id)) return "closed" as const;
    class Empty extends Error {}
    try {
      return await withTx(this.db, async (tx) => {
        const org = await activeOrg(tx, orgId);
        if (!org) return "closed" as const;
        const made = await tx
          .insertInto("org_links")
          .values({ id: i.id, org_id: orgId, kind: "gift", token_hmac: i.tokenHmac, recipient_enc: i.recipientEnc, created_by: i.by })
          .onConflict((oc) => oc.column("id").doNothing())
          .returning("id")
          .executeTakeFirst();
        if (!made) return (await tx.selectFrom("org_links").select("id").where("id", "=", i.id).where("org_id", "=", orgId).executeTakeFirst()) ? ("ok" as const) : ("closed" as const);
        if (!(await holdGift(sqlLedger(tx), org, i.id, actor))) throw new Empty();
        await writeEvent(tx, orgId, actor, "gift_created", `link:${i.id}`);
        return "ok" as const;
      });
    } catch (e) {
      if (e instanceof Empty) return "empty" as const;
      throw e;
    }
  }

  async revokeGift(orgId: string, id: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return "gone" as const;
    return withTx(this.db, async (tx) => {
      const link = await tx.selectFrom("org_links").select(LINK_COLS).where("id", "=", id).where("org_id", "=", orgId).where("kind", "=", "gift").forUpdate().executeTakeFirst();
      if (!link || link.status === "revoked") return "gone" as const;
      if (link.status === "spent") return "started" as const;
      if (link.status === "started") {
        // начатую можно вернуть, только если первой главы нет 90 дней (РД-10)
        if (!link.started_at || new Date(link.started_at).toISOString() > daysAgo(CENTER.releaseGiftDays)) return "started" as const;
        const book = link.org_book_id ? await tx.selectFrom("org_books").select(["id", "family_id", "charge_family_id", "first_chapter_at"]).where("id", "=", link.org_book_id).forUpdate().executeTakeFirst() : undefined;
        // А2: семья отвязала подаренную книгу — «оплаченное останется у вас», отозвать её право отсюда уже нельзя
        if (book?.charge_family_id) return "started" as const;
        // книга уехала в другой регион: право на неё там, и отсюда его не отозвать
        if (book?.family_id && (await tx.selectFrom("families").select("id").where("id", "=", book.family_id).where("moved_to", "is not", null).executeTakeFirst())) return "started" as const;
        if (book?.first_chapter_at || (book?.family_id && (await firstChapter(tx, book.family_id)))) return "started" as const;
        if (book) await tx.updateTable("org_books").set({ paid: "none" }).where("id", "=", book.id).execute();
        if (book?.family_id) await revokeRight(tx, book.family_id);
      }
      await tx.updateTable("org_links").set({ status: "revoked", revoked_at: now() }).where("id", "=", id).execute();
      await releaseGift(sqlLedger(tx), orgId, id, actor, link.org_book_id);
      await writeEvent(tx, orgId, actor, "gift_revoked", `link:${id}`);
      return "ok" as const;
    });
  }

  async newCommunity(orgId: string, i: NewLink, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(i.id)) return "closed" as const;
    return withTx(this.db, async (tx) => {
      if (!(await activeOrg(tx, orgId))) return "closed" as const;
      if (await tx.selectFrom("org_links").select("id").where("id", "=", i.id).where("org_id", "=", orgId).executeTakeFirst()) return "ok" as const;
      await tx.updateTable("org_links").set({ status: "revoked", revoked_at: now() }).where("org_id", "=", orgId).where("kind", "=", "community").where("revoked_at", "is", null).execute();
      await tx.insertInto("org_links").values({ id: i.id, org_id: orgId, kind: "community", token_hmac: i.tokenHmac, created_by: i.by }).execute();
      await writeEvent(tx, orgId, actor, "community_created", `link:${i.id}`);
      return "ok" as const;
    }).catch((e: unknown) => {
      if (isUnique(e)) return "closed" as const; // id чужой ссылки
      throw e;
    });
  }

  async closeCommunity(orgId: string, actor: CenterActor) {
    if (!isOrgId(orgId)) return false;
    return withTx(this.db, async (tx) => {
      const row = await tx
        .updateTable("org_links")
        .set({ status: "revoked", revoked_at: now() })
        .where("org_id", "=", orgId)
        .where("kind", "=", "community")
        .where("revoked_at", "is", null)
        .returning("id")
        .executeTakeFirst();
      if (row) await writeEvent(tx, orgId, actor, "community_closed", `link:${row.id}`);
      return Boolean(row);
    });
  }

  async communityBooks(orgId: string) {
    if (!isOrgId(orgId)) return 0;
    const r = await this.db
      .selectFrom("org_families")
      .innerJoin("org_links", "org_links.id", "org_families.link_id")
      .select((eb) => eb.fn.countAll<number>().as("n"))
      .where("org_links.org_id", "=", orgId)
      .executeTakeFirst();
    return Number(r?.n ?? 0);
  }

  // ── отложенные книги ──

  async waiting(orgId: string, before: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await stale(this.db, orgId, before).select(["org_books.id", "org_books.number", "org_books.created_at"]).orderBy("org_books.number").limit(200).execute();
    return rows;
  }

  async releaseBook(orgId: string, bookId: string, before: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(bookId)) return false;
    return withTx(this.db, async (tx) => {
      await tx.selectFrom("org_books").select("id").where("id", "=", bookId).forUpdate().executeTakeFirst();
      const row = await stale(tx, orgId, before).select(["org_books.id", "org_books.family_id"]).where("org_books.id", "=", bookId).executeTakeFirst();
      if (!row) return false;
      await tx.updateTable("org_books").set({ paid: "none" }).where("id", "=", bookId).execute();
      await releaseBook(sqlLedger(tx), orgId, bookId, actor);
      await revokeRight(tx, row.family_id!);
      await writeEvent(tx, orgId, actor, "book_released", `book:${bookId}`);
      return true;
    });
  }

  async adjust(orgId: string, i: Adjust, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(i.id)) return false;
    return withTx(this.db, async (tx) => {
      const org = await tx.selectFrom("orgs").select(["id", "billing"]).where("id", "=", orgId).executeTakeFirst();
      if (org?.billing !== "balance" || !(await adjust(sqlLedger(tx), orgId, i, actor))) return false;
      await writeEvent(tx, orgId, actor, "balance_adjusted", null);
      return true;
    });
  }

  async startBalance(orgId: string, i: { n: number; reason: string }, actor: CenterActor) {
    if (orgId !== AKNC) return "gone" as const;
    return withTx(this.db, async (tx) => {
      // замок строки центра: второе нажатие ждёт первое и видит, что баланс уже включён; книга, которую создают сейчас, — до или после
      const org = await activeOrg(tx, orgId);
      if (!org) return "gone" as const;
      if (org.billing === "balance") return "already" as const;
      await tx.updateTable("orgs").set({ billing: "balance" }).where("id", "=", orgId).execute();
      if (!(await adjust(sqlLedger(tx), orgId, { id: `start:${orgId}`, kind: "grant", unit: "book", ...i }, actor))) throw new Error("баланс центра: стартовые книги не записались");
      // сказка и язык: метка в labs книг АКНЦ, прежние запреты киоска сняты (lib/source-rules.ts). Книгу в переезде не трогаем
      await addKioskLab(tx, CENTER_EXTRAS_LAB, CENTER_EXTRAS_FLAGS.map((n) => `!${n}`));
      await writeEvent(tx, orgId, actor, "balance_started", null);
      return "ok" as const;
    });
  }

  async takeExtra(orgId: string, i: NewExtra, actor: CenterActor): Promise<ExtraResult> {
    if (!isOrgId(orgId) || !UUID.test(i.familyId)) return "closed";
    return withTx(this.db, async (tx) => {
      // замок строки центра: два нажатия идут по одному, второе видит право первого
      if (!(await activeOrg(tx, orgId))) return "closed";
      const book = await tx.selectFrom("org_books").select(["id", "custody"]).where("family_id", "=", i.familyId).where("org_id", "=", orgId).forUpdate().executeTakeFirst();
      if (book?.custody !== "center") return "closed";
      if (await tx.selectFrom("family_members").select("account_id").where("family_id", "=", i.familyId).where("role", "=", "owner").executeTakeFirst()) return "closed";
      const right = tx.selectFrom("entitlements").select("id").where("family_id", "=", i.familyId).where("sku", "=", i.sku).where("revoked_at", "is", null);
      if (await right.executeTakeFirst()) return "repeated";
      if (!(await takeUnit(sqlLedger(tx), orgId, { unit: i.unit, bookId: book.id, lang: i.lang }, actor))) return "empty";
      await tx.insertInto("entitlements").values({ family_id: i.familyId, sku: i.sku, source: "org" }).execute();
      await writeEvent(tx, orgId, actor, "extra_taken", `book:${book.id}`);
      return "ok";
    });
  }

  // ── по ключу ссылки или книги ──

  async linkByHash(tokenHmac: string) {
    const row = await this.db
      .selectFrom("org_links")
      .innerJoin("orgs", "orgs.id", "org_links.org_id")
      .select(LINK_COLS.map((c) => `org_links.${c}` as const))
      .select(["orgs.name as orgName", "orgs.status as orgStatus"])
      .where("org_links.token_hmac", "=", tokenHmac)
      .executeTakeFirst();
    return (row as OpenLink | undefined) ?? null;
  }

  async markOpened(linkId: string) {
    if (!UUID.test(linkId)) return;
    await this.db.updateTable("org_links").set({ status: "opened", opened_at: now() }).where("id", "=", linkId).where("status", "=", "created").execute();
  }

  async startCommunity(linkId: string, orgRef: string, input: NewFamily) {
    const dataRegion = await familyDataRegion(this.db, input);
    const token = input.repeat?.token ?? newToken();
    const made = await withTx(this.db, async (tx) => {
      const fam = await insertFamily(tx, input, { token, dataRegion });
      if (tokenConfig().pepper) await new TokenService(new SqlTokenRows(tx), tokenConfig()).register(fam.family.id, token);
      await tx.insertInto("org_families").values({ family_id: fam.family.id, org_ref: orgRef, link_id: linkId }).execute();
      return fam;
    });
    return finishFamily(this.db, made, input);
  }

  async communityOf(familyId: string) {
    if (!UUID.test(familyId)) return null;
    const row = await this.db
      .selectFrom("org_families")
      .leftJoin("org_links", "org_links.id", "org_families.link_id")
      .leftJoin("orgs", "orgs.id", "org_links.org_id")
      .select(["orgs.id as orgId", "orgs.name as name", "org_families.org_ref"])
      .where("org_families.family_id", "=", familyId)
      .where("org_families.link_id", "is not", null)
      .executeTakeFirst();
    if (!row) return null;
    if (row.orgId) return { orgId: row.orgId, name: row.name };
    // #1848: ссылок не удаляют, значит книга приехала из региона центра (переезд или билет) — обещанная скидка едет с ней
    const orgId = orgIdOf(row.org_ref);
    return orgId ? { orgId, name: null } : null;
  }

  // ── команда и задания ──

  private team() {
    return this.db.selectFrom("org_invoices").innerJoin("orgs", "orgs.id", "org_invoices.org_id").select(INVOICE_COLS.map((c) => `org_invoices.${c}` as const)).select("orgs.name as orgName");
  }

  async teamInvoices(status: InvoiceStatus | null, limit: number) {
    let q = this.team().orderBy("org_invoices.number", "desc").limit(limit);
    if (status) q = q.where("org_invoices.status", "=", status);
    return (await q.execute()).map((r) => ({ ...asInvoice(r), orgName: r.orgName }));
  }

  async teamInvoice(id: string): Promise<TeamInvoice | null> {
    if (!UUID.test(id)) return null;
    const r = await this.team().where("org_invoices.id", "=", id).executeTakeFirst();
    return r ? { ...asInvoice(r), orgName: r.orgName } : null;
  }

  async payInvoice(id: string, staffId: string | null, actor: CenterActor) {
    if (!UUID.test(id)) return "gone" as const;
    return withTx(this.db, async (tx) => {
      const paid = await tx
        .updateTable("org_invoices")
        .set({ status: "paid", paid_at: now(), paid_by: staffId && UUID.test(staffId) ? staffId : null })
        .where("id", "=", id)
        .where("status", "=", "issued")
        .returning(INVOICE_COLS)
        .executeTakeFirst();
      if (!paid) {
        const cur = await tx.selectFrom("org_invoices").select("status").where("id", "=", id).executeTakeFirst();
        return cur ? (cur.status === "paid" ? ("already" as const) : ("cancelled" as const)) : ("gone" as const);
      }
      const inv = asInvoice(paid);
      await addPurchased(sqlLedger(tx), inv.org_id, id, unitsOf(inv.lines), actor);
      await writeEvent(tx, inv.org_id, actor, "invoice_paid", `invoice:${id}`);
      return "ok" as const;
    });
  }

  async charge(limit: number): Promise<Charged> {
    const done: Charged = { spent: 0, again: 0, returned: 0, failed: 0 };
    const books = await this.db
      .selectFrom("org_books")
      .innerJoin("orgs", "orgs.id", "org_books.org_id")
      .leftJoin("org_balance", (j) => j.onRef("org_balance.org_id", "=", "org_books.org_id").on("org_balance.unit", "=", "book"))
      .select("org_books.id")
      .where((eb) => eb.not(away(eb, "org_books.org_id")))
      .where("org_books.first_chapter_at", "is", null)
      .where((eb) =>
        eb.or([
          // А2: семья отвязала книгу до первой главы — ждём главу по служебной ссылке. Ссылки уже нет (книга уехала в другой регион, и старую
          // копию убрали) — главу отсюда не увидеть, а право осталось у семьи: книга потрачена
          eb.and([eb("org_books.family_id", "is", null), eb("org_books.paid", "=", "held"), eb("org_books.charge_family_id", "is", null)]),
          eb.and([
            eb.exists(readyChapter(eb)),
            // освобождённую книгу продолжили, а баланс пуст: ждёт пополнения и очередь не занимает
            eb.or([eb("org_books.paid", "<>", "none"), eb("orgs.billing", "=", "free"), eb("org_balance.available", ">", 0), eb.not(eb.exists(eb.selectFrom("org_balance_log").select("org_balance_log.id").whereRef("org_balance_log.org_book_id", "=", "org_books.id").where("org_balance_log.kind", "=", "release")))]),
          ]),
        ]),
      )
      .orderBy("org_books.created_at")
      .limit(limit)
      .execute();
    for (const b of books) {
      try {
        const r = await withTx(this.db, (tx) => chargeOne(tx, b.id));
        if (r) done[r] += 1;
      } catch (e) {
        done.failed += 1;
        console.error("[centers] списание:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
      }
    }
    // подарок отозван в обход revokeGift (уход центра, удаление книги): отложенная книга возвращается
    const gifts = await this.db
      .selectFrom("org_links")
      .select(["id", "org_id", "org_book_id"])
      .where((eb) => eb.not(away(eb, "org_links.org_id")))
      .where("kind", "=", "gift")
      .where("status", "=", "revoked")
      .where((eb) => eb.exists(eb.selectFrom("org_balance_log").select("org_balance_log.id").whereRef("org_balance_log.link_id", "=", "org_links.id").where("kind", "=", "hold")))
      .where((eb) => eb.not(eb.exists(eb.selectFrom("org_balance_log").select("org_balance_log.id").whereRef("org_balance_log.link_id", "=", "org_links.id").where("kind", "in", ["release", "spend"]))))
      .limit(limit)
      .execute();
    for (const g of gifts) {
      await withTx(this.db, (tx) => releaseGift(sqlLedger(tx), g.org_id, g.id, JOB, g.org_book_id));
      done.returned += 1;
    }
    // #1849: книга у семьи, а первой главы нет давно — отложенная книга возвращается. Право у семьи остаётся: продолжат — отложим и спишем
    const idle = await handedIdle(this.db).select("org_books.id").orderBy("org_books.created_at").limit(limit).execute();
    for (const b of idle) {
      const back = await withTx(this.db, async (tx) => {
        await tx.selectFrom("org_books").select("id").where("id", "=", b.id).forUpdate().executeTakeFirst();
        const row = await handedIdle(tx).select("org_books.org_id").where("org_books.id", "=", b.id).executeTakeFirst();
        if (!row) return false;
        await tx.updateTable("org_books").set({ paid: "none" }).where("id", "=", b.id).execute();
        await releaseBook(sqlLedger(tx), row.org_id, b.id, JOB);
        await writeEvent(tx, row.org_id, JOB, "book_released", `book:${b.id}`);
        return true;
      });
      if (back) done.returned += 1;
    }
    return done;
  }

  async lowBalances() {
    const rows = await this.db
      .updateTable("org_balance")
      .set({ warned_at: now() })
      .where("unit", "=", "book")
      .where("available", "<=", CENTER.lowBalance)
      .where("warned_at", "is", null)
      .where("org_id", "in", (eb) => eb.selectFrom("orgs").select("orgs.id").where("orgs.billing", "=", "balance").where("orgs.status", "=", "active"))
      .returning(["org_id", "available"])
      .execute();
    return rows.map((r) => ({ orgId: r.org_id, available: r.available }));
  }

  async mismatches() {
    const [sums, rows] = await withTx(
      this.db,
      async (tx) => [
        await tx.selectFrom("org_balance_log").select((eb) => ["org_id", "unit", eb.fn.sum<string>("d_available").as("a"), eb.fn.sum<string>("d_held").as("h")]).groupBy(["org_id", "unit"]).execute(),
        await tx.selectFrom("org_balance").select(["org_id", "unit", "available", "held"]).execute(),
      ] as const,
      { isolation: "repeatable read" }, // обе выборки видят один и тот же момент
    );
    return countMismatches(rows, sums.map((s) => ({ org_id: s.org_id, unit: s.unit, available: Number(s.a), held: Number(s.h) })));
  }
}

/** Центр под замком, если он работает. */
async function activeOrg(tx: Tx, orgId: string): Promise<Pick<OrgRow, "id" | "billing"> | null> {
  const org = await tx.selectFrom("orgs").select(["id", "billing", "status"]).where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
  return (org?.status as OrgStatus | undefined) === "active" ? { id: org!.id, billing: org!.billing as OrgRow["billing"] } : null;
}

/** Книги, которые центр может вернуть на баланс: отложены, лежат у центра, первой главы нет, начаты давно. */
const stale = (db: DbOrTx, orgId: string, before: string) =>
  db
    .selectFrom("org_books")
    .where("org_books.org_id", "=", orgId)
    .where("org_books.paid", "=", "held")
    .where("org_books.custody", "=", "center")
    .where("org_books.family_id", "is not", null)
    .where("org_books.first_chapter_at", "is", null)
    .where("org_books.created_at", "<", before)
    .where((eb) => eb.not(eb.exists(eb.selectFrom("book_chapters").select("book_chapters.id").whereRef("book_chapters.family_id", "=", "org_books.family_id").where("book_chapters.status", "=", "ready"))));

/** Готовые главы книги; отвязанную до первой главы узнаём по charge_family_id. */
const readyChapter = (eb: ExpressionBuilder<DB, "org_books">) =>
  eb
    .selectFrom("book_chapters")
    .select("book_chapters.id")
    .whereRef("book_chapters.family_id", "=", eb.fn.coalesce("org_books.family_id", "org_books.charge_family_id"))
    .where("book_chapters.status", "=", "ready");

/** #1849: отложены, но давно у семьи, а первой главы нет. Подарок отзывает руководитель; книгу, уехавшую в другой регион, отсюда не видно. */
/** #1819: центр переезжает в другой регион или уже там — его баланс считают там. Признак — тот же, что в lib/db/sql/move-center.ts. */
const away = (eb: ExpressionBuilder<DB, "org_books"> | ExpressionBuilder<DB, "org_links">, org: "org_books.org_id" | "org_links.org_id") =>
  (eb as ExpressionBuilder<DB, "org_books" | "org_links">).exists((q) =>
    q.selectFrom("orgs").select("orgs.id").whereRef("orgs.id", "=", org).where("orgs.status", "=", "closed").where("orgs.closed_at", "is", null),
  );

const handedIdle = (db: DbOrTx) =>
  db
    .selectFrom("org_books")
    .where((eb) => eb.not(away(eb, "org_books.org_id")))
    .where("org_books.paid", "=", "held")
    .where("org_books.origin", "<>", "gift")
    .where("org_books.custody", "in", ["family", "detached"])
    .where("org_books.first_chapter_at", "is", null)
    .where((eb) => eb(eb.fn.coalesce("org_books.detached_at", "org_books.handed_at"), "<=", daysAgo(CENTER.releaseFamilyDays)))
    .where((eb) => eb.exists(eb.selectFrom("families").select("families.id").whereRef("families.id", "=", eb.fn.coalesce("org_books.family_id", "org_books.charge_family_id")).where("families.moved_to", "is", null)))
    .where((eb) => eb.not(eb.exists(readyChapter(eb))));

/** Одна книга: спишет её только один — под замком строки (ссылка, книга, остаток). null — менять было нечего или баланс пуст. */
async function chargeOne(tx: Tx, bookId: string): Promise<"spent" | "again" | null> {
  const link = await tx.selectFrom("org_links").select("id").where("org_book_id", "=", bookId).where("kind", "=", "gift").where("status", "=", "started").forUpdate().executeTakeFirst();
  const book = await tx.selectFrom("org_books").select(["id", "org_id", "family_id", "charge_family_id", "paid", "origin", "first_chapter_at"]).where("id", "=", bookId).forUpdate().executeTakeFirst();
  if (!book || book.first_chapter_at) return null;
  const familyId = book.family_id ?? book.charge_family_id;
  const at = familyId ? await firstChapter(tx, familyId) : null;
  if (familyId ? !at : book.paid !== "held") return null;
  const l = sqlLedger(tx);
  let paid = book.paid;
  let done: "spent" | "again" | null = null;
  if (paid === "held") {
    done = "spent";
  } else if (paid === "none" && book.origin !== "gift" && (await l.turns(book.org_id, { bookId })).releases > 0) {
    // РД-10: освобождённую книгу продолжили — откладываем заново и сразу списываем; баланс пуст — ждём пополнения
    const org = await tx.selectFrom("orgs").select(["id", "billing"]).where("id", "=", book.org_id).executeTakeFirstOrThrow();
    const again = await holdBook(l, org as Pick<OrgRow, "id" | "billing">, bookId, JOB);
    if (!again) return null;
    if (again === "held") done = "again";
    // право, которое осталось у семьи (#1849), второй раз не пишем
    const has = await tx.selectFrom("entitlements").select("id").where("family_id", "=", familyId!).where("sku", "=", CENTER.bookSku).where("revoked_at", "is", null).executeTakeFirst();
    if (!has) await tx.insertInto("entitlements").values({ family_id: familyId!, sku: CENTER.bookSku, source: "org" }).execute();
  }
  if (done) {
    await spendBook(l, book.org_id, bookId, link?.id ?? null, JOB);
    paid = "spent";
    if (link) await tx.updateTable("org_links").set({ status: "spent", spent_at: now() }).where("id", "=", link.id).execute();
  }
  await tx.updateTable("org_books").set({ paid, first_chapter_at: at, charge_family_id: null }).where("id", "=", bookId).execute();
  if (done) await writeEvent(tx, book.org_id, JOB, "book_spent", `book:${bookId}`);
  return done;
}
