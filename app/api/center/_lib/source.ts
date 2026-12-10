import "server-only";
// Кабинет АКНЦ (I9): строки для сводки и правка волонтёров. База (А3б: Kysely или supabase-js — lib/db/api) или память сервера
// в локальном режиме — те же карты, что у семьи (I1), киоска (I4), интервью (I10) и книги (I5).
import type { Book, Session } from "@/lib/types";
import { centerDbSource } from "@/lib/db/api";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { CenterError, type CenterSource } from "@/lib/db/api/center/core";
import { getKioskStore, type MemoryKioskStore } from "@/app/api/kiosk/_lib/store";
import type { CenterRows } from "./stats";

export { CenterError, type CenterSource };

type MemoryGlobals = {
  __bookMemory?: Map<string, { book: Book }>;
  __interviewMemoryRepo?: { sessions: Map<string, Session> };
};

class MemoryCenterSource implements CenterSource {
  readonly kind = "memory" as const;
  constructor(
    private families: MemoryFamilyStore,
    private kiosk: MemoryKioskStore,
  ) {}

  async rows(): Promise<CenterRows> {
    const g = globalThis as MemoryGlobals;
    return structuredClone({
      families: [...this.families.families.values()],
      storytellers: [...this.families.storytellers.values()],
      stories: [...this.families.stories.values()],
      books: [...(g.__bookMemory?.values() ?? [])].map(({ book }) => book),
      sessions: [...(g.__interviewMemoryRepo?.sessions.values() ?? [])],
      volunteers: [...this.kiosk.volunteers.values()],
    });
  }

  async addVolunteer(name: string) {
    const existing = [...this.kiosk.volunteers.values()].find((v) => v.name.toLowerCase() === name.toLowerCase());
    if (existing) return this.setVolunteerActive(existing.id, true);
    return this.kiosk.addVolunteer(name);
  }

  async setVolunteerActive(id: string, active: boolean) {
    const v = this.kiosk.volunteers.get(id);
    if (!v) throw new CenterError("not_found", "Такого волонтёра нет в списке");
    v.active = active;
    return structuredClone(v);
  }
}

export function getCenterSource(): CenterSource {
  const source = centerDbSource();
  if (source) return source;
  return new MemoryCenterSource(getFamilyStore() as MemoryFamilyStore, getKioskStore() as MemoryKioskStore);
}
