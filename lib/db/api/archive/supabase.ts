import "server-only";
// А3б: прежние запросы витрин «Архив» на supabase-js — перенесены из app/api/{kiosk,center}/_lib/archive.ts БЕЗ изменений.
import type { SupabaseClient } from "@supabase/supabase-js";
import { centersOn } from "@/lib/centers/on";
import { assertOldCenter } from "../../centers/supabase-off";
import type { ArchiveSource, CenterBookRow, Show2FamilyRow, CenterFamilyRow, CenterStoryRow, CenterStorytellerRow, ShowFamilyRow, ShowStorytellerRow, ShowStoryRow } from "./core";

const FAMILY_COLS = "id, name, is_demo, created_at";
const ST_COLS = "id, family_id, name, name_ko, birth_year, birth_place, created_at";
const STORY_COLS = "id, family_id, storyteller_id, block, title, title_ko, quote, quote_ko, text_ru, text_ko, created_at";

const pick = <T extends object, K extends keyof T>(o: T, keys: K[]) => Object.fromEntries(keys.map((k) => [k, o[k]])) as Pick<T, K>;

export class SupabaseArchiveSource implements ArchiveSource {
  constructor(
    private db: SupabaseClient,
    private on: boolean = centersOn(),
  ) {}

  async showFamilies(orgId: string) {
    if (!assertOldCenter(orgId, this.on)) return [];
    const fam = await this.db.from("families").select(FAMILY_COLS).eq("source", "kiosk").eq("archive_consent", true).limit(500);
    if (fam.error) throw new Error(`архив киоска: ${fam.error.message}`);
    return ((fam.data ?? []) as ShowFamilyRow[]).map((f) => pick(f, ["id", "name", "is_demo", "created_at"]));
  }

  async show2Families(orgId: string, demoIds: readonly string[]) {
    if (!assertOldCenter(orgId, this.on)) return [];
    // К1: id демо — uuid из кода (lib/demo, lib/fixture), не ввод пользователя; лишнее отсекает сторож show2-core.ts
    const demo = demoIds.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    const cond = ["and(source.eq.kiosk,archive_consent.is.true)", ...(demo.length ? [`and(is_demo.is.true,id.in.(${demo.join(",")}))`] : [])];
    const fam = await this.db.from("families").select("id, name, is_demo, created_at, source, archive_consent").or(cond.join(",")).limit(500);
    if (fam.error) throw new Error(`показ 2.0: ${fam.error.message}`);
    return ((fam.data ?? []) as Show2FamilyRow[]).map((f) => pick(f, ["id", "name", "is_demo", "created_at", "source", "archive_consent"]));
  }

  async showContent(orgId: string, ids: string[]) {
    if (!assertOldCenter(orgId, this.on)) return { storytellers: [], stories: [] };
    const [st, stories] = await Promise.all([
      this.db.from("storytellers").select(ST_COLS).in("family_id", ids),
      this.db.from("stories").select(STORY_COLS).in("family_id", ids).eq("status", "ready").is("parent_story_id", null).limit(5000),
    ]);
    if (st.error) throw new Error(`архив киоска, рассказчики: ${st.error.message}`);
    if (stories.error) throw new Error(`архив киоска, главы: ${stories.error.message}`);
    return { storytellers: (st.data ?? []) as ShowStorytellerRow[], stories: (stories.data ?? []) as ShowStoryRow[] };
  }

  async centerFamilies(orgId: string) {
    if (!assertOldCenter(orgId, this.on)) return [];
    const fam = await this.db.from("families").select("id, name, source, is_demo, created_at").eq("archive_consent", true).eq("source", "kiosk").limit(500);
    if (fam.error) throw new Error(`архив: ${fam.error.message}`);
    return (fam.data ?? []) as CenterFamilyRow[];
  }

  async centerContent(orgId: string, ids: string[]) {
    if (!assertOldCenter(orgId, this.on)) return { storytellers: [], stories: [], books: [] };
    const [st, stories, books] = await Promise.all([
      this.db.from("storytellers").select("family_id, name, name_ko, birth_year, birth_place, created_at").in("family_id", ids),
      this.db
        .from("stories")
        .select("id, family_id, block, title, title_ko, quote, duration_sec, audio_url, created_at")
        .in("family_id", ids)
        .eq("status", "ready")
        .is("parent_story_id", null)
        .limit(5000),
      this.db.from("books").select("family_id, status, page_count, created_at").in("family_id", ids),
    ]);
    for (const [what, r] of [
      ["рассказчики", st],
      ["главы", stories],
      ["книги", books],
    ] as const)
      if (r.error) throw new Error(`архив, ${what}: ${r.error.message}`);
    return {
      storytellers: (st.data ?? []) as CenterStorytellerRow[],
      stories: (stories.data ?? []) as CenterStoryRow[],
      books: (books.data ?? []) as CenterBookRow[],
    };
  }
}
