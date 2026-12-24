import "server-only";
// Ц6 (docs/v3/CENTERS.md §7): передачи, отвязка и уход центра на Kysely. Контракт — ./types.ts, двойник в памяти — ./memory.ts.
//
// Смена владельца — одна транзакция: владелец, строка книги, новая ссылка семьи, согласия, право на книгу, журналы. Замки: книги по
// порядку id, потом строка передачи. Кто бы ни нажал первым — второй увидит уже изменённую строку.
import { sql } from "kysely";
import type { Custody, OrgBookRow, OrgHandoverRow, OrgRow } from "@/lib/types";
import { AKNC, isOrgId } from "@/lib/centers/ids";
import { CENTER, SHOW_TEXT_VERSION } from "@/lib/centers/settings";
import { SqlTokenRows } from "../../family/tokens-sql";
import { withTx, type DbOrTx } from "../../sql/core";
import { tokenConfig, TokenService } from "../../tokens";
import { ORG_COLS, rowForUpdate, SqlCenterStore, writeEvent } from "../sql";
import { BOOK_COLS, type CenterActor } from "../types";
import type { Claimant, ClaimResult, ClosedCenter, ConfirmResult, HandedBook, HandoverBook, HandoverStore, HandoverView, LeaveCounts, NewHandover, OpenResult, StaleHandover, Swept } from "./types";

const COLS = [
  "id", "org_id", "kind", "status", "claimed_account", "claimed_name_enc", "created_by", "created_at", "opened_at", "claimed_at", "confirmed_by", "confirmed_at",
  "expires_at", "revoked_at",
] as const;
const LIVE = ["open", "waiting"] as const;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const JOB: CenterActor = { kind: "job" };

const asBook = (r: unknown) => r as OrgBookRow;
const asRow = (r: unknown) => r as OrgHandoverRow;
const now = () => new Date().toISOString();
const isUnique = (e: unknown) => (e as { code?: string } | null)?.code === "23505";
const stale = (r: { id: string; org_id: string; claimed_account: string | null }): StaleHandover => ({ id: r.id, orgId: r.org_id, claimedAccount: r.claimed_account! });

export class SqlHandoverStore implements HandoverStore {
  constructor(private db: DbOrTx) {}

  private async booksOf(ids: readonly string[]): Promise<HandoverBook[]> {
    if (!ids.length) return [];
    const rows = await this.db.selectFrom("org_books").select(["id", "number", "family_id", "custody"]).where("id", "in", [...ids]).orderBy("number").execute();
    const families = rows.flatMap((r) => r.family_id ?? []);
    const names = new Map<string, string>();
    if (families.length)
      for (const t of await this.db.selectFrom("storytellers").select(["family_id", "name"]).where("family_id", "in", families).orderBy("created_at").orderBy("id").execute())
        if (!names.has(t.family_id)) names.set(t.family_id, t.name);
    return rows.map((r) => ({ orgBookId: r.id, number: r.number, familyId: r.family_id, custody: r.custody as Custody, name: (r.family_id && names.get(r.family_id)) || "" }));
  }

  private async view(row: OrgHandoverRow | undefined): Promise<HandoverView | null> {
    if (!row) return null;
    const org = await this.db.selectFrom("orgs").select(["id", "name", "status"]).where("id", "=", row.org_id).executeTakeFirstOrThrow();
    return { row, org: org as HandoverView["org"], books: await this.booksOf(await idsOf(this.db, row.id)) };
  }

