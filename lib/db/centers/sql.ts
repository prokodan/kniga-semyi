import "server-only";
// Ц1 (docs/v3/CENTERS.md §3.6): центры на Kysely. Контракт и правило «первым — orgId» — ./types.ts; двойник в памяти — ./memory.ts.
import type { OrgBookRow, OrgBrandRow, OrgRow } from "@/lib/types";
import { giftHeld, holdBook, sqlLedger } from "@/lib/centers/balance";
import { archiveOf, nextShow } from "@/lib/centers/consent";
import { isKioskSource } from "@/lib/centers/books";
import { AKNC, isOrgId, orgIdOf } from "@/lib/centers/ids";
import { CENTER, SHOW_TEXT_VERSION } from "@/lib/centers/settings";
import { withCenterExtras } from "@/lib/source-rules";
import { finishFamily, insertFamily } from "../family/sql";
import { SqlTokenRows } from "../family/tokens-sql";
import { routedRegion } from "../index";
import { withTx, type DbOrTx } from "../sql/core";
import { newToken } from "../token-core";
import { tokenConfig, TokenService } from "../tokens";
import { withCenterDefaults } from "./book-defaults";
import { returnDeleted } from "./money/returns";
import { livesHere, ofCenter } from "./query";
import { BOOK_COLS, CenterBookError, type BookLock, type CenterActor, type CenterStore, type CreatedBook, type NewCenterBook, type ShowChange } from "./types";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const ORG_COLS = [
  "id", "name", "kind", "country", "city", "status", "contact_enc", "data_region", "tz", "billing", "pin_login", "book_seq", "setup_step", "created_by",
  "created_at", "submitted_at", "active_at", "leaving_at", "closed_at", "decline_reason",
] as const;

const asBook = (r: unknown): OrgBookRow => r as OrgBookRow;
const isUnique = (e: unknown) => (e as { code?: string } | null)?.code === "23505";

export class SqlCenterStore implements CenterStore {
  constructor(private db: DbOrTx) {}

  async org(orgId: string) {
    if (!isOrgId(orgId)) return null;
    return ((await this.db.selectFrom("orgs").select(ORG_COLS).where("id", "=", orgId).executeTakeFirst()) as OrgRow | undefined) ?? null;
  }

  async brand(orgId: string) {
    if (!isOrgId(orgId)) return null;
    const row = await this.db
      .selectFrom("org_brand")
      .select(["org_id", "logo_path", "color", "greeting", "langs", "packs", "idle", "updated_at"])
      .where("org_id", "=", orgId)
      .executeTakeFirst();
    return (row as OrgBrandRow | undefined) ?? null;
  }

  async books(orgId: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db
      .selectFrom("org_books")
      .select(BOOK_COLS)
      .where("org_id", "=", orgId)
      .where(livesHere) // отвязанная (family_id пуст) и уехавшая в другой регион сюда не попадают
      .where("custody", "in", ["center", "family"])
      .orderBy("created_at", "desc")
      .orderBy("number", "desc")
      .execute();
    return rows.map(asBook);
  }

  async familyIds(orgId: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db.selectFrom("families").select("families.id").where((eb) => ofCenter(eb, orgId, true)).execute();
    return rows.map((r) => r.id);
  }

  async closedBook(orgId: string, number: number) {
    if (!isOrgId(orgId) || !Number.isSafeInteger(number)) return null;
    const row = await this.db
      .selectFrom("org_books")
      .select(BOOK_COLS)
      .where("org_id", "=", orgId)
      .where("number", "=", number)
      .where("family_id", "is not", null)
      .where("custody", "=", "closed")
      .executeTakeFirst();
    return row ? asBook(row) : null;
  }

  async book(orgId: string, familyId: string) {
    if (!isOrgId(orgId)) return null;
    const row = await this.db
      .selectFrom("org_books")
      .select(BOOK_COLS)
      .where("org_id", "=", orgId)
      .where("family_id", "=", familyId)
      .where(livesHere)
      .where("custody", "in", ["center", "family"])
      .executeTakeFirst();
    return row ? asBook(row) : null;
  }

