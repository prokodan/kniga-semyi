import "server-only";
// #577: таблица family_consents (миграция 20261202110000). База — lib/db/tails (А3-9); память — тесты и локально без базы.
import { randomUUID } from "node:crypto";
import { consentStoreDb } from "@/lib/db/tails";
import type { ConsentAction, ConsentKind, ConsentMethod, FamilyConsent } from "./rules";

export interface NewConsent {
  family_id: string;
  storyteller_id: string | null;
  policy_version: string;
  consent_version: string;
  method: ConsentMethod;
  /** Нет — recording. */
  kind?: ConsentKind;
  /** Нет — given. withdrawn — отзыв (только cross_border). */
  action?: ConsentAction;
}

export interface ConsentStore {
  list(familyId: string): Promise<FamilyConsent[]>;
  add(input: NewConsent): Promise<FamilyConsent>;
}

export class MemoryConsentStore implements ConsentStore {
  rows: FamilyConsent[] = [];
  async list(familyId: string) {
    return structuredClone(this.rows.filter((r) => r.family_id === familyId));
  }
  async add(input: NewConsent) {
    const row: FamilyConsent = { id: randomUUID(), kind: "recording", action: "given", created_at: new Date().toISOString(), ...input };
    this.rows.push(row);
    return structuredClone(row);
  }
}

const g = globalThis as { __consentMemoryStore?: MemoryConsentStore };

export function getConsentStore(): ConsentStore {
  const stored = consentStoreDb(); // А3-9: supabase-js или Kysely (область tails) — lib/db/tails
  if (stored) return stored;
  g.__consentMemoryStore ??= new MemoryConsentStore(); // переживает hot-reload в dev
  return g.__consentMemoryStore;
}