  async open(orgId: string, h: NewHandover): Promise<OpenResult> {
    if (!isOrgId(orgId) || !h.familyIds.length || !h.familyIds.every((f) => UUID.test(f))) return { r: "not_found" };
    if (orgId === AKNC) for (const f of h.familyIds) await new SqlCenterStore(this.db).ensureRow(f); // старая книга киоска получает строку (§3.5)
    const done = await withTx(this.db, async (tx): Promise<Exclude<OpenResult["r"], "ok"> | OrgHandoverRow> => {
      const org = await tx.selectFrom("orgs").select("status").where("id", "=", orgId).executeTakeFirst();
      if (!h.team && org?.status !== "active" && org?.status !== "leaving") return "org_closed";
      const books = (
        await tx.selectFrom("org_books").select(BOOK_COLS).where("org_id", "=", orgId).where("family_id", "in", [...h.familyIds]).orderBy("id").forUpdate().execute()
      ).map(asBook);
      if (books.length !== new Set(h.familyIds).size) return "not_found";
      if (books.some((b) => b.custody !== "center" && !(h.team && b.custody === "closed"))) return "not_center";
      const ids = books.map((b) => b.id);
      const at = now();
      const old = await tx
        .updateTable("org_handovers")
        .set({ status: "revoked", revoked_at: at, claimed_account: null, claimed_name_enc: null })
        .where("org_id", "=", orgId)
        .where("status", "in", [...LIVE])
        .where((eb) => eb.exists(eb.selectFrom("org_handover_books").select("org_book_id").whereRef("handover_id", "=", "org_handovers.id").where("org_book_id", "in", ids)))
        .returning("id")
        .execute();
      for (const o of old) await writeEvent(tx, orgId, h.actor, "handover_revoked", `handover:${o.id}`);
      const row = await tx
        .insertInto("org_handovers")
        .values({ id: h.id, org_id: orgId, kind: h.kind, token_hmac: h.tokenHmac, created_by: h.by, created_at: at, expires_at: h.expiresAt })
        .returning(COLS)
        .executeTakeFirstOrThrow();
      await tx.insertInto("org_handover_books").values(ids.map((org_book_id) => ({ handover_id: row.id, org_book_id }))).execute();
      await writeEvent(tx, orgId, h.actor, "handover_created", `handover:${row.id}`);
      return asRow(row);
    });
    return typeof done === "string" ? { r: done } : { r: "ok", view: (await this.view(done))! };
  }

  async latest(orgId: string, familyId: string) {
    if (!isOrgId(orgId) || !UUID.test(familyId)) return null;
    const row = await this.db
      .selectFrom("org_handovers")
      .select(COLS)
      .where("org_id", "=", orgId)
      .where((eb) =>
        eb.exists(
          eb
            .selectFrom("org_handover_books as hb")
            .innerJoin("org_books as b", "b.id", "hb.org_book_id")
            .select("hb.org_book_id")
            .whereRef("hb.handover_id", "=", "org_handovers.id")
            .where("b.org_id", "=", orgId)
            .where("b.family_id", "=", familyId),
        ),
      )
      .orderBy("created_at", "desc")
      .orderBy("id")
      .limit(1)
      .executeTakeFirst();
    return this.view(row && asRow(row));
  }

  async linked(orgId: string, familyId: string) {
    if (!isOrgId(orgId) || !UUID.test(familyId)) return [];
    const me = await this.db.selectFrom("org_books").select(["id", "parent_id"]).where("org_id", "=", orgId).where("family_id", "=", familyId).executeTakeFirst();
    if (!me) return [];
    const root = me.parent_id ?? me.id;
    const rows = await this.db
      .selectFrom("org_books")
      .select("id")
      .where("org_id", "=", orgId)
      .where("custody", "=", "center")
      .where("family_id", "is not", null)
      .where("id", "<>", me.id)
      .where((eb) => eb.or([eb("id", "=", root), eb("parent_id", "in", [root, me.id])]))
      .execute();
    return this.booksOf(rows.map((r) => r.id));
  }