  async rowsOf(familyIds: readonly string[]) {
    if (!familyIds.length) return new Map<string, OrgBookRow>();
    const rows = (await this.db.selectFrom("org_books").select(BOOK_COLS).where("family_id", "in", [...familyIds]).execute()).map(asBook);
    return new Map(rows.map((r) => [r.family_id!, r]));
  }

  async lockOf(familyId: string): Promise<BookLock | null> {
    const row = await this.db
      .selectFrom("org_books")
      .select(["org_id", "custody"])
      .where("family_id", "=", familyId)
      .where("custody", "in", ["center", "closed"])
      .where((eb) => eb.or([eb("custody", "=", "closed"), eb("link_open", "=", false)]))
      // владелец главнее строки (§3.4): книга уже у семьи
      .where((eb) =>
        eb.not(eb.exists(eb.selectFrom("family_members").select("family_members.account_id").whereRef("family_members.family_id", "=", "org_books.family_id").where("family_members.role", "=", "owner"))),
      )
      .executeTakeFirst();
    return row ? { orgId: row.org_id, custody: row.custody as BookLock["custody"] } : null;
  }

  async cameFrom(familyId: string) {
    if (!UUID.test(familyId)) return null;
    const f = await this.db
      .selectFrom("families")
      .leftJoin("org_books", "org_books.family_id", "families.id")
      .leftJoin("org_families", "org_families.family_id", "families.id")
      .select(["families.source", "org_books.org_id", "org_families.org_ref"])
      .where("families.id", "=", familyId)
      .executeTakeFirst();
    return f ? (f.org_id ?? (isKioskSource(f.source) ? AKNC : orgIdOf(f.org_ref))) : null;
  }

  // ---------------- запись ----------------

  async ensureRow(familyId: string) {
    return withTx(this.db, async (tx) => {
      const found = await rowForUpdate(tx, familyId);
      if (found) return found;
      const f = await tx.selectFrom("families").select(["id", "source", "archive_consent"]).where("id", "=", familyId).forUpdate().executeTakeFirst();
      if (!f || f.source !== "kiosk") return null;
      const again = await rowForUpdate(tx, familyId); // строку мог завести тот, кого мы ждали под замком семьи
      if (again) return again;
      const owner = await tx.selectFrom("family_members").select("account_id").where("family_id", "=", familyId).where("role", "=", "owner").executeTakeFirst();
      const row = await tx
        .insertInto("org_books")
        .values({
          org_id: AKNC,
          number: await nextNumber(tx, AKNC),
          family_id: familyId,
          origin: "legacy",
          custody: owner ? "family" : "center",
          link_open: true,
          paid: "legacy",
          show_staff: f.archive_consent,
          show_screen: f.archive_consent,
        })
        .returning(BOOK_COLS)
        .executeTakeFirstOrThrow();
      return asBook(row);
    });
  }

  async setShow(orgId: string, familyId: string, change: ShowChange) {
    if (!isOrgId(orgId)) return null;
    return withTx(this.db, async (tx) => {
      const row = (await rowForUpdate(tx, familyId)) ?? (orgId === AKNC ? await new SqlCenterStore(tx).ensureRow(familyId) : null);
      const next = row && row.org_id === orgId ? nextShow(row, change) : null;
      if (!row || !next) return null;
      const saved = await tx
        .updateTable("org_books")
        .set({ show_staff: next.staff, show_screen: next.screen })
        .where("id", "=", row.id)
        .returning(BOOK_COLS)
        .executeTakeFirstOrThrow();
      await tx.insertInto("org_show_consents").values({ org_book_id: row.id, staff: next.staff, screen: next.screen, by: change.by, text_version: SHOW_TEXT_VERSION }).execute();
      // §3.3: выключат флаг — старый экран покажет только то, на что было оба «да»
      await tx.updateTable("families").set({ archive_consent: archiveOf(next) }).where("id", "=", familyId).where("source", "=", "kiosk").execute();
      await logEvent(tx, orgId, change.actor, "show_changed", row.id);
      return asBook(saved);
    });
  }

