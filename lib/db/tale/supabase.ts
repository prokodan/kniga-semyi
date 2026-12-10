import "server-only";
// А3-6: прежние запросы «Сказки» на supabase-js — перенесены из lib/tale/{index,access,fire}.ts без изменений (обёрнуты в
// методы порта TaleDb). Живут, пока область tale не в проде на Kysely (docs/REPOSITORY.md §6).
import { loadStoryTexts, withStoryTexts } from "@/lib/book/texts";
import type { Extra, Story, TaleAccess } from "@/lib/types";
import type { getDbOrNull } from "../index";
import type { TaleDb, TaleFamily, TaleOrderRow, TaleSource, TaleStoryteller } from "./types";

type Db = NonNullable<ReturnType<typeof getDbOrNull>>;

export class SupabaseTaleDb implements TaleDb {
  constructor(private readonly db: Db) {}

  async loadSource(familyId: string): Promise<TaleSource> {
    const db = this.db;
    // select("*"): колонки gender / entity_id / labs появляются миграциями — без них вернётся то, что есть
    const [fam, st, stories] = await Promise.all([
      db.from("families").select("*").eq("id", familyId).maybeSingle(),
      db.from("storytellers").select("*").eq("family_id", familyId).order("created_at", { ascending: true }).limit(1),
      db.from("stories").select("*").eq("family_id", familyId).eq("status", "ready").is("parent_story_id", null),
    ]);
    if (st.error) throw new Error(`рассказчик: ${st.error.message}`);
    if (stories.error) throw new Error(`главы: ${stories.error.message}`);
    // #245: текст глав — story_texts, если строка есть, иначе колонки (одна загрузка на запрос)
    const list = (stories.data ?? []) as Story[];
    const texts = await loadStoryTexts(db, list.map((s) => s.id));
    return {
      family: (fam.data as TaleFamily | null) ?? null,
      storyteller: (st.data?.[0] as TaleStoryteller) ?? null,
      stories: list.map((s) => withStoryTexts(s, texts)),
    };
  }

  async entityGender(familyId: string, entityId: string): Promise<unknown> {
    const { data, error } = await this.db.from("family_entities").select("gender").eq("family_id", familyId).eq("id", entityId).maybeSingle();
    if (error) return null;
    return (data as { gender?: unknown } | null)?.gender;
  }

  async latestExtra(familyId: string, type: string): Promise<Extra | null> {
    const { data, error } = await this.db.from("extras").select("*").eq("family_id", familyId).eq("type", type).order("created_at", { ascending: false }).limit(1);
    if (error) throw new Error(error.message);
    return (data?.[0] as Extra) ?? null;
  }

  async saveExtra(familyId: string, current: Extra | null, type: string, patch: { status: string; data: object }): Promise<Extra> {
    const q = current
      ? this.db.from("extras").update(patch).eq("id", current.id).select("*").single()
      : this.db.from("extras").insert({ family_id: familyId, type, ...patch }).select("*").single();
    const { data, error } = await q;
    if (error || !data) throw new Error(error?.message ?? "нет данных");
    return data as Extra;
  }

  async saveExtraIfSame(read: Extra, patch: { status: string; data: object }): Promise<Extra | null> {
    const { data, error } = await this.db.from("extras").update(patch).eq("id", read.id).eq("updated_at", read.updated_at).select("*");
    if (error) throw new Error(error.message);
    return ((data ?? [])[0] as Extra | undefined) ?? null;
  }

  async countExtras(type: string, status: string): Promise<number> {
    const { count, error } = await this.db.from("extras").select("id", { count: "exact", head: true }).eq("type", type).eq("status", status);
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  async extrasByStatus(type: string, status: string): Promise<Extra[]> {
    const { data, error } = await this.db.from("extras").select("*").eq("type", type).eq("status", status).order("updated_at", { ascending: true }).limit(100);
    if (error) throw new Error(error.message);
    return (data ?? []) as Extra[];
  }

  async recentExtras(type: string, limit: number): Promise<Extra[]> {
    const { data, error } = await this.db.from("extras").select("*").eq("type", type).order("updated_at", { ascending: false }).limit(limit);
    if (error) throw new Error(error.message);
    return (data ?? []) as Extra[];
  }

  async getAccess(familyId: string, kind: string): Promise<TaleAccess | null> {
    const { data, error } = await this.db.from("tale_access").select("*").eq("family_id", familyId).eq("kind", kind).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as TaleAccess | null) ?? null;
  }

  async grantAccess(row: { family_id: string; kind: string; source: string; order_id: string | null; rewrites_left: number }): Promise<void> {
    const { error } = await this.db.from("tale_access").upsert(row, { onConflict: "family_id,kind", ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  }

  async swapRewrites(id: string, expected: number, next: number): Promise<boolean> {
    const { data, error } = await this.db.from("tale_access").update({ rewrites_left: next }).eq("id", id).eq("rewrites_left", expected).select("id");
    if (error) throw new Error(error.message);
    return (data ?? []).length === 1;
  }

  async insertTaleOrder(row: TaleOrderRow): Promise<string> {
    const { data, error } = await this.db.from("demo_orders").insert(row).select("id").single();
    if (error) throw new Error(error.message);
    return (data as { id: string }).id;
  }

  async paidOrderExtras(familyId: string): Promise<unknown[]> {
    const { data, error } = await this.db.from("demo_orders").select("extras").eq("family_id", familyId).eq("status", "paid_demo").in("product", ["digital", "print"]).limit(20);
    if (error) throw new Error(error.message);
    return ((data ?? []) as { extras: unknown }[]).map((o) => o.extras);
  }
}
