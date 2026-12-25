import "server-only";
// Данные киоска центра (I4): волонтёры, карточка старейшины (families.source = 'kiosk'), согласие на архив,
// очередь дня. Семья и рассказчик создаются тем же FamilyStore, что и у семей (I1), — фото и Storage общие;
// киоск лишь помечает семью источником «киоск». Киоск видит только книги своего центра (Ц1, docs/v3/CENTERS.md §3.4).
// А3б: контракты и чистая логика — lib/db/api/kiosk/core.ts, запросы — lib/db/api/kiosk/{supabase,sql}.ts (выбор — lib/db/api);
// здесь остались память (локально без базы) и точка входа.
import { randomUUID } from "node:crypto";
import type { Family, KioskVolunteer, Session, Storyteller } from "@/lib/types";
import { centerOf, inCenter, recordedIn } from "@/lib/centers/books";
import { createBookIn } from "@/lib/centers/create";
import { AKNC } from "@/lib/centers/ids";
import { centerRules } from "@/lib/centers/old-cabinet";
import { centersOn } from "@/lib/centers/on";
import { memoryCenterStore, type CenterActor, type MemoryCenterStore } from "@/lib/db/centers";
import { kioskDbStore } from "@/lib/db/api";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { familyConsents } from "@/lib/consent";
import { AKNC_PACKS, againAnswers, buildQueue, elderOnce, KioskError, oldKioskOf, toCenterBook, toNewFamily, type KioskStore, type NewElder } from "@/lib/db/api/kiosk/core";

export * from "@/lib/db/api/kiosk/core";

// ---------------- Memory ----------------

export class MemoryKioskStore implements KioskStore {
  volunteers = new Map<string, KioskVolunteer>();
  /** Ц1: центр волонтёра; нет записи — АКНЦ, как пустой org_id в базе */
  volunteerOrg = new Map<string, string>();

  constructor(
    readonly families: MemoryFamilyStore,
    /** Сессии и истории интервью-агента (локальный режим) — чтобы агент узнал новую семью */
    readonly interview?: MemoryInterviewRepo,
    /** Ц1 (centers_v1): центры в памяти; null — флаг выключен, центр один — АКНЦ */
    private centers: () => MemoryCenterStore | null = () => null,
  ) {}

  /** Хранилище центров, если центр живёт по новым правилам; Ф3: АКНЦ не переведён — null, как с выключенным флагом (centerRules). */
  private async byRows(orgId: string): Promise<MemoryCenterStore | null> {
    const centers = this.centers();
    return centers && (await centerRules(true, orgId)) === true ? centers : null;
  }

  volunteersOf(orgId: string): KioskVolunteer[] {
    return [...this.volunteers.values()].filter((v) => (this.volunteerOrg.get(v.id) ?? AKNC) === orgId);
  }

  async listVolunteers(orgId: string) {
    return this.volunteersOf(orgId).filter((v) => v.active).sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }

  async getVolunteer(orgId: string, id: string) {
    const v = this.volunteersOf(orgId).find((x) => x.id === id);
    return v && v.active ? structuredClone(v) : null;
  }

  async addVolunteer(orgId: string, name: string) {
    const existing = this.volunteersOf(orgId).find((v) => v.active && v.name.toLowerCase() === name.toLowerCase());
    if (existing) return structuredClone(existing);
    const v: KioskVolunteer = { id: randomUUID(), name, active: true, created_at: new Date().toISOString() };
    this.volunteers.set(v.id, v);
    this.volunteerOrg.set(v.id, orgId);
    return structuredClone(v);
  }