  async revoke(orgId: string, id: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return false;
    return withTx(this.db, async (tx) => {
      const row = await tx
        .updateTable("org_handovers")
        // кто просил книгу — больше не нужно ни центру, ни нам
        .set({ status: "revoked", revoked_at: now(), claimed_account: null, claimed_name_enc: null })
        .where("org_id", "=", orgId)
        .where("id", "=", id)
        .where("status", "in", [...LIVE])
        .returning("id")
        .executeTakeFirst();
      if (row) await writeEvent(tx, orgId, actor, "handover_revoked", `handover:${id}`);
      return Boolean(row);
    });
  }

  async refuse(orgId: string, id: string, by: string | null, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return null;
    return withTx(this.db, async (tx) => {
      const row = await tx
        .updateTable("org_handovers")
        // аккаунт остаётся: по нему страница передачи скажет «центр не подтвердил» тому, кто просил. Имя — нет
        .set({ status: "revoked", revoked_at: now(), confirmed_by: by, claimed_name_enc: null })
        .where("org_id", "=", orgId)
        .where("id", "=", id)
        .where("status", "=", "waiting")
        .returning(["id", "org_id", "claimed_account"])
        .executeTakeFirst();
      if (!row) return null;
      await writeEvent(tx, orgId, actor, "handover_refused", `handover:${id}`);
      return stale(row);
    });
  }

  async confirm(orgId: string, id: string, by: string | null, actor: CenterActor): Promise<ConfirmResult> {
    if (!isOrgId(orgId) || !UUID.test(id)) return { r: "gone" };
    return oneOwner(() =>
      withTx(this.db, async (tx): Promise<ConfirmResult> => {
        const books = await lockBooks(tx, await idsOf(tx, id));
        const h = asRow(await tx.selectFrom("org_handovers").select(COLS).where("org_id", "=", orgId).where("id", "=", id).where("status", "=", "waiting").forUpdate().executeTakeFirst());
        if (!h?.claimed_account) return { r: "gone" };
        const at = now();
        const finish = (status: "revoked" | "expired") => tx.updateTable("org_handovers").set({ status, revoked_at: at, claimed_name_enc: null }).where("id", "=", id).execute();
        if (!(await accountExists(tx, h.claimed_account))) return (await finish("revoked"), { r: "no_account" });
        const live = await stillCenters(tx, books);
        if (!live.length) return (await finish("expired"), { r: "used" });
        await tx.updateTable("org_handovers").set({ status: "done", confirmed_by: by, confirmed_at: at, claimed_name_enc: null }).where("id", "=", id).execute();
        return { r: "done", handed: { id, orgId, kind: h.kind, accountId: h.claimed_account, books: await handOver(tx, h, live, h.claimed_account, at, actor) } };
      }),
    ).then((r) => r ?? { r: "used" });
  }

  // ---------------- уход центра ----------------

  async leaving(orgId: string): Promise<LeaveCounts> {
    if (!isOrgId(orgId)) return { left: 0 };
    const r = await this.db.selectFrom("org_books").select((eb) => eb.fn.countAll<string>().as("n")).where("org_id", "=", orgId).where("custody", "=", "center").where("link_open", "=", false).executeTakeFirstOrThrow();
    return { left: Number(r.n) };
  }

  async leave(orgId: string, at: string, actor: CenterActor) {
    if (!isOrgId(orgId)) return "not_active" as const;
    return withTx(this.db, async (tx) => {
      const org = await tx.updateTable("orgs").set({ status: "leaving", leaving_at: at }).where("id", "=", orgId).where("status", "=", "active").returning("id").executeTakeFirst();
      if (!org) return "not_active" as const;
      // §7.5: неиспользованные подарки и неоплаченные счета больше не действуют
      await tx.updateTable("org_links").set({ status: "revoked", revoked_at: at }).where("org_id", "=", orgId).where("status", "in", ["created", "opened"]).execute();
      await tx.updateTable("org_invoices").set({ status: "cancelled", cancelled_at: at }).where("org_id", "=", orgId).where("status", "=", "issued").execute();
      await writeEvent(tx, orgId, actor, "center_leaving", null);
      return "ok" as const;
    });
  }

