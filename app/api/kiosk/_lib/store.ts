import "server-only";
// Данные киоска АКНЦ (I4): волонтёры, карточка старейшины (families.source = 'kiosk'), согласие на архив,
// очередь дня. Семья и рассказчик создаются тем же FamilyStore, что и у семей (I1), — фото и Storage общие;
// киоск лишь помечает семью source = 'kiosk'. Киоск видит только свои (kiosk) семьи.
// А3б: контракты и чистая логика — lib/db/api/kiosk/core.ts, запросы — lib/db/api/kiosk/{supabase,sql}.ts (выбор — lib/db/api);
// здесь остались память (локально без базы) и точка входа.
import { randomUUID } from "node:crypto";
import type { Family, KioskVolunteer, Session } from "@/lib/types";
import { kioskDbStore } from "@/lib/db/api";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { familyConsents } from "@/lib/consent";
import { buildQueue, toNewFamily, type KioskStore, type NewElder } from "@/lib/db/api/kiosk/core";

export * from "@/lib/db/api/kiosk/core";

// ---------------- Memory ----------------

export class MemoryKioskStore implements KioskStore {
  volunteers = new Map<string, KioskVolunteer>();

  constructor(
    readonly families: MemoryFamilyStore,
    /** Сессии и истории интервью-агента (локальный режим) — чтобы агент узнал новую семью */
    readonly interview?: MemoryInterviewRepo,
  ) {}

  async listVolunteers() {
    return [...this.volunteers.values()].filter((v) => v.active).sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }

  async getVolunteer(id: string) {
    const v = this.volunteers.get(id);
    return v && v.active ? structuredClone(v) : null;
  }

  async addVolunteer(name: string) {
    const existing = [...this.volunteers.values()].find((v) => v.active && v.name.toLowerCase() === name.toLowerCase());
    if (existing) return structuredClone(existing);
    const v: KioskVolunteer = { id: randomUUID(), name, active: true, created_at: new Date().toISOString() };
    this.volunteers.set(v.id, v);
    return structuredClone(v);
  }

  async createElder(input: NewElder) {
    const res = await this.families.createFamily(toNewFamily(input));
    const f = this.families.families.get(res.family.id)!;
    f.source = "kiosk";
    this.interview?.addFamily(f.id, f.access_token, [res.storyteller.id]);
    return { family: structuredClone(f), storyteller: res.storyteller };
  }

  private kioskFamily(id: string) {
    const f = this.families.families.get(id);
    return f && f.source === "kiosk" ? f : null;
  }

  async getElder(familyId: string) {
    const f = this.kioskFamily(familyId);
    return f ? this.families.getFamilyByToken(f.access_token) : null;
  }

  async setArchiveConsent(familyId: string, consent: boolean) {
    const f = this.kioskFamily(familyId);
    if (!f) return false;
    f.archive_consent = consent;
    f.updated_at = new Date().toISOString();
    return true;
  }

  async queue(since: Date) {
    const from = since.toISOString();
    const sessions = [...(this.interview?.sessions.values() ?? [])].filter((s) => s.mode === "kiosk");
    const ids = new Set<string>();
    for (const f of this.families.families.values()) if (f.source === "kiosk" && f.created_at >= from) ids.add(f.id);
    for (const s of sessions) if (s.started_at >= from) ids.add(s.family_id);
    const families = [...ids].map((id) => this.kioskFamily(id)).filter((f): f is Family => Boolean(f));
    return buildQueue({
      families,
      storytellers: [...this.families.storytellers.values()].filter((s) => ids.has(s.family_id)),
      stories: [...this.families.stories.values()].filter((s) => ids.has(s.family_id)),
      sessions: sessions.filter((s: Session) => ids.has(s.family_id)),
      volunteers: [...this.volunteers.values()],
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
  g.__kioskMemoryStore ??= new MemoryKioskStore(families as MemoryFamilyStore, g.__interviewMemoryRepo);
  return g.__kioskMemoryStore;
}