  async createBook(orgId: string, input: NewCenterBook): Promise<CreatedBook> {
    if (!isOrgId(orgId)) throw new CenterBookError("org_closed");
    const idem = input.idem ? `${orgId}:${input.idem}` : null;
    const made = await withTx(this.db, async (tx) => {
      // 1) замок центра: номера книг и повтор того же запроса идут по одному
      const org = await tx.selectFrom("orgs").select(["id", "status", "billing", "data_region"]).where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
      if (idem) {
        const before = await tx.selectFrom("org_books").select(BOOK_COLS).where("idem", "=", idem).executeTakeFirst();
        if (before) return { repeated: true as const, book: asBook(before) };
      }
      if (org?.status !== "active") throw new CenterBookError("org_closed");
      // 2) подарок гасится раньше, чем что-то создано: ссылку, которую уже начали или отозвали, второй раз не начать (Ц7)
      const gift = input.pay === "gift" ? await startGift(tx, orgId, input.linkId) : null;
      // Ц9: записывают человека из древа другой книги центра (§10.2)
      const second = input.elderId ? await parentOfElder(tx, orgId, input.elderId) : null;
      const parent = second ?? input.parent ?? null;
      if (parent && !(await tx.selectFrom("org_books").select("id").where("id", "=", parent.orgBookId).where("org_id", "=", orgId).executeTakeFirst())) throw new CenterBookError("bad_request");
      // 3) книга и рассказчик. Новые книги АКНЦ — с пометкой киоска: с выключенным флагом их видит старый киоск (§3.3)
      const show = input.show ?? { staff: false, screen: false };
      const kiosk = orgId === AKNC && !input.ownerId;
      const token = input.family.repeat?.token ?? newToken();
      // А2: АКНЦ уже на балансе — сказка и язык открыты и новой книге (lib/source-rules.ts)
      const labs = kiosk && org.billing === "balance" ? { labs: withCenterExtras(input.family.labs) } : {};
      const brand = await tx.selectFrom("org_brand").select(["packs", "langs"]).where("org_id", "=", orgId).executeTakeFirst();
      const fam = await insertFamily(tx, { ...withCenterDefaults(orgId, input.family, brand), ...labs }, {
        token,
        dataRegion: routedRegion(org.data_region), // §3.8: книги центра живут там же, где центр
        source: kiosk ? "kiosk" : "family",
        archiveConsent: kiosk && archiveOf(show),
      });
      if (tokenConfig().pepper) await new TokenService(new SqlTokenRows(tx), tokenConfig()).register(fam.family.id, token);
      if (input.ownerId) {
        await tx.insertInto("family_members").values({ family_id: fam.family.id, account_id: input.ownerId, role: "owner" }).execute();
        await tx.updateTable("families").set({ owner_claimed_at: new Date().toISOString() }).where("id", "=", fam.family.id).execute();
      }
      // 4)–5) номер, строка центра, согласия, право на книгу, журнал
      const row = await tx
        .insertInto("org_books")
        .values({
          org_id: orgId,
          number: await nextNumber(tx, orgId),
          family_id: fam.family.id,
          origin: second ? "second" : input.origin,
          plan: input.plan ?? "center",
          custody: input.ownerId ? "family" : "center",
          link_open: input.linkOpen ?? false,
          show_staff: show.staff,
          show_screen: show.screen,
          paid: "none",
          parent_id: parent?.orgBookId ?? null,
          parent_person: parent?.person ?? null,
          volunteer_id: input.volunteerId ?? null,
          idem,
        })
        .returning(BOOK_COLS)
        .executeTakeFirstOrThrow();
      // Ц7: отложить книгу с баланса. Журнал ссылается на строку книги, поэтому после неё; нечего отложить — откатываем всё
      const ledger = sqlLedger(tx);
      const paid = gift
        ? (await giftHeld(ledger, orgId, gift)) ? "held" : "none"
        : input.pay === "family" ? "none" : await holdBook(ledger, { id: org.id, billing: org.billing as OrgRow["billing"] }, row.id, input.actor);
      if (paid === null) throw new CenterBookError("balance_empty");
      const book = paid === "none" ? row : await tx.updateTable("org_books").set({ paid }).where("id", "=", row.id).returning(BOOK_COLS).executeTakeFirstOrThrow();
      if (gift) await tx.updateTable("org_links").set({ org_book_id: row.id }).where("id", "=", gift).execute();
      if (input.show)
        await tx
          .insertInto("org_show_consents")
          .values({ org_book_id: book.id, staff: show.staff, screen: show.screen, by: input.ownerId ? "owner" : "narrator", text_version: SHOW_TEXT_VERSION })
          .execute();
      if (input.consent) await tx.insertInto("family_consents").values({ family_id: fam.family.id, storyteller_id: fam.storyteller.id, ...input.consent }).execute();
      if (input.pay !== "family") await tx.insertInto("entitlements").values({ family_id: fam.family.id, sku: CENTER.bookSku, source: "org" }).execute();
      // Ц5: записали того, кого ждали, — его строка в списке старейшин больше не «ждём». Чужой или уже записанный id ничего не меняет
      if (input.elderId)
        await tx
          .updateTable("org_elders")
          .set({ status: "recorded", org_book_id: book.id })
          .where("id", "=", input.elderId)
          .where("org_id", "=", orgId)
          .where("status", "<>", "recorded")
          .execute();
      await logEvent(tx, orgId, input.actor, "book_created", book.id);
      return { repeated: false as const, book: asBook(book), fam };
    }).catch((e: unknown) => {
      if (isUnique(e) && idem) throw new CenterBookError("bad_request"); // тот же ключ у другого запроса — не создаём ничего
      throw e;
    });
    if (made.repeated) return made;
    return { repeated: false, book: made.book, ...(await finishFamily(this.db, made.fam, input.family)) };
  }
}