  async stay(orgId: string, at: string, undoMs: number, actor: CenterActor) {
    if (!isOrgId(orgId)) return "not_leaving" as const;
    return withTx(this.db, async (tx) => {
      const org = await tx.selectFrom("orgs").select(["status", "leaving_at"]).where("id", "=", orgId).forUpdate().executeTakeFirst();
      if (org?.status !== "leaving" || !org.leaving_at) return "not_leaving" as const;
      if (Date.parse(org.leaving_at) + undoMs <= Date.parse(at)) return "late" as const;
      await tx.updateTable("orgs").set({ status: "active", leaving_at: null }).where("id", "=", orgId).execute();
      await writeEvent(tx, orgId, actor, "center_stays", null);
      return "ok" as const;
    });
  }

  async close(orgId: string, before: string, at: string): Promise<ClosedCenter | null> {
    if (!isOrgId(orgId)) return null;
    const due = (q: DbOrTx) => q.selectFrom("orgs").select("id").where("id", "=", orgId).where("status", "=", "leaving").where("leaving_at", "<=", before);
    if (!(await due(this.db).executeTakeFirst())) return null;
    if (orgId === AKNC) {
      // старые книги киоска без строки: показ гаснет и у них
      const bare = await this.db
        .selectFrom("families")
        .select("id")
        .where("source", "=", "kiosk")
        .where((eb) => eb.not(eb.exists(eb.selectFrom("org_books").select("org_books.id").whereRef("org_books.family_id", "=", "families.id"))))
        .execute();
      for (const f of bare) await new SqlCenterStore(this.db).ensureRow(f.id);
    }
    return withTx(this.db, async (tx) => {
      if (!(await due(tx).forUpdate().executeTakeFirst())) return null;
      const books = (await tx.selectFrom("org_books").select(BOOK_COLS).where("org_id", "=", orgId).where("custody", "=", "center").orderBy("id").forUpdate().execute()).map(asBook);
      for (const b of books) {
        // Книга, которую семья давно открывает по своей ссылке (старые книги АКНЦ), остаётся доступной семье: гаснет только показ
        const keep = b.link_open;
        await tx
          .updateTable("org_books")
          .set({ show_staff: false, show_screen: false, ...(keep ? {} : { custody: "closed", closed_at: at }) })
          .where("id", "=", b.id)
          .execute();
        await showOff(tx, b, "closing");
        await tx.updateTable("org_elders").set({ phone_enc: null }).where("org_book_id", "=", b.id).where("phone_enc", "is not", null).execute();
      }
      await tx.updateTable("org_handovers").set({ status: "expired" }).where("org_id", "=", orgId).where("status", "in", [...LIVE]).execute();
      await tx.updateTable("org_days").set({ closed_at: at, closed_by: "night" }).where("org_id", "=", orgId).where("closed_at", "is", null).execute();
      await tx.updateTable("org_tablets").set({ revoked_at: at, day_id: null, family_id: null }).where("org_id", "=", orgId).where("revoked_at", "is", null).execute();
      await tx.updateTable("orgs").set({ status: "closed", closed_at: at }).where("id", "=", orgId).execute();
      await writeEvent(tx, orgId, JOB, "center_closed", null);
      return { orgId, books: books.filter((b) => !b.link_open).length };
    });
  }

  async once(orgId: string, action: string, ref: string) {
    if (!isOrgId(orgId)) return false;
    return withTx(this.db, async (tx) => {
      await tx.selectFrom("orgs").select("id").where("id", "=", orgId).forUpdate().executeTakeFirst(); // два запуска задания — по одному
      if (await tx.selectFrom("org_events").select("id").where("org_id", "=", orgId).where("action", "=", action).where("ref", "=", ref).executeTakeFirst()) return false;
      await writeEvent(tx, orgId, JOB, action, ref);
      return true;
    });
  }

