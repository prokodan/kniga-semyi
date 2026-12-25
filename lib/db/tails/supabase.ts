// А3-9: хвосты lib/* на supabase-js — прежние запросы из lib/consent/store.ts, lib/spelling/store.ts, lib/welcome/server.ts и lib/stage.ts,
// перенесены без изменений (только оформлены методами портов). Без server-only: потребители без Next не нужны, но модуль чистый.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConsentStore, NewConsent } from "@/lib/consent/store";
import type { FamilyConsent } from "@/lib/consent/rules";
import type { FamilySpelling } from "@/lib/types";
import { DbError, type SpellingDb, type SpellingValues, type StageDb, type StageRow, type WelcomeColumn, type WelcomeDb } from "./types";

export class SupabaseConsentStore implements ConsentStore {
  constructor(private db: SupabaseClient) {}
  async list(familyId: string) {
    const { data, error } = await this.db.from("family_consents").select("*").eq("family_id", familyId).order("created_at", { ascending: true });
    if (error) throw new Error(`согласия семьи: ${error.message}`);
    return (data ?? []).map((r) => ({ ...r, action: r.action ?? "given" })) as FamilyConsent[]; // до migrate колонки нет
  }
  async add({ action = "given", ...input }: NewConsent) {
    const { data, error } = await this.db
      .from("family_consents")
      .insert({ kind: "recording", ...input, ...(action === "given" ? {} : { action }) })
      .select("*")
      .single();
    if (error || !data) throw new Error(`сохранение согласия: ${error?.message ?? "нет данных"}`);
    return { ...data, action } as FamilyConsent;
  }
}

export class SupabaseSpellingDb implements SpellingDb {
  constructor(private db: SupabaseClient) {}
  async list(familyId: string) {
    const { data, error } = await this.db.from("family_spellings").select("*").eq("family_id", familyId).order("created_at", { ascending: true }).order("id", { ascending: true });
    if (error) throw new DbError(error.message, error.code);
    return (data ?? []) as FamilySpelling[];
  }
  async add(familyId: string, values: SpellingValues) {
    const { error } = await this.db.from("family_spellings").insert({ family_id: familyId, ...values });
    if (error) throw new DbError(error.message, error.code);
  }
}

export class SupabaseWelcomeDb implements WelcomeDb {
  constructor(private db: SupabaseClient) {}
  async markOnce(familyId: string, column: WelcomeColumn, at: string) {
    const { error } = await this.db.from("families").update({ [column]: at }).eq("id", familyId).is(column, null);
    if (error) throw new DbError(error.message, error.code);
  }
}

export class SupabaseStageDb implements StageDb {
  constructor(private db: SupabaseClient) {}
  async story(storyId: string): Promise<StageRow | null> {
    const r = await Promise.resolve(this.db.from("stories").select("family_id, question_id, block, parent_story_id").eq("id", storyId).maybeSingle());
    return r.error ? null : ((r.data as StageRow | null) ?? null);
  }
}