/** Ц7: начать подарок. Условие — на самой строке: из двух, кто нажал одновременно, книгу получит один. */
async function startGift(tx: DbOrTx, orgId: string, linkId: string | null | undefined): Promise<string> {
  if (!linkId) throw new CenterBookError("bad_request");
  const row = await tx
    .updateTable("org_links")
    .set({ status: "started", started_at: new Date().toISOString() })
    .where("id", "=", linkId)
    .where("org_id", "=", orgId)
    .where("kind", "=", "gift")
    .where("status", "in", ["created", "opened"])
    .returning("id")
    .executeTakeFirst();
  if (!row) throw new CenterBookError("link_used");
  return row.id;
}

/** Ц9 (§10.2): из древа этой книги центр может записать ещё одного: книга у центра, владельца нет, сотрудникам её читать разрешили. */
export async function canRecordFrom(tx: DbOrTx, row: Pick<OrgBookRow, "family_id" | "custody" | "show_staff">): Promise<boolean> {
  if (!row.family_id || row.custody !== "center" || !row.show_staff) return false;
  return !(await tx.selectFrom("family_members").select("account_id").where("family_id", "=", row.family_id).where("role", "=", "owner").executeTakeFirst());
}

/** Из чьего древа этот человек. Пока он ждал, книгу передали или закрыли показ — null: его книга начнётся как обычная, без связи. */
async function parentOfElder(tx: DbOrTx, orgId: string, elderId: string): Promise<{ orgBookId: string; person: string | null } | null> {
  const e = await tx.selectFrom("org_elders").select(["parent_id", "parent_person"]).where("id", "=", elderId).where("org_id", "=", orgId).where("status", "<>", "recorded").executeTakeFirst();
  if (!e?.parent_id) return null;
  const row = await tx.selectFrom("org_books").select(["id", "family_id", "custody", "show_staff"]).where("id", "=", e.parent_id).where("org_id", "=", orgId).forUpdate().executeTakeFirst();
  return row && (await canRecordFrom(tx, row as Pick<OrgBookRow, "family_id" | "custody" | "show_staff">)) ? { orgBookId: row.id, person: e.parent_person } : null;
}