  // ---------------- семья ----------------

  async oldLink(tokenHmac: string) {
    const row = await this.db
      .selectFrom("family_tokens as t")
      .innerJoin("org_books as b", "b.family_id", "t.family_id")
      .select(["t.revoked_at", "b.handed_at"])
      .where("t.token_hash", "=", tokenHmac)
      .where("t.revoked_at", "is not", null)
      .where("b.custody", "=", "family")
      .where("b.handed_at", "is not", null)
      .executeTakeFirst();
    // ссылка гаснет в той же транзакции, на доли секунды позже; минута — запас, а отозванная самой семьёй позже сюда не попадёт
    return Boolean(row) && Date.parse(row!.revoked_at!) <= Date.parse(row!.handed_at!) + 60_000;
  }

  async byHash(tokenHmac: string) {
    const row = await this.db.selectFrom("org_handovers").select(COLS).where("token_hmac", "=", tokenHmac).executeTakeFirst();
    return this.view(row && asRow(row));
  }

  async opened(tokenHmac: string, at: string) {
    await this.db.updateTable("org_handovers").set({ opened_at: at }).where("token_hmac", "=", tokenHmac).where("opened_at", "is", null).execute();
  }

  async claim(tokenHmac: string, who: Claimant, at: string): Promise<ClaimResult> {
    return oneOwner(() =>
      withTx(this.db, async (tx): Promise<ClaimResult> => {
        const found = await tx.selectFrom("org_handovers").select("id").where("token_hmac", "=", tokenHmac).executeTakeFirst();
        if (!found) return { r: "gone" };
        const books = await lockBooks(tx, await idsOf(tx, found.id));
        const h = asRow(await tx.selectFrom("org_handovers").select(COLS).where("id", "=", found.id).forUpdate().executeTakeFirstOrThrow());
        const mine = h.claimed_account === who.accountId;
        if (h.status === "done") return { r: mine ? "mine" : "used" };
        if (h.status === "waiting") return { r: mine ? "mine" : "busy" };
        if (h.status === "expired" || (h.status === "open" && Date.parse(h.expires_at) <= Date.parse(at))) return { r: "expired" };
        if (h.status !== "open") return { r: "gone" };
        const live = await stillCenters(tx, books);
        if (!live.length) return { r: "used" };
        const tablet = h.kind === "tablet";
        const won = await tx
          .updateTable("org_handovers")
          .set({
            status: tablet ? "done" : "waiting",
            claimed_account: who.accountId,
            claimed_name_enc: tablet ? null : who.nameEnc,
            claimed_at: at,
            ...(tablet ? { confirmed_at: at } : {}),
          })
          .where("id", "=", h.id)
          .where("status", "=", "open")
          .where("expires_at", ">", at)
          .returning("id")
          .executeTakeFirst();
        if (!won) return { r: "used" };
        const actor: CenterActor = { kind: "family" };
        if (tablet) return { r: "done", handed: { id: h.id, orgId: h.org_id, kind: h.kind, accountId: who.accountId, books: await handOver(tx, h, live, who.accountId, at, actor) } };
        await writeEvent(tx, h.org_id, actor, "handover_claimed", `handover:${h.id}`);
        return { r: "waiting", id: h.id, orgId: h.org_id };
      }),
    ).then((r) => r ?? { r: "used" });
  }

  async showUnasked(familyId: string) {
    if (!UUID.test(familyId)) return false;
    const last = await this.db
      .selectFrom("org_show_consents as c")
      .innerJoin("org_books as b", "b.id", "c.org_book_id")
      .select("c.by")
      .where("b.family_id", "=", familyId)
      .where("b.custody", "=", "family")
      .orderBy("c.at", "desc")
      .orderBy("c.id", "desc")
      .limit(1)
      .executeTakeFirst();
    return last?.by === "handover";
  }

