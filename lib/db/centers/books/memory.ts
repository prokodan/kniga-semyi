import "server-only";
// Ц5: список книг, просьбы о доступе и старейшины в памяти процесса — запуск без базы, тесты и e2e. Контракт — ./types.ts, двойник —
// ./sql.ts. Строки книг, журнал и старейшины — те же, что у MemoryCenterStore.
import { AKNC, isOrgId } from "@/lib/centers/ids";
import { deletionScheduledAt } from "@/lib/db/cabinet";
import type { BookPlan, Family, OrgBookRow, OrgElderRow, Story, Storyteller } from "@/lib/types";
import type { MemoryCenterStore } from "../memory";
import type { CenterActor } from "../types";
import { answeredBy, canAsk, progressOf, retryAt } from "./rules";
import type { Answer, AskResult, CenterBooksStore, CenterListRow, ElderPatch, ElderToday, GoneBook, NewElderRow, OpenRequest, Purged, SecondPeople, SecondResult, SecondRow, Wants } from "./types";

export interface MemoryBooksDeps {
  family(id: string): Family | null;
  tellers(): Iterable<Storyteller>;
  stories(): Iterable<Story>;
  ownerOf(familyId: string): string | null;
}

interface RequestRow {
  id: string;
  org_book_id: string;
  wants: Wants;
  asked_at: string;
  answer: "yes" | "no" | null;
}

const at = () => new Date().toISOString();

export class MemoryCenterBooksStore implements CenterBooksStore {
  requests: RequestRow[] = [];

  constructor(
    private center: MemoryCenterStore,
    private deps: MemoryBooksDeps,
  ) {}