  async createElder(orgId: string, input: NewElder) {
    const centers = await this.byRows(orgId);
    let res: { family: Family; storyteller: Storyteller };
    if (centers) {
      const made = await createBookIn(centers, orgId, toCenterBook(orgId, input));
      if (made.repeated) {
        const view = made.book.family_id ? await this.getElder(orgId, made.book.family_id) : null;
        if (!view?.storyteller) throw new KioskError("not_found", "Книга не найдена");
        await againAnswers(centers, orgId, made.book, input);
        return { family: view.family, storyteller: view.storyteller };
      }
      res = made;
    } else {
      // centers_v1: off — прежний путь АКНЦ
      if (!oldKioskOf(orgId)) throw new KioskError("not_found", "Центр не найден");
      res = await elderOnce(input, (id) => this.getElder(orgId, id), async () => {
        const made = await this.families.createFamily(toNewFamily(input, AKNC_PACKS));
        this.families.families.get(made.family.id)!.source = "kiosk";
        return made;
      });
    }
    const f = this.families.families.get(res.family.id)!;
    this.interview?.addFamily(f.id, f.access_token, [res.storyteller.id]);
    return { family: structuredClone(f), storyteller: res.storyteller };
  }

  /** Книги этого центра среди ids: то же условие, что в базе (centerOf + inCenter). */
  private async own(orgId: string, ids: Iterable<string>): Promise<Family[]> {
    const list = [...ids].flatMap((id) => this.families.families.get(id) ?? []);
    const all = this.centers();
    const rows = await all?.rowsOf(list.map((f) => f.id));
    if (all && !(await this.byRows(orgId))) return list.filter((f) => inCenter(orgId, centerOf(f, undefined)) && (rows?.get(f.id)?.org_id ?? AKNC) === AKNC);
    return list.filter((f) => inCenter(orgId, centerOf(f, rows?.get(f.id))));
  }

  /** Из них — те, что записывают здесь: книга, которую забрала семья, планшету уже не открывается (recordedIn). */
  private async recorded(orgId: string, ids: Iterable<string>): Promise<Family[]> {
    const list = await this.own(orgId, ids);
    const rows = await (await this.byRows(orgId))?.rowsOf(list.map((f) => f.id));
    return list.filter((f) => recordedIn(orgId, centerOf(f, rows?.get(f.id))));
  }

  async records(orgId: string, familyId: string) {
    return (await this.recorded(orgId, [familyId])).length > 0;
  }

  async getElder(orgId: string, familyId: string) {
    return (await this.records(orgId, familyId)) ? this.families.getFamilyById(familyId) : null;
  }

  async setArchiveConsent(orgId: string, familyId: string, consent: boolean, actor: CenterActor = { kind: "pin" }) {
    const centers = await this.byRows(orgId);
    if (centers) return (await centers.setShow(orgId, familyId, { staff: consent, screen: consent, by: "narrator", actor })) !== null;
    const [f] = await this.own(orgId, [familyId]);
    if (!f) return false;
    f.archive_consent = consent;
    f.updated_at = new Date().toISOString();
    return true;
  }

  async queue(orgId: string, since: Date) {
    const from = since.toISOString();
    const sessions = [...(this.interview?.sessions.values() ?? [])].filter((s) => s.mode === "kiosk");
    const seen = new Set<string>();
    for (const f of this.families.families.values()) if (f.created_at >= from) seen.add(f.id);
    for (const s of sessions) if (s.started_at >= from) seen.add(s.family_id);
    const families = await this.recorded(orgId, seen);
    const ids = new Set(families.map((f) => f.id));
    return buildQueue({
      families,
      storytellers: [...this.families.storytellers.values()].filter((s) => ids.has(s.family_id)),
      stories: [...this.families.stories.values()].filter((s) => ids.has(s.family_id)),
      sessions: sessions.filter((s: Session) => ids.has(s.family_id)),
      volunteers: this.volunteersOf(orgId),
      consents: (await Promise.all([...ids].map((id) => familyConsents(id)))).flat(),
    });
  }
}

// ---------------- точка входа ----------------

const g = globalThis as { __kioskMemoryStore?: MemoryKioskStore; __interviewMemoryRepo?: MemoryInterviewRepo };

export function getKioskStore(): KioskStore {
  const families = getFamilyStore();
  const store = kioskDbStore(families); // А3б: Kysely или supabase-js; null — базы нет
  if (store) return store;
  // локально без базы: те же карты, что у семьи (I1), интервью-агента (I10) и конвейера (I2)
  g.__kioskMemoryStore ??= new MemoryKioskStore(families as MemoryFamilyStore, g.__interviewMemoryRepo, () => (centersOn() ? memoryCenterStore() : null));
  return g.__kioskMemoryStore;
}
