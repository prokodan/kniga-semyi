import "server-only";
// Кабинет центра (I9): строки для сводки и правка волонтёров. База (А3б: Kysely или supabase-js — lib/db/api) или память сервера
// в локальном режиме — те же карты, что у семьи (I1), киоска (I4), интервью (I10) и книги (I5).
import type { Book, Session } from "@/lib/types";
import { centerDbSource } from "@/lib/db/api";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { CenterError, type CenterSource } from "@/lib/db/api/center/core";
import { memoryRowsOf } from "@/lib/centers/memory-rows";
import { centerOf, inCenter } from "@/lib/centers/books";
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

  async rows(orgId: string): Promise<CenterRows> {
    const g = globalThis as MemoryGlobals;
    const marks = await memoryRowsOf([...this.families.families.keys()]);
    const families = [...this.families.families.values()]
      .filter((f) => inCenter(orgId, centerOf(f, marks?.get(f.id))))
      .map((f) => ({ ...f, ...(marks ? { row: marks.get(f.id) ?? null } : {}) }));
    return structuredClone({
      families,
      storytellers: [...this.families.storytellers.values()],
      stories: [...this.families.stories.values()],
      books: [...(g.__bookMemory?.values() ?? [])].map(({ book }) => book),
      sessions: [...(g.__interviewMemoryRepo?.sessions.values() ?? [])],
      volunteers: this.kiosk.volunteersOf(orgId),
    });
  }

  async addVolunteer(orgId: string, name: string) {
    const existing = this.kiosk.volunteersOf(orgId).find((v) => v.name.toLowerCase() === name.toLowerCase());
    if (existing) return this.setVolunteerActive(orgId, existing.id, true);
    return this.kiosk.addVolunteer(orgId, name);
  }

  async setVolunteerActive(orgId: string, id: string, active: boolean) {
    const v = this.kiosk.volunteersOf(orgId).find((x) => x.id === id);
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
