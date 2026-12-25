import "server-only";
// Ц5: список книг, просьбы о доступе и старейшины на Kysely. Контракт — ./types.ts, двойник в памяти — ./memory.ts.
import { AKNC, isOrgId } from "@/lib/centers/ids";
import type { BookPlan, OrgBookRow, OrgElderRow } from "@/lib/types";
import { withTx, type DbOrTx } from "../../sql/core";
import { livesHere, ofCenter, volunteersOf } from "../query";
import { canRecordFrom, logEvent, rowForUpdate, SqlCenterStore, writeEvent } from "../sql";
import { BOOK_COLS, type CenterActor } from "../types";
import { answeredBy, canAsk, progressOf, retryAt, type StoryMark } from "./rules";
import type { Answer, AskResult, CenterBooksStore, CenterListRow, ElderPatch, ElderToday, GoneBook, NewElderRow, OpenRequest, Purged, SecondPeople, SecondResult, SecondRow, Wants } from "./types";

const ELDER_COLS = ["id", "org_id", "name_enc", "phone_enc", "visit_on", "volunteer_id", "status", "agreed_at", "org_book_id", "delete_after", "created_at", "parent_id", "parent_person", "birth_year"] as const;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function groupBy<T extends { family_id: string }>(rows: readonly T[]): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const r of rows) out.set(r.family_id, [...(out.get(r.family_id) ?? []), r]);
  return out;
}

export class SqlCenterBooksStore implements CenterBooksStore {
  constructor(private db: DbOrTx) {}

