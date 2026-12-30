import "server-only";
// Ц1: центры в памяти процесса — локальный запуск без базы, тесты и e2e. Контракт — ./types.ts, двойник — ./sql.ts: одни и те же
// проверки гоняет lib/db/centers/store.test.ts. АКНЦ есть сразу, как после миграции.
import { randomUUID } from "node:crypto";
import type { Family, OrgBookRow, OrgBrandRow, OrgElderRow, OrgEvent, OrgHandoverRow, OrgInvoiceRow, OrgLinkRow, OrgRow } from "@/lib/types";
import { giftHeld, holdBook, releaseBook, releaseGift, spendBook } from "@/lib/centers/balance";
import { centerOf, inCenter, isKioskSource } from "@/lib/centers/books";
import { archiveOf, nextShow } from "@/lib/centers/consent";
import { AKNC, isOrgId, orgIdOf } from "@/lib/centers/ids";
import { CENTER, SHOW_TEXT_VERSION } from "@/lib/centers/settings";
import type { ConsentStore } from "@/lib/consent/store";
import type { NewEntitlement } from "@/lib/payments/store";
import { withCenterExtras } from "@/lib/source-rules";
import type { FamilyStore } from "../family/types";
import { withCenterDefaults } from "./book-defaults";
import { MemoryLedger } from "./money/ledger";
import { CenterBookError, type BookLock, type CenterActor, type CenterStore, type CreatedBook, type NewCenterBook, type ShowChange } from "./types";

/** Ц6: передача вместе с хэшем кода и своими книгами. */
export type MemoryHandover = OrgHandoverRow & { token_hmac: string; book_ids: string[] };

/** Соседние хранилища памяти: семьи, владельцы, согласия, права — те же карты, что у остальных ручек. */
export interface MemoryCenterDeps {
  families(): Map<string, Family>;
  create(): Pick<FamilyStore, "createFamily">;
  ownerOf(familyId: string): string | null;
  setOwner(familyId: string, accountId: string): void;
  consents(): Pick<ConsentStore, "add">;
  grant(row: NewEntitlement): Promise<void>;
  /** А2: чья ссылка-приглашение у книги (org_families) */
  invitedBy?(familyId: string): Promise<string | null>;
}

const orgRow = (o: Partial<OrgRow> & Pick<OrgRow, "id" | "name">): OrgRow => ({
  kind: "community",
  country: "KZ",
  city: null,
  status: "active",
  contact_enc: null,
  data_region: "eu",
  tz: "Asia/Almaty",
  billing: "balance",
  pin_login: false,
  book_seq: 0,
  setup_step: 0,
  created_by: null,
  created_at: new Date().toISOString(),
  submitted_at: null,
  active_at: null,
  leaving_at: null,
  closed_at: null,
  decline_reason: null,
  ...o,
});

export class MemoryCenterStore implements CenterStore {
  orgs = new Map<string, OrgRow>([[AKNC, orgRow({ id: AKNC, name: "АКНЦ", kind: "culture", city: "Алматы", billing: "free", pin_login: true })]]);
  brands = new Map<string, OrgBrandRow>([
    [AKNC, { org_id: AKNC, logo_path: null, color: "walnut", greeting: {}, langs: ["ru", "ko"], packs: ["koryo"], idle: "covers", updated_at: new Date().toISOString() }],
  ]);
  /** id строки → строка; ключ повтора — рядом */
  rows = new Map<string, OrgBookRow>();
  idem = new Map<string, string>();
  consentLog: { org_book_id: string; staff: boolean; screen: boolean; by: string; text_version: string; at: string }[] = [];
  events: (OrgEvent & { at: string })[] = [];

  /** Ц5: список старейшин — здесь, потому что его правят и создание книги, и передача семье */
  elders = new Map<string, OrgElderRow>();
  /** Ц6: передачи семье — здесь же: их число читают список книг и сводка */
  handovers = new Map<string, MemoryHandover>();