  private write(orgId: string, actor: CenterActor, action: string, ref: string) {
    this.center.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref, at: at() });
  }

  /** Сама строка, а не копия: правки — в памяти MemoryCenterStore. */
  private row(id: string): OrgBookRow {
    return this.center.rows.get(id)!;
  }

  async list(orgId: string, familyId?: string): Promise<CenterListRow[]> {
    const ids = (await this.center.familyIds(orgId)).filter((id) => !familyId || id === familyId);
    const rows = await this.center.rowsOf(ids);
    const tellers = [...this.deps.tellers()].sort((a, b) => a.created_at.localeCompare(b.created_at));
    const stories = [...this.deps.stories()];
    const doomed = new Map(await Promise.all(ids.map(async (id) => [id, await deletionScheduledAt(id)] as const))); // в памяти удаления нет, метка живёт в базе
    return ids
      .map((id): CenterListRow => {
        const f = this.deps.family(id)!;
        const row = rows.get(id) ?? null;
        const teller = tellers.find((t) => t.family_id === id);
        const own = stories.filter((s) => s.family_id === id);
        return {
          row,
          familyId: id,
          name: teller?.name ?? "",
          demo: f.is_demo,
          archive: f.archive_consent,
          progress: progressOf(own, teller?.id ?? null),
          hasOwner: this.deps.ownerOf(id) !== null,
          handoverWaiting: Boolean(row && [...this.center.handovers.values()].some((h) => h.status === "waiting" && h.book_ids.includes(row.id))),
          asked: Boolean(row && this.requests.some((r) => r.org_book_id === row.id && !r.answer)),
          deletionAt: doomed.get(id) ?? null,
          createdAt: row?.created_at ?? f.created_at,
          lastAt: own.reduce((last, s) => (s.created_at > last ? s.created_at : last), f.created_at),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || (b.row?.number ?? 0) - (a.row?.number ?? 0));
  }

  async gone(orgId: string): Promise<GoneBook[]> {
    return [...this.center.rows.values()]
      .filter((r) => r.org_id === orgId && (r.custody === "detached" || (!r.family_id && r.custody !== "closed")))
      .sort((a, b) => b.number - a.number)
      .map((r) => ({ id: r.id, number: r.number, origin: r.origin, paid: r.paid, detachedAt: r.detached_at }));
  }

  private async actOn(orgId: string, familyId: string): Promise<OrgBookRow | null> {
    const found = (await this.center.rowsOf([familyId])).get(familyId) ?? (orgId === AKNC ? await this.center.ensureRow(familyId) : null);
    return found && found.org_id === orgId ? this.row(found.id) : null;
  }

  async setPlan(orgId: string, familyId: string, plan: BookPlan, actor: CenterActor) {
    const row = await this.actOn(orgId, familyId);
    if (!row || row.custody !== "center") return null;
    if (row.plan !== plan) {
      row.plan = plan;
      this.write(orgId, actor, "plan_changed", `book:${row.id}`);
    }
    return structuredClone(row);
  }

  async ask(orgId: string, familyId: string, wants: Wants, _by: string | null, actor: CenterActor): Promise<AskResult | null> {
    if (!isOrgId(orgId) || (!wants.staff && !wants.screen)) return null;
    const f = this.deps.family(familyId);
    if (!f || (f.archive_consent && !(await this.center.rowsOf([familyId])).size)) return null;
    const row = await this.actOn(orgId, familyId);
    if (!row || !canAsk(row)) return null;
    if (row.asked_at && retryAt(row.asked_at) >= at()) return { r: "wait", askedAt: row.asked_at, retryAt: retryAt(row.asked_at) };
    row.asked_at = at();
    const req: RequestRow = { id: crypto.randomUUID(), org_book_id: row.id, wants: { ...wants }, asked_at: row.asked_at, answer: null };
    this.requests.push(req);
    this.write(orgId, actor, "access_asked", `book:${row.id}`);
    return { r: "ok", requestId: req.id, row: structuredClone(row) };
  }

  async elders(orgId: string) {
    await this.center.books(orgId); // владелец появился — телефон стёрт
    return structuredClone([...this.center.elders.values()].filter((e) => e.org_id === orgId).sort((a, b) => b.created_at.localeCompare(a.created_at)));
  }

  async eldersToday(orgId: string, day: string): Promise<ElderToday[]> {
    return [...this.center.elders.values()]
      .filter((e) => e.org_id === orgId && e.status === "waiting" && e.visit_on === day)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map(({ id, name_enc, visit_on, volunteer_id, birth_year }) => ({ id, name_enc, visit_on, volunteer_id, birth_year }));
  }

  async addElder(orgId: string, e: NewElderRow) {
    if (!isOrgId(orgId) || !this.center.orgs.has(orgId)) return false;
    const before = this.center.elders.get(e.id);
    if (before) return before.org_id === orgId; // повтор нажатия (#1922)
    this.putElder(orgId, e);
    return true;
  }

  private putElder(orgId: string, e: NewElderRow, second: Pick<OrgElderRow, "parent_id" | "parent_person" | "birth_year"> = { parent_id: null, parent_person: null, birth_year: null }) {
    const row: OrgElderRow = {
      id: e.id,
      org_id: orgId,
      name_enc: e.nameEnc,
      phone_enc: e.phoneEnc,
      visit_on: e.visitOn,
      volunteer_id: e.volunteerId,
      status: "waiting",
      agreed_at: at(),
      org_book_id: null,
      delete_after: e.deleteAfter,
      created_at: at(),
      ...second,
    };
    this.center.elders.set(row.id, row);
    this.write(orgId, e.actor, "elder_added", `elder:${e.id}`);
  }

  async startSecond(orgId: string, e: SecondRow): Promise<SecondResult> {
    const parent = await this.actOn(orgId, e.familyId);
    if (!parent || !this.center.canRecordFrom(parent)) return "closed";
    const people = this.peopleOf(parent.id).get(e.person); // без ожиданий до самой записи: два нажатия сразу — одна строка
    if (people) return people.bookId ? "has_book" : "waiting";
    this.putElder(orgId, { ...e, volunteerId: null }, { parent_id: parent.id, parent_person: e.person, birth_year: e.birthYear });
    return "ok";
  }

  async secondPeople(orgId: string, familyId: string): Promise<SecondPeople> {
    const parent = [...this.center.rows.values()].find((r) => r.org_id === orgId && r.family_id === familyId)?.id;
    return parent ? this.peopleOf(parent) : new Map();
  }

  private peopleOf(parent: string): SecondPeople {
    const out: SecondPeople = new Map();
    for (const w of this.center.elders.values()) if (w.parent_id === parent && w.parent_person && w.status === "waiting") out.set(w.parent_person, { waiting: w.id, bookId: null, familyId: null, number: null });
    for (const b of this.center.rows.values()) if (b.parent_id === parent && b.parent_person && b.family_id) out.set(b.parent_person, { waiting: null, bookId: b.id, familyId: b.family_id, number: b.number });
    return out;
  }

  async updateElder(orgId: string, id: string, p: ElderPatch, actor: CenterActor) {
    const row = this.center.elders.get(id);
    if (!row || row.org_id !== orgId || row.status === "recorded" || !Object.values(p).some((v) => v !== undefined)) return false;
    if (p.visitOn !== undefined) row.visit_on = p.visitOn;
    if (p.volunteerId !== undefined) row.volunteer_id = p.volunteerId;
    if (p.deleteAfter) row.delete_after = p.deleteAfter;
    if (p.status) row.status = p.status;
    this.write(orgId, actor, "elder_changed", `elder:${id}`);
    return true;
  }

  async removeElder(orgId: string, id: string, actor: CenterActor) {
    if (this.center.elders.get(id)?.org_id !== orgId) return false;
    this.center.elders.delete(id);
    this.write(orgId, actor, "elder_removed", `elder:${id}`);
    return true;
  }

  private async live(familyId: string): Promise<OrgBookRow | null> {
    const r = (await this.center.rowsOf([familyId])).get(familyId);
    return r && (r.custody === "center" || r.custody === "family") ? this.row(r.id) : null;
  }

  async openRequest(familyId: string): Promise<OpenRequest | null> {
    const row = await this.live(familyId);
    const req = row && this.requests.findLast((r) => r.org_book_id === row.id && !r.answer);
    return req ? { id: req.id, orgId: row.org_id, center: this.center.orgs.get(row.org_id)!.name, wants: { ...req.wants }, askedAt: req.asked_at } : null;
  }

  async answer(familyId: string, requestId: string, a: Answer) {
    const row = await this.live(familyId);
    const req = row && this.requests.find((r) => r.id === requestId && r.org_book_id === row.id && !r.answer);
    if (!row || !req) return false;
    if (a.yes && !(await this.center.setShow(row.org_id, familyId, { staff: req.wants.staff || null, screen: req.wants.screen || null, by: answeredBy(row.custody, a.by), actor: a.actor }))) return false;
    for (const r of this.requests) if (r.org_book_id === row.id && !r.answer) r.answer = a.yes ? "yes" : "no";
    this.write(row.org_id, a.actor, a.yes ? "access_yes" : "access_no", `book:${row.id}`);
    return true;
  }

  /** Подарков в памяти нет: их хранилище приносит Ц7. */
  async purge(today: string): Promise<Purged> {
    const done: Purged = { elders: 0, phones: 0, recipients: 0 };
    for (const e of [...this.center.elders.values()]) {
      const custody = e.org_book_id ? this.center.rows.get(e.org_book_id)?.custody : undefined;
      if (e.status === "recorded" ? !custody || custody === "detached" : e.delete_after <= today) {
        this.center.elders.delete(e.id);
        done.elders += 1;
      } else if (e.phone_enc && (custody === "family" || custody === "closed")) {
        e.phone_enc = null;
        done.phones += 1;
      }
    }
    return done;
  }
}
