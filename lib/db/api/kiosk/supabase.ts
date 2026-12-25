import "server-only";
// А3б: прежний адаптер KioskStore на supabase-js — перенесён из app/api/kiosk/_lib/store.ts БЕЗ изменений (docs/REPOSITORY.md §5 п. 2).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Family, KioskVolunteer } from "@/lib/types";
import { centersOn } from "@/lib/centers/on";
import { familyViewForService } from "../../access";
import { AKNC_VOLUNTEERS, assertOldCenter } from "../../centers/supabase-off";
import type { FamilyStore } from "../../family/types";
import {
  AKNC_PACKS,
  buildQueue,
  elderOnce,
  isUuid,
  KioskError,
  toNewFamily,
  VOLUNTEER_COLS,
  type ConsentRow,
  type KioskStore,
  type NewElder,
  type QueueStoryteller,
  type SessionRow,
  type StoryRow,
} from "./core";

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "нет данных"}`);
}

export class SupabaseKioskStore implements KioskStore {
  constructor(
    private db: SupabaseClient,
    private families: FamilyStore,
    private on: boolean = centersOn(),
  ) {}

  async listVolunteers(orgId: string) {
    if (!assertOldCenter(orgId, this.on)) return [];
    const { data, error } = await this.db.from("kiosk_volunteers").select(VOLUNTEER_COLS).eq("active", true).or(AKNC_VOLUNTEERS).order("name");
    if (error) fail("волонтёры", error);
    return (data ?? []) as KioskVolunteer[];
  }

  async getVolunteer(orgId: string, id: string) {
    if (!assertOldCenter(orgId, this.on) || !isUuid(id)) return null;
    const { data, error } = await this.db.from("kiosk_volunteers").select(VOLUNTEER_COLS).eq("id", id).eq("active", true).or(AKNC_VOLUNTEERS).maybeSingle();
    if (error) fail("волонтёр", error);
    return (data as KioskVolunteer | null) ?? null;
  }

  async addVolunteer(orgId: string, name: string) {
    if (!assertOldCenter(orgId, this.on)) throw new KioskError("not_found", "Центр не найден");
    const { data: found } = await this.db.from("kiosk_volunteers").select(VOLUNTEER_COLS).eq("active", true).or(AKNC_VOLUNTEERS).ilike("name", name).limit(1);
    if (found && found[0]) return found[0] as KioskVolunteer;
    const { data, error } = await this.db.from("kiosk_volunteers").insert({ name }).select(VOLUNTEER_COLS).single();
    if (error || !data) fail("новый волонтёр", error);
    return data as KioskVolunteer;
  }

  async createElder(orgId: string, input: NewElder) {
    if (!assertOldCenter(orgId, this.on)) throw new KioskError("not_found", "Центр не найден");
    return elderOnce(input, async (id) => ((await this.records(orgId, id)) ? this.families.getFamilyById(id) : null), () => this.createOldElder(input));
  }

  private async createOldElder(input: NewElder) {
    const res = await this.families.createFamily(toNewFamily(input, AKNC_PACKS));
    const { data, error } = await this.db.from("families").update({ source: "kiosk" }).eq("id", res.family.id).select("*").single();
    if (error || !data) {
      await this.db.from("families").delete().eq("id", res.family.id); // не оставляем «семейную» карточку из киоска
      fail("пометка семьи киоска", error);
    }
    // А1б: в базе токена нет (null) — отдаём выданный при создании
    return { family: { ...(data as Family), access_token: res.family.access_token }, storyteller: res.storyteller };
  }

  async records(orgId: string, familyId: string) {
    if (!assertOldCenter(orgId, this.on) || !isUuid(familyId)) return false;
    const { data, error } = await this.db.from("families").select("id").eq("id", familyId).eq("source", "kiosk").maybeSingle();
    if (error) fail("семья киоска", error);
    return Boolean(data);
  }

  async getElder(orgId: string, familyId: string) {
    // А1б: ссылка семьи на экране сессии (QR) — ссылка киоска, выводимая из строки family_tokens; открытого токена в базе нет
    return (await this.records(orgId, familyId)) ? familyViewForService(familyId) : null;
  }

  async setArchiveConsent(orgId: string, familyId: string, consent: boolean) {
    if (!assertOldCenter(orgId, this.on) || !isUuid(familyId)) return false;
    const { data, error } = await this.db
      .from("families")
      .update({ archive_consent: consent })
      .eq("id", familyId)
      .eq("source", "kiosk")
      .select("id");
    if (error) fail("согласие на архив", error);
    return (data ?? []).length > 0;
  }

  async queue(orgId: string, since: Date) {
    if (!assertOldCenter(orgId, this.on)) return [];
    const from = since.toISOString();
    const [created, todaySessions] = await Promise.all([
      this.db.from("families").select("id").eq("source", "kiosk").gte("created_at", from),
      this.db.from("sessions").select("family_id").eq("mode", "kiosk").gte("started_at", from),
    ]);
    if (created.error) fail("очередь: семьи", created.error);
    if (todaySessions.error) fail("очередь: сессии", todaySessions.error);
    const ids = [...new Set([...(created.data ?? []).map((r) => r.id as string), ...(todaySessions.data ?? []).map((r) => r.family_id as string)])];
    if (ids.length === 0) return [];

    const [fam, st, stories, sessions, volunteers] = await Promise.all([
      this.db.from("families").select("id, archive_consent, created_at").in("id", ids).eq("source", "kiosk"),
      this.db.from("storytellers").select("id, family_id, name, birth_year, photo_url, consent_at, created_at").in("family_id", ids),
      this.db.from("stories").select("family_id, status, parent_story_id").in("family_id", ids),
      this.db.from("sessions").select("family_id, volunteer_id, started_at").in("family_id", ids).eq("mode", "kiosk"),
      this.db.from("kiosk_volunteers").select("id, name").or(AKNC_VOLUNTEERS),
    ]);
    for (const [what, r] of [["семьи", fam], ["рассказчики", st], ["истории", stories], ["сессии", sessions], ["волонтёры", volunteers]] as const) {
      if (r.error) fail(`очередь: ${what}`, r.error);
    }
    const storytellers = (st.data ?? []) as QueueStoryteller[];
    // #587: галочки согласия (consent_v2). Таблицы может ещё не быть — тогда согласие только голосовое, как раньше
    const consents = await this.db.from("family_consents").select("family_id, storyteller_id, kind").in("family_id", ids);
    const photoUrls = new Map<string, string | null>();
    await Promise.all(
      storytellers.filter((s) => s.photo_url).map(async (s) => photoUrls.set(s.id, await this.families.photoUrl(s.photo_url!))),
    );
    return buildQueue({
      families: (fam.data ?? []) as Pick<Family, "id" | "archive_consent" | "created_at">[],
      storytellers,
      stories: (stories.data ?? []) as StoryRow[],
      sessions: (sessions.data ?? []) as SessionRow[],
      volunteers: (volunteers.data ?? []) as Pick<KioskVolunteer, "id" | "name">[],
      photoUrls,
      consents: consents.error ? [] : ((consents.data ?? []) as ConsentRow[]),
    });
  }
}