  /** Ц7: деньги центра — здесь, потому что книгу откладывают и подарок гасят вместе с созданием книги (хранилище — ./money) */
  ledger = new MemoryLedger();
  links = new Map<string, OrgLinkRow & { token_hmac: string }>();
  invoices = new Map<string, OrgInvoiceRow & { idem: string }>();
  /** А2 (в базе — org_books.charge_family_id): книга, отвязанная до первой главы → семья, чью первую главу ждёт списание */
  chargeFamily = new Map<string, string>();

  constructor(private deps: MemoryCenterDeps) {}

  private elderOf(bookId: string): OrgElderRow[] {
    return [...this.elders.values()].filter((e) => e.org_book_id === bookId);
  }

  /** Для тестов и e2e: ещё один центр. */
  addOrg(o: Partial<OrgRow> & Pick<OrgRow, "id" | "name">): OrgRow {
    const row = orgRow(o);
    this.orgs.set(row.id, row);
    return row;
  }

  async org(orgId: string) {
    return structuredClone(this.orgs.get(orgId) ?? null);
  }

  async brand(orgId: string) {
    return structuredClone(this.brands.get(orgId) ?? null);
  }

  private live(orgId: string) {
    return this.settle().filter((r) => r.org_id === orgId && r.family_id && (r.custody === "center" || r.custody === "family"));
  }

  /** В базе custody меняет claimOwner той же транзакцией; здесь — при чтении: появился владелец, книга у семьи. */
  private settle(): OrgBookRow[] {
    const all = [...this.rows.values()];
    for (const r of all) {
      if (r.custody !== "center" || !r.family_id || !this.deps.ownerOf(r.family_id)) continue;
      Object.assign(r, { custody: "family", handed_at: new Date().toISOString() });
      for (const e of this.elderOf(r.id)) e.phone_enc = null;
    }
    return all;
  }

  private rowOf(familyId: string): OrgBookRow | null {
    return this.settle().find((r) => r.family_id === familyId) ?? null;
  }

  async books(orgId: string) {
    return structuredClone(this.live(orgId).sort((a, b) => b.created_at.localeCompare(a.created_at) || b.number - a.number));
  }

  async familyIds(orgId: string) {
    return [...this.deps.families().values()].filter((f) => inCenter(orgId, centerOf(f, this.rowOf(f.id)))).map((f) => f.id);
  }

  async closedBook(orgId: string, number: number) {
    return structuredClone(this.settle().find((r) => r.org_id === orgId && r.number === number && r.family_id && r.custody === "closed") ?? null);
  }

  async book(orgId: string, familyId: string) {
    return structuredClone(this.live(orgId).find((r) => r.family_id === familyId) ?? null);
  }

  async cameFrom(familyId: string) {
    const f = this.deps.families().get(familyId);
    if (!f) return null;
    return this.rowOf(familyId)?.org_id ?? (isKioskSource(f.source) ? AKNC : orgIdOf(await this.deps.invitedBy?.(familyId)));
  }

  async rowsOf(familyIds: readonly string[]) {
    return new Map(this.settle().flatMap((r) => (r.family_id && familyIds.includes(r.family_id) ? [[r.family_id, structuredClone(r)] as const] : [])));
  }

  async lockOf(familyId: string): Promise<BookLock | null> {
    const r = this.rowOf(familyId);
    if (!r || (r.custody !== "center" && r.custody !== "closed")) return null;
    if ((r.custody === "center" && r.link_open) || this.deps.ownerOf(familyId)) return null;
    return { orgId: r.org_id, custody: r.custody };
  }

  private add(orgId: string, o: Pick<OrgBookRow, "family_id" | "origin"> & Partial<OrgBookRow>): OrgBookRow {
    const org = this.orgs.get(orgId)!;
    org.book_seq += 1;
    const row: OrgBookRow = {
      id: randomUUID(),
      org_id: orgId,
      number: org.book_seq,
      plan: "center",
      custody: "center",
      link_open: false,
      show_staff: false,
      show_screen: false,
      paid: "none",
      parent_id: null,
      parent_person: null,
      volunteer_id: null,
      asked_at: null,
      created_at: new Date().toISOString(),
      first_chapter_at: null,
      handed_at: null,
      detached_at: null,
      closed_at: null,
      ...o,
    };
    this.rows.set(row.id, row);
    return row;
  }