export async function rowForUpdate(tx: DbOrTx, familyId: string): Promise<OrgBookRow | null> {
  const row = await tx.selectFrom("org_books").select(BOOK_COLS).where("family_id", "=", familyId).forUpdate().executeTakeFirst();
  return row ? asBook(row) : null;
}

/** Следующий № книги в центре: строка центра под замком, поэтому двух одинаковых не бывает. */
async function nextNumber(tx: DbOrTx, orgId: string): Promise<number> {
  const r = await tx
    .updateTable("orgs")
    .set((eb) => ({ book_seq: eb("book_seq", "+", 1) }))
    .where("id", "=", orgId)
    .returning("book_seq")
    .executeTakeFirstOrThrow();
  return r.book_seq;
}

/** Журнал центра: кто, что и вид:id — без имён и текстов. */
export async function writeEvent(tx: DbOrTx, orgId: string, actor: CenterActor, action: string, ref: string | null): Promise<void> {
  await tx.insertInto("org_events").values({ org_id: orgId, actor_kind: actor.kind, actor_ref: actor.ref ?? null, action, ref }).execute();
}

export const logEvent = (tx: DbOrTx, orgId: string, actor: CenterActor, action: string, bookId: string) => writeEvent(tx, orgId, actor, action, `book:${bookId}`);

// ---------------- для других областей (внутри их транзакций) ----------------

/** claimOwner: семья стала владельцем книги, которая была у центра, — строка (если есть) говорит то же, телефон старейшины центру больше не нужен. */
export async function bookClaimed(tx: DbOrTx, familyId: string, at: string): Promise<void> {
  const rows = await tx.updateTable("org_books").set({ custody: "family", handed_at: at }).where("family_id", "=", familyId).where("custody", "=", "center").returning("id").execute();
  for (const r of rows) await tx.updateTable("org_elders").set({ phone_enc: null }).where("org_book_id", "=", r.id).where("phone_enc", "is not", null).execute();
}

/**
 * Удаление семьи: строка остаётся центру как «Книга № N» без книги. id читаем до удаления (внешний ключ обнулит family_id), пишем
 * после — удаление, которое не состоялось, строку не трогает.
 */
export async function bookOfDeleted(tx: DbOrTx, familyId: string): Promise<() => Promise<void>> {
  // charge_family_id: семья отвязала книгу до первой главы, а теперь удаляет — отложенная книга тоже вернётся на баланс (А2)
  const id = (await tx.selectFrom("org_books").select("id").where((eb) => eb.or([eb("family_id", "=", familyId), eb("charge_family_id", "=", familyId)])).executeTakeFirst())?.id;
  const money = id ? await returnDeleted(tx, id) : null; // Ц7: первой главы не было — книга вернётся на баланс
  const row = id ? await tx.selectFrom("org_books").select(["id", "detached_at"]).where("id", "=", id).forUpdate().executeTakeFirst() : undefined;
  return async () => {
    if (!row) return;
    await money?.();
    await tx
      .updateTable("org_books")
      .set({ family_id: null, custody: "detached", link_open: false, show_staff: false, show_screen: false, detached_at: row.detached_at ?? new Date().toISOString(), charge_family_id: null })
      .where("id", "=", row.id)
      .execute();
    // Ц5: от книги остаётся «Книга № N» — и в списке старейшин её имени и телефона быть не должно
    await tx.deleteFrom("org_elders").where("org_book_id", "=", row.id).execute();
  };
}