  async list(orgId: string, familyId?: string): Promise<CenterListRow[]> {
    if (!isOrgId(orgId) || (familyId !== undefined && !UUID.test(familyId))) return [];
    const own = () => {
      const q = this.db.selectFrom("families").where((eb) => ofCenter(eb, orgId, true));
      return familyId ? q.where("families.id", "=", familyId) : q;
    };
    const ids = () => own().select("families.id");
    // Колонки перечислены поимённо: названий глав, текстов и адресов записи в этом списке нет (§4.6)
    const [families, rows, tellers, stories, owners, waiting, asked] = await Promise.all([
      own().select(["families.id", "families.is_demo", "families.archive_consent", "families.created_at", "families.deletion_scheduled_at"]).execute(),
      this.db.selectFrom("org_books").select(BOOK_COLS).where("org_id", "=", orgId).where("family_id", "in", ids()).execute(),
      this.db.selectFrom("storytellers").select(["id", "family_id", "name"]).where("family_id", "in", ids()).orderBy("created_at").orderBy("id").execute(),
      this.db.selectFrom("stories").select(["family_id", "storyteller_id", "question_id", "block", "status", "parent_story_id", "created_at"]).where("family_id", "in", ids()).execute(),
      this.db.selectFrom("family_members").select("family_id").where("role", "=", "owner").where("family_id", "in", ids()).execute(),
      this.db
        .selectFrom("org_handover_books")
        .innerJoin("org_handovers", "org_handovers.id", "org_handover_books.handover_id")
        .innerJoin("org_books", "org_books.id", "org_handover_books.org_book_id")
        .select("org_books.id")
        .where("org_books.org_id", "=", orgId)
        .where("org_handovers.status", "=", "waiting")
        .execute(),
      this.db
        .selectFrom("org_access_requests")
        .innerJoin("org_books", "org_books.id", "org_access_requests.org_book_id")
        .select("org_books.id")
        .where("org_books.org_id", "=", orgId)
        .where("org_access_requests.answer", "is", null)
        .execute(),
    ]);
    const rowOf = new Map(rows.map((r) => [r.family_id!, r as unknown as OrgBookRow]));
    const tellerOf = groupBy(tellers);
    const storiesOf = groupBy(stories);
    const owned = new Set(owners.map((o) => o.family_id));
    const [waits, asks] = [new Set(waiting.map((w) => w.id)), new Set(asked.map((a) => a.id))];
    return families
      .map((f): CenterListRow => {
        const row = rowOf.get(f.id) ?? null;
        const teller = tellerOf.get(f.id)?.[0];
        const own = storiesOf.get(f.id) ?? [];
        return {
          row,
          familyId: f.id,
          name: teller?.name ?? "",
          demo: f.is_demo,
          archive: f.archive_consent,
          progress: progressOf(own as unknown as StoryMark[], teller?.id ?? null),
          hasOwner: owned.has(f.id),
          handoverWaiting: Boolean(row && waits.has(row.id)),
          asked: Boolean(row && asks.has(row.id)),
          deletionAt: f.deletion_scheduled_at,
          createdAt: row?.created_at ?? f.created_at,
          lastAt: own.reduce((at, s) => (s.created_at > at ? s.created_at : at), f.created_at),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || (b.row?.number ?? 0) - (a.row?.number ?? 0));
  }

  async gone(orgId: string): Promise<GoneBook[]> {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db
      .selectFrom("org_books")
      .select(["id", "number", "origin", "paid", "detached_at"])
      .where("org_id", "=", orgId)
      .where((eb) => eb.or([eb("custody", "=", "detached"), eb.and([eb.not(livesHere(eb)), eb("custody", "<>", "closed")])]))
      .orderBy("number", "desc")
      .execute();
    return rows.map((r) => ({ id: r.id, number: r.number, origin: r.origin as GoneBook["origin"], paid: r.paid as GoneBook["paid"], detachedAt: r.detached_at }));
  }

  async setPlan(orgId: string, familyId: string, plan: BookPlan, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(familyId)) return null;
    return withTx(this.db, async (tx) => {
      const row = await this.actOn(tx, orgId, familyId);
      if (!row || row.custody !== "center") return null;
      if (row.plan === plan) return row;
      const saved = await tx.updateTable("org_books").set({ plan }).where("id", "=", row.id).returning(BOOK_COLS).executeTakeFirstOrThrow();
      await logEvent(tx, orgId, actor, "plan_changed", row.id);
      return saved as unknown as OrgBookRow;
    });
  }

  /** Строка книги этого центра под замком; у старой книги АКНЦ действие заводит строку (§3.5). */
  private async actOn(tx: DbOrTx, orgId: string, familyId: string): Promise<OrgBookRow | null> {
    const row = (await rowForUpdate(tx, familyId)) ?? (orgId === AKNC ? await new SqlCenterStore(tx).ensureRow(familyId) : null);
    return row && row.org_id === orgId ? row : null;
  }

  async ask(orgId: string, familyId: string, wants: Wants, by: string | null, actor: CenterActor): Promise<AskResult | null> {
    if (!isOrgId(orgId) || !UUID.test(familyId) || (!wants.staff && !wants.screen)) return null;
    return withTx(this.db, async (tx) => {
      const f = await tx.selectFrom("families").select("archive_consent").where("id", "=", familyId).where("moved_to", "is", null).executeTakeFirst();
      // показ у старой книги уже разрешён — просить не о чем, и строку ради отказа не заводим
      if (!f || (f.archive_consent && !(await rowForUpdate(tx, familyId)))) return null;
      const row = await this.actOn(tx, orgId, familyId);
      if (!row || !canAsk(row)) return null;
      const now = new Date().toISOString();
      const cutoff = new Date(2 * Date.parse(now) - Date.parse(retryAt(now))).toISOString();
      // §4.5: условие — в самом обновлении: из двух одновременных нажатий проходит одно
      const saved = await tx
        .updateTable("org_books")
        .set({ asked_at: now })
        .where("id", "=", row.id)
        .where("org_id", "=", orgId)
        .where((eb) => eb.or([eb("asked_at", "is", null), eb("asked_at", "<", cutoff)]))
        .returning(BOOK_COLS)
        .executeTakeFirst();
      if (!saved) return { r: "wait" as const, askedAt: row.asked_at!, retryAt: retryAt(row.asked_at!) };
      const { id } = await tx
        .insertInto("org_access_requests")
        .values({ org_book_id: row.id, want_staff: wants.staff, want_screen: wants.screen, asked_by: by, asked_at: now })
        .returning("id")
        .executeTakeFirstOrThrow();
      await logEvent(tx, orgId, actor, "access_asked", row.id);
      return { r: "ok" as const, requestId: id, row: saved as unknown as OrgBookRow };
    });
  }

  // ---------------- старейшины ----------------

  async elders(orgId: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db.selectFrom("org_elders").select(ELDER_COLS).where("org_id", "=", orgId).orderBy("created_at", "desc").orderBy("id").execute();
    return rows as unknown as OrgElderRow[];
  }

  async eldersToday(orgId: string, day: string): Promise<ElderToday[]> {
    if (!isOrgId(orgId)) return [];
    return this.db
      .selectFrom("org_elders")
      .select(["id", "name_enc", "visit_on", "volunteer_id", "birth_year"])
      .where("org_id", "=", orgId)
      .where("status", "=", "waiting")
      .where("visit_on", "=", day)
      .orderBy("created_at")
      .orderBy("id")
      .execute();
  }

  private async volunteerOk(tx: DbOrTx, orgId: string, id: string | null | undefined): Promise<boolean> {
    if (!id) return true;
    if (!UUID.test(id)) return false;
    return Boolean(await tx.selectFrom("kiosk_volunteers").select("id").where("id", "=", id).where((eb) => volunteersOf(eb, orgId)).executeTakeFirst());
  }

  async addElder(orgId: string, e: NewElderRow) {
    if (!isOrgId(orgId)) return false;
    return withTx(this.db, async (tx) => {
      if (!(await this.volunteerOk(tx, orgId, e.volunteerId))) return false;
      const made = await tx
        .insertInto("org_elders")
        .values({ id: e.id, org_id: orgId, name_enc: e.nameEnc, phone_enc: e.phoneEnc, visit_on: e.visitOn, volunteer_id: e.volunteerId, agreed_by: e.by, created_by: e.by, delete_after: e.deleteAfter })
        .onConflict((oc) => oc.column("id").doNothing())
        .returning("id")
        .executeTakeFirst();
      if (!made) return Boolean(await tx.selectFrom("org_elders").select("id").where("id", "=", e.id).where("org_id", "=", orgId).executeTakeFirst()); // повтор нажатия (#1922)
      await writeEvent(tx, orgId, e.actor, "elder_added", `elder:${e.id}`);
      return true;
    });
  }

  async startSecond(orgId: string, e: SecondRow): Promise<SecondResult> {
    if (!isOrgId(orgId) || !UUID.test(e.familyId) || !UUID.test(e.person)) return "closed";
    return withTx(this.db, async (tx) => {
      // замок строки книги: два нажатия на одного человека идут по одному, и передать книгу в этот миг нельзя
      const parent = await this.actOn(tx, orgId, e.familyId);
      if (!parent || !(await canRecordFrom(tx, parent))) return "closed";
      const of = (q: "org_books" | "org_elders") => tx.selectFrom(q).select("id").where("parent_id", "=", parent.id).where("parent_person", "=", e.person);
      if (await of("org_books").where("family_id", "is not", null).executeTakeFirst()) return "has_book";
      if (await of("org_elders").where("status", "=", "waiting").executeTakeFirst()) return "waiting";
      await tx
        .insertInto("org_elders")
        .values({ id: e.id, org_id: orgId, name_enc: e.nameEnc, phone_enc: e.phoneEnc, visit_on: e.visitOn, volunteer_id: null, agreed_by: e.by, created_by: e.by, delete_after: e.deleteAfter, parent_id: parent.id, parent_person: e.person, birth_year: e.birthYear })
        .execute();
      await writeEvent(tx, orgId, e.actor, "elder_added", `elder:${e.id}`);
      return "ok";
    });
  }

  async secondPeople(orgId: string, familyId: string): Promise<SecondPeople> {
    const out: SecondPeople = new Map();
    if (!isOrgId(orgId) || !UUID.test(familyId)) return out;
    const parent = (await this.db.selectFrom("org_books").select("id").where("org_id", "=", orgId).where("family_id", "=", familyId).executeTakeFirst())?.id;
    if (!parent) return out;
    const [waiting, books] = await Promise.all([
      this.db.selectFrom("org_elders").select(["id", "parent_person"]).where("org_id", "=", orgId).where("parent_id", "=", parent).where("status", "=", "waiting").execute(),
      this.db.selectFrom("org_books").select(["id", "family_id", "number", "parent_person"]).select((eb) => livesHere(eb).as("here")).where("org_id", "=", orgId).where("parent_id", "=", parent).where("family_id", "is not", null).execute(),
    ]);
    for (const w of waiting) if (w.parent_person) out.set(w.parent_person, { waiting: w.id, bookId: null, familyId: null, number: null });
    for (const b of books) if (b.parent_person) out.set(b.parent_person, { waiting: null, bookId: b.id, familyId: b.here ? b.family_id : null, number: b.number });
    return out;
  }

  async updateElder(orgId: string, id: string, p: ElderPatch, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return false;
    return withTx(this.db, async (tx) => {
      if (!(await this.volunteerOk(tx, orgId, p.volunteerId))) return false;
      const set = {
        ...(p.visitOn !== undefined ? { visit_on: p.visitOn } : {}),
        ...(p.volunteerId !== undefined ? { volunteer_id: p.volunteerId } : {}),
        ...(p.deleteAfter ? { delete_after: p.deleteAfter } : {}),
        ...(p.status ? { status: p.status } : {}),
      };
      if (!Object.keys(set).length) return false;
      const row = await tx.updateTable("org_elders").set(set).where("id", "=", id).where("org_id", "=", orgId).where("status", "<>", "recorded").returning("id").executeTakeFirst();
      if (row) await writeEvent(tx, orgId, actor, "elder_changed", `elder:${id}`);
      return Boolean(row);
    });
  }

  async removeElder(orgId: string, id: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return false;
    return withTx(this.db, async (tx) => {
      const row = await tx.deleteFrom("org_elders").where("id", "=", id).where("org_id", "=", orgId).returning("id").executeTakeFirst();
      if (row) await writeEvent(tx, orgId, actor, "elder_removed", `elder:${id}`);
      return Boolean(row);
    });
  }

  // ---------------- семья ----------------

  async openRequest(familyId: string): Promise<OpenRequest | null> {
    if (!UUID.test(familyId)) return null;
    const r = await this.db
      .selectFrom("org_access_requests")
      .innerJoin("org_books", "org_books.id", "org_access_requests.org_book_id")
      .innerJoin("orgs", "orgs.id", "org_books.org_id")
      .select(["org_access_requests.id", "org_access_requests.want_staff", "org_access_requests.want_screen", "org_access_requests.asked_at", "orgs.id as org_id", "orgs.name"])
      .where("org_books.family_id", "=", familyId)
      .where("org_books.custody", "in", ["center", "family"])
      .where("org_access_requests.answer", "is", null)
      .orderBy("org_access_requests.asked_at", "desc")
      .limit(1)
      .executeTakeFirst();
    return r ? { id: r.id, orgId: r.org_id, center: r.name, wants: { staff: r.want_staff, screen: r.want_screen }, askedAt: r.asked_at } : null;
  }

  async answer(familyId: string, requestId: string, a: Answer) {
    if (!UUID.test(familyId) || !UUID.test(requestId)) return false;
    return withTx(this.db, async (tx) => {
      const row = await rowForUpdate(tx, familyId);
      if (!row) return false;
      const req = await tx
        .selectFrom("org_access_requests")
        .select(["want_staff", "want_screen"])
        .where("id", "=", requestId)
        .where("org_book_id", "=", row.id)
        .where("answer", "is", null)
        .executeTakeFirst();
      if (!req) return false;
      if (a.yes) {
        const change = { staff: req.want_staff || null, screen: req.want_screen || null, by: answeredBy(row.custody, a.by), actor: a.actor };
        if (!(await new SqlCenterStore(tx).setShow(row.org_id, familyId, change))) return false; // так ответить нельзя — ничего не записано
      }
      // прежние просьбы без ответа закрывает тот же ответ: вопрос у семьи один
      await tx
        .updateTable("org_access_requests")
        .set({ answer: a.yes ? "yes" : "no", answered_by: a.accountId, answered_at: new Date().toISOString() })
        .where("org_book_id", "=", row.id)
        .where("answer", "is", null)
        .execute();
      await logEvent(tx, row.org_id, a.actor, a.yes ? "access_yes" : "access_no", row.id);
      return true;
    });
  }

  // ---------------- уборка ----------------

  async purge(today: string, recipientsBefore: string): Promise<Purged> {
    const custody = (db: DbOrTx, in_: string[]) => db.selectFrom("org_books").select("org_books.id").where("org_books.custody", "in", in_);
    const count = (r: { numDeletedRows?: bigint; numUpdatedRows?: bigint }) => Number(r.numDeletedRows ?? r.numUpdatedRows ?? 0);
    const gone = await this.db.deleteFrom("org_elders").where("status", "<>", "recorded").where("delete_after", "<=", today).executeTakeFirst();
    // страховка: то же делают передача, отвязка и удаление своей транзакцией
    const left = await this.db
      .deleteFrom("org_elders")
      .where("status", "=", "recorded")
      .where((eb) => eb.or([eb("org_book_id", "is", null), eb("org_book_id", "in", custody(this.db, ["detached"]))]))
      .executeTakeFirst();
    const phones = await this.db.updateTable("org_elders").set({ phone_enc: null }).where("phone_enc", "is not", null).where("org_book_id", "in", custody(this.db, ["family", "closed"])).executeTakeFirst();
    const recipients = await this.db
      .updateTable("org_links")
      .set({ recipient_enc: null })
      .where("recipient_enc", "is not", null)
      .where((eb) => eb.or([eb("spent_at", "<", recipientsBefore), eb("revoked_at", "<", recipientsBefore)]))
      .executeTakeFirst();
    return { elders: count(gone) + count(left), phones: count(phones), recipients: count(recipients) };
  }
}