  private ensure(familyId: string): OrgBookRow | null {
    const found = this.rowOf(familyId);
    if (found) return found;
    const f = this.deps.families().get(familyId);
    if (!f || !isKioskSource(f.source)) return null;
    const custody = this.deps.ownerOf(familyId) ? "family" : "center";
    return this.add(AKNC, { family_id: familyId, origin: "legacy", custody, link_open: true, paid: "legacy", show_staff: f.archive_consent, show_screen: f.archive_consent });
  }

  async ensureRow(familyId: string) {
    return structuredClone(this.ensure(familyId));
  }

  async setShow(orgId: string, familyId: string, change: ShowChange) {
    const row = this.rowOf(familyId) ?? (orgId === AKNC ? this.ensure(familyId) : null);
    const next = row && row.org_id === orgId ? nextShow(row, change) : null;
    if (!row || !next) return null;
    row.show_staff = next.staff;
    row.show_screen = next.screen;
    this.consentLog.push({ org_book_id: row.id, ...next, by: change.by, text_version: SHOW_TEXT_VERSION, at: new Date().toISOString() });
    const f = this.deps.families().get(familyId);
    if (f && isKioskSource(f.source)) f.archive_consent = archiveOf(next);
    this.log(orgId, change.actor, "show_changed", row.id);
    return structuredClone(row);
  }

