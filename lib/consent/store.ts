import "server-only";
// #577: таблица family_consents (миграция 20261202110000). Supabase — прод / staging; память — тесты и локально без базы.
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getDbOrNull } from "@/lib/db";
import type { ConsentMethod, FamilyConsent } from "./rules";

export interface NewConsent {
  family_id: string;
  storyteller_id: string | null;
  policy_version: string;
  consent_version: string;
  method: ConsentMethod;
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
    const row: FamilyConsent = { id: randomUUID(), kind: "recording", created_at: new Date().toISOString(), ...input };
    this.rows.push(row);
    return structuredClone(row);
  }
}

export class SupabaseConsentStore implements ConsentStore {
  constructor(private db: SupabaseClient) {}
  async list(familyId: string) {
    const { data, error } = await this.db.from("family_consents").select("*").eq("family_id", familyId).order("created_at", { ascending: true });
    if (error) throw new Error(`согласия семьи: ${error.message}`);
    return (data ?? []) as FamilyConsent[];
  }
  async add(input: NewConsent) {
    const { data, error } = await this.db
      .from("family_consents")
      .insert({ ...input, kind: "recording" })
      .select("*")
      .single();
    if (error || !data) throw new Error(`сохранение согласия: ${error?.message ?? "нет данных"}`);
    return data as FamilyConsent;
  }
}

const g = globalThis as { __consentMemoryStore?: MemoryConsentStore };

export function getConsentStore(): ConsentStore {
  const db = getDbOrNull();
  if (db) return new SupabaseConsentStore(db);
  g.__consentMemoryStore ??= new MemoryConsentStore(); // переживает hot-reload в dev
  return g.__consentMemoryStore;
}
