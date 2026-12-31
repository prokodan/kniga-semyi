import type { PrintMemory } from "../memory";
import type { PrintInterestStore } from "./index";
import { byFamilies } from "./sql";

export class MemoryPrintInterest implements PrintInterestStore {
  readonly kind = "memory" as const;
  constructor(private readonly m: PrintMemory) {}

  async add(country: string, familyId: string, now: Date = new Date()) {
    if (await this.has(country, familyId)) return false;
    this.m.print_interest.push({ country, family_id: familyId, created_at: now.toISOString(), notified_at: null });
    return true;
  }

  async has(country: string, familyId: string) {
    return this.m.print_interest.some((r) => r.country === country && r.family_id === familyId);
  }

  async counts() {
    const by = new Map<string, number>();
    for (const r of this.m.print_interest) by.set(r.country, (by.get(r.country) ?? 0) + 1);
    return [...by].map(([country, families]) => ({ country, families })).sort(byFamilies);
  }
}