  private log(orgId: string, actor: CenterActor, action: string, bookId: string) {
    this.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref: `book:${bookId}`, at: new Date().toISOString() });
  }

  async createBook(orgId: string, input: NewCenterBook): Promise<CreatedBook> {
    const idem = input.idem ? `${orgId}:${input.idem}` : null;
    const before = idem ? this.rows.get(this.idem.get(idem) ?? "") : undefined;
    if (before) return { repeated: true, book: structuredClone(before) };
    const org = this.orgs.get(orgId);
    if (!isOrgId(orgId) || org?.status !== "active") throw new CenterBookError("org_closed");
    const elder = input.elderId ? this.elders.get(input.elderId) : undefined;
    const waits = elder && elder.org_id === orgId && elder.status !== "recorded" ? elder : null;
    const from = waits?.parent_id ? this.settle().find((r) => r.id === waits.parent_id) : undefined;
    const second = from && this.canRecordFrom(from) ? { orgBookId: from.id, person: waits!.parent_person } : null;
    const parent = second ?? input.parent ?? null;
    if (parent && this.rows.get(parent.orgBookId)?.org_id !== orgId) throw new CenterBookError("bad_request");
    const id = randomUUID();
    const gift = input.pay === "gift" ? this.startGift(orgId, input.linkId) : null;
    const paid = gift ? ((await giftHeld(this.ledger, orgId, gift.id)) ? "held" : "none") : input.pay === "family" ? "none" : await holdBook(this.ledger, org, id, input.actor);
    if (paid === null) throw new CenterBookError("balance_empty");
    const show = input.show ?? { staff: false, screen: false };
    const kiosk = orgId === AKNC && !input.ownerId;
    const { family, storyteller } = await this.deps.create().createFamily(withCenterDefaults(orgId, input.family, this.brands.get(orgId)));
    const f = this.deps.families().get(family.id)!;
    f.source = kiosk ? "kiosk" : "family";
    f.archive_consent = kiosk && archiveOf(show);
    if (kiosk && org.billing === "balance") f.labs = withCenterExtras(f.labs);
    if (input.ownerId) this.deps.setOwner(f.id, input.ownerId);
    const book = this.add(orgId, {
      id,
      family_id: f.id,
      origin: second ? "second" : input.origin,
      plan: input.plan ?? "center",
      custody: input.ownerId ? "family" : "center",
      link_open: input.linkOpen ?? false,
      show_staff: show.staff,
      show_screen: show.screen,
      paid,
      parent_id: parent?.orgBookId ?? null,
      parent_person: parent?.person ?? null,
      volunteer_id: input.volunteerId ?? null,
    });
    if (gift) gift.org_book_id = book.id;
    if (idem) this.idem.set(idem, book.id);
    if (waits) Object.assign(waits, { status: "recorded", org_book_id: book.id });
    if (input.show) this.consentLog.push({ org_book_id: book.id, ...show, by: input.ownerId ? "owner" : "narrator", text_version: SHOW_TEXT_VERSION, at: book.created_at });
    if (input.consent) await this.deps.consents().add({ family_id: f.id, storyteller_id: storyteller.id, ...input.consent });
    if (input.pay !== "family") await this.deps.grant({ family_id: f.id, sku: CENTER.bookSku, source: "org", order_id: null });
    this.log(orgId, input.actor, "book_created", book.id);
    return { repeated: false, book: structuredClone(book), family: structuredClone(f), storyteller };
  }

  /** А2: сказка и язык — всем книгам АКНЦ (MoneyStore.startBalance). */
  openExtras(): void {
    for (const f of this.deps.families().values()) if (isKioskSource(f.source)) f.labs = withCenterExtras(f.labs);
  }

  /** Ц9 (§10.2): из древа этой книги центр может записать ещё одного человека. */
  canRecordFrom(r: OrgBookRow): boolean {
    return Boolean(r.family_id) && r.custody === "center" && r.show_staff && !this.deps.ownerOf(r.family_id!);
  }

  private startGift(orgId: string, linkId: string | null | undefined): OrgLinkRow {
    if (!linkId) throw new CenterBookError("bad_request");
    const l = this.links.get(linkId);
    if (!l || l.org_id !== orgId || l.kind !== "gift" || (l.status !== "created" && l.status !== "opened")) throw new CenterBookError("link_used");
    return Object.assign(l, { status: "started" as const, started_at: new Date().toISOString() });
  }

  /** Удаление семьи (в базе — bookOfDeleted): строка остаётся без книги, отложенная книга возвращается на баланс. */
  async detachDeleted(familyId: string, chapterAt: string | null = null): Promise<void> {
    const owed = [...this.chargeFamily].find(([, f]) => f === familyId)?.[0];
    const r = this.rowOf(familyId) ?? this.rows.get(owed ?? "");
    if (!r) return;
    this.chargeFamily.delete(r.id);
    if (r.paid === "held") {
      const link = [...this.links.values()].find((l) => l.org_book_id === r.id && l.status === "started");
      if (chapterAt) {
        await spendBook(this.ledger, r.org_id, r.id, link?.id ?? null, { kind: "job", ref: null });
        Object.assign(r, { paid: "spent", first_chapter_at: chapterAt });
        if (link) Object.assign(link, { status: "spent", spent_at: new Date().toISOString() });
      } else if (link) {
        await releaseGift(this.ledger, r.org_id, link.id, { kind: "job", ref: null }, r.id);
        Object.assign(link, { status: "revoked", revoked_at: new Date().toISOString() });
      } else await releaseBook(this.ledger, r.org_id, r.id, { kind: "job", ref: null });
      if (!chapterAt) r.paid = "none";
    }
    this.detachRow(r);
  }

  /** Книги у центра больше нет, в списке остаётся её номер. Деньги не трогает: отвязанная семьёй книга остаётся оплаченной (Ц6). */
  detachRow(r: OrgBookRow): void {
    if (r.paid === "held" && r.family_id) this.chargeFamily.set(r.id, r.family_id);
    for (const e of this.elderOf(r.id)) this.elders.delete(e.id);
    Object.assign(r, { family_id: null, custody: "detached", link_open: false, show_staff: false, show_screen: false, detached_at: r.detached_at ?? new Date().toISOString() });
  }

  /** Уход центра (в базе — closeMoney): неиспользованные подарки вернулись на баланс, ссылка общины выключена, счета отменены. */
  async closeMoney(orgId: string, actor: CenterActor): Promise<void> {
    const at = new Date().toISOString();
    for (const l of this.links.values()) {
      if (l.org_id !== orgId || l.revoked_at || (l.status !== "created" && l.status !== "opened")) continue;
      Object.assign(l, { status: "revoked", revoked_at: at });
      if (l.kind === "gift") await releaseGift(this.ledger, orgId, l.id, actor);
    }
    for (const i of this.invoices.values()) if (i.org_id === orgId && i.status === "issued") Object.assign(i, { status: "cancelled", cancelled_at: at });
  }
}