  async detach(familyId: string, accountId: string) {
    if (!UUID.test(familyId)) return null;
    const bare = !(await this.db.selectFrom("org_books").select("id").where("family_id", "=", familyId).executeTakeFirst());
    if (bare) await new SqlCenterStore(this.db).ensureRow(familyId); // старая книга АКНЦ: у центра должна остаться строка с номером
    return withTx(this.db, async (tx) => {
      const row = await rowForUpdate(tx, familyId);
      if (!row || (row.custody !== "family" && row.custody !== "center")) return null;
      if ((await ownerOf(tx, familyId)) !== accountId) return null;
      const at = now();
      await tx
        .updateTable("org_books")
        .set({ family_id: null, custody: "detached", link_open: false, show_staff: false, show_screen: false, detached_at: at })
        .where("id", "=", row.id)
        .execute();
      // §7.5: пометка киоска ушла — старый архив АКНЦ книгу не покажет и с выключенным флагом
      await tx.updateTable("families").set({ source: "family", archive_consent: false }).where("id", "=", familyId).where("source", "=", "kiosk").execute();
      await tx.deleteFrom("org_elders").where("org_book_id", "=", row.id).execute();
      await tx.updateTable("org_tablets").set({ family_id: null }).where("org_id", "=", row.org_id).where("family_id", "=", familyId).execute();
      await writeEvent(tx, row.org_id, { kind: "family" }, "book_detached", `book:${row.id}`);
      await tx.insertInto("access_log").values({ at, actor_kind: "family", actor_id: accountId, family_id: familyId, action: "center_detach", resource: "org_books" }).execute();
      return { id: row.id, org_id: row.org_id, number: row.number };
    });
  }

  // ---------------- ночные задания ----------------

  async sweep(at: string, remindBefore: string, endBefore: string): Promise<Swept> {
    return withTx(this.db, async (tx) => {
      const expired = await tx.updateTable("org_handovers").set({ status: "expired" }).where("status", "=", "open").where("expires_at", "<=", at).returning("id").execute();
      const ended = await tx
        .updateTable("org_handovers")
        .set({ status: "expired", claimed_name_enc: null })
        .where("status", "=", "waiting")
        .where("claimed_at", "<=", endBefore)
        .returning(["id", "org_id", "claimed_account"])
        .execute();
      for (const e of ended) await writeEvent(tx, e.org_id, JOB, "handover_expired", `handover:${e.id}`);
      const remind = await tx
        .selectFrom("org_handovers as h")
        .select(["h.id", "h.org_id", "h.claimed_account"])
        .where("h.status", "=", "waiting")
        .where("h.claimed_at", "<=", remindBefore)
        .where((eb) =>
          eb.not(
            eb.exists(
              eb
                .selectFrom("org_events as e")
                .select("e.id")
                .whereRef("e.org_id", "=", "h.org_id")
                .where("e.action", "=", "handover_reminded")
                .where("e.ref", "=", sql<string>`'handover:' || h.id::text`),
            ),
          ),
        )
        .execute();
      for (const r of remind) await writeEvent(tx, r.org_id, JOB, "handover_reminded", `handover:${r.id}`);
      return { expired: expired.length, ended: ended.map(stale), remind: remind.map(stale) };
    });
  }

  async leavers() {
    return (await this.db.selectFrom("orgs").select(ORG_COLS).where("status", "=", "leaving").orderBy("id").execute()) as OrgRow[];
  }
}

async function idsOf(q: DbOrTx, handoverId: string): Promise<string[]> {
  return (await q.selectFrom("org_handover_books").select("org_book_id").where("handover_id", "=", handoverId).execute()).map((r) => r.org_book_id);
}

async function lockBooks(tx: DbOrTx, ids: readonly string[]): Promise<OrgBookRow[]> {
  if (!ids.length) return [];
  return (await tx.selectFrom("org_books").select(BOOK_COLS).where("id", "in", [...ids]).orderBy("id").forUpdate().execute()).map(asBook);
}

