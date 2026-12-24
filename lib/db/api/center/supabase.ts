import "server-only";
// А3б: прежний источник кабинета центра на supabase-js — перенесён из app/api/center/_lib/source.ts БЕЗ изменений (docs/REPOSITORY.md §5 п. 2).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { KioskVolunteer } from "@/lib/types";
import type { BookRow, CenterRows, ConsentRow, SessionRow } from "@/app/api/center/_lib/stats";
import { centersOn } from "@/lib/centers/on";
import { AKNC_VOLUNTEERS, assertOldCenter } from "../../centers/supabase-off";
import { isUuid, VOLUNTEER_COLS } from "../kiosk/core";
import { CenterError, type CenterSource } from "./core";

/** PostgREST по умолчанию отдаёт до 1000 строк — для MLP с запасом берём до 10 000. */
const MAX = 9_999;

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "нет данных"}`);
}

export class SupabaseCenterSource implements CenterSource {
  readonly kind = "supabase" as const;
  constructor(
    private db: SupabaseClient,
    private on: boolean = centersOn(),
  ) {}

  async rows(orgId: string): Promise<CenterRows> {
    if (!assertOldCenter(orgId, this.on)) return { consents: [], families: [], storytellers: [], stories: [], books: [], sessions: [], volunteers: [] };
    const [families, storytellers, stories, books, sessions, volunteers] = await Promise.all([
      // #201: кабинет центра — только семьи киоска (то же ещё раз проверяет applyFilter)
      this.db.from("families").select("id, name, source, archive_consent, is_demo, created_at").eq("source", "kiosk").range(0, MAX),
      this.db.from("storytellers").select("id, family_id, name, birth_year, consent_at, created_at").range(0, MAX),
      this.db.from("stories").select("family_id, status, parent_story_id, duration_sec, created_at").range(0, MAX),
      this.db.from("books").select("family_id, status, built_at, created_at").range(0, MAX),
      this.db.from("sessions").select("family_id, volunteer_id, mode, started_at").range(0, MAX),
      this.db.from("kiosk_volunteers").select(VOLUNTEER_COLS).or(AKNC_VOLUNTEERS).order("name"),
    ]);
    for (const [what, r] of [
      ["семьи", families],
      ["рассказчики", storytellers],
      ["истории", stories],
      ["книги", books],
      ["сессии", sessions],
      ["волонтёры", volunteers],
    ] as const) {
      if (r.error) fail(what, r.error);
    }
    // #587: галочки согласия (consent_v2). Таблицы может ещё не быть — тогда только голосовые, как раньше
    const consents = await this.db.from("family_consents").select("family_id, storyteller_id, kind").range(0, MAX);
    return {
      consents: consents.error ? [] : ((consents.data ?? []) as ConsentRow[]),
      families: (families.data ?? []) as CenterRows["families"],
      storytellers: (storytellers.data ?? []) as CenterRows["storytellers"],
      stories: (stories.data ?? []) as CenterRows["stories"],
      books: (books.data ?? []) as BookRow[],
      sessions: (sessions.data ?? []) as SessionRow[],
      volunteers: (volunteers.data ?? []) as KioskVolunteer[],
    };
  }

  async addVolunteer(orgId: string, name: string) {
    if (!assertOldCenter(orgId, this.on)) throw new CenterError("not_found", "Центр не найден");
    const { data: found, error: findError } = await this.db.from("kiosk_volunteers").select(VOLUNTEER_COLS).or(AKNC_VOLUNTEERS).ilike("name", name).limit(1);
    if (findError) fail("волонтёр", findError);
    const existing = found?.[0] as KioskVolunteer | undefined;
    if (existing) return existing.active ? existing : this.setVolunteerActive(orgId, existing.id, true);
    const { data, error } = await this.db.from("kiosk_volunteers").insert({ name }).select(VOLUNTEER_COLS).single();
    if (error || !data) fail("новый волонтёр", error);
    return data as KioskVolunteer;
  }

  async setVolunteerActive(orgId: string, id: string, active: boolean) {
    if (!assertOldCenter(orgId, this.on) || !isUuid(id)) throw new CenterError("not_found", "Такого волонтёра нет в списке");
    const { data, error } = await this.db.from("kiosk_volunteers").update({ active }).eq("id", id).or(AKNC_VOLUNTEERS).select(VOLUNTEER_COLS).maybeSingle();
    if (error) fail("волонтёр", error);
    if (!data) throw new CenterError("not_found", "Такого волонтёра нет в списке");
    return data as KioskVolunteer;
  }
}