async function ownerOf(tx: DbOrTx, familyId: string): Promise<string | null> {
  return (await tx.selectFrom("family_members").select("account_id").where("family_id", "=", familyId).where("role", "=", "owner").executeTakeFirst())?.account_id ?? null;
}

const accountExists = async (tx: DbOrTx, id: string) => Boolean(await tx.selectFrom("accounts").select("id").where("id", "=", id).executeTakeFirst());

/** Книги, которые ещё можно передать: у центра (или в закрытом хранении), не удалены, без владельца. */
async function stillCenters(tx: DbOrTx, books: readonly OrgBookRow[]): Promise<OrgBookRow[]> {
  const out: OrgBookRow[] = [];
  for (const b of books) if (b.family_id && (b.custody === "center" || b.custody === "closed") && !(await ownerOf(tx, b.family_id))) out.push(b);
  return out;
}

/** Показ погашен: ответ в журнал согласий и в старую галочку киоска (§3.3). Саму строку пишет вызывающий. */
async function showOff(tx: DbOrTx, b: OrgBookRow, by: "handover" | "closing"): Promise<void> {
  await tx.insertInto("org_show_consents").values({ org_book_id: b.id, staff: false, screen: false, by, text_version: SHOW_TEXT_VERSION }).execute();
  if (b.family_id) await tx.updateTable("families").set({ archive_consent: false }).where("id", "=", b.family_id).where("source", "=", "kiosk").execute();
}

/** Книги — новому владельцу (§7.3). Замки уже взяты, владельца ни у одной нет. */
async function handOver(tx: DbOrTx, h: OrgHandoverRow, books: readonly OrgBookRow[], accountId: string, at: string, actor: CenterActor): Promise<HandedBook[]> {
  const out: HandedBook[] = [];
  for (const b of books) {
    const familyId = b.family_id!;
    await tx
      .insertInto("family_members")
      .values({ family_id: familyId, account_id: accountId, role: "owner", created_at: at })
      .onConflict((oc) => oc.columns(["family_id", "account_id"]).doUpdateSet({ role: "owner" }))
      .execute();
    await tx.updateTable("families").set({ owner_claimed_at: at }).where("id", "=", familyId).execute();
    await tx.updateTable("org_books").set({ custody: "family", link_open: false, show_staff: false, show_screen: false, handed_at: at }).where("id", "=", b.id).execute();
    await showOff(tx, b, "handover");
    await tx.updateTable("org_elders").set({ phone_enc: null }).where("org_book_id", "=", b.id).where("phone_enc", "is not", null).execute();
    const { token } = await new TokenService(new SqlTokenRows(tx), tokenConfig()).reissue(familyId); // прежняя ссылка (и та, что знал планшет) мертва
    // §7.4: у старой книги АКНЦ права нет — без него книга после отвязки упёрлась бы в оплату
    const right = await tx.selectFrom("entitlements").select("id").where("family_id", "=", familyId).where("sku", "like", "book.%").where("revoked_at", "is", null).executeTakeFirst();
    if (!right) await tx.insertInto("entitlements").values({ family_id: familyId, sku: CENTER.bookSku, source: "org" }).execute();
    await writeEvent(tx, h.org_id, actor, "book_handed", `book:${b.id}`);
    await tx.insertInto("access_log").values({ at, actor_kind: "family", actor_id: accountId, family_id: familyId, action: "owner_transfer", resource: "org_handovers" }).execute();
    out.push({ familyId, orgBookId: b.id, number: b.number, token });
  }
  return out;
}

/** Владелец у книги один (уникальный индекс). Кто-то стал им по старой ссылке в ту же секунду — книга уже не наша: null. */
async function oneOwner<T>(run: () => Promise<T>): Promise<T | null> {
  try {
    return await run();
  } catch (e) {
    if (isUnique(e)) return null;
    throw e;
  }
}
