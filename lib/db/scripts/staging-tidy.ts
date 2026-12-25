// [Р-Ф1] Строки семей для уборки staging (scripts/staging-tidy.ts): клиент передаётся явно и только после assertStaging.
// Читаем номер, дату, признак демо и метки — без имён, ссылок и контактов. Удаляет семьи не этот файл, а scripts/delete-families.ts.
import type { SupabaseClient } from "@supabase/supabase-js";

export interface TidyRow {
  id: string;
  is_demo: boolean;
  created_at: string;
  labs: string[] | null;
}

const PAGE = 1000;

export class StagingTidyDb {
  constructor(private readonly db: SupabaseClient) {}

  async families(): Promise<TidyRow[]> {
    const out: TidyRow[] = [];
    for (let from = 0; ; from += PAGE) {
      const r = await this.db.from("families").select("id,is_demo,created_at,labs").order("id").range(from, from + PAGE - 1);
      if (r.error) throw new Error(`families: ${r.error.message}`);
      out.push(...((r.data ?? []) as TidyRow[]));
      if ((r.data ?? []).length < PAGE) return out;
    }
  }

  /** Метка ставится, только если книга не демо и создана после since (условия — в самом запросе). */
  async mark(id: string, labs: string[], since: string): Promise<boolean> {
    const r = await this.db.from("families").update({ labs }).eq("id", id).eq("is_demo", false).gte("created_at", since).select("id");
    if (r.error) throw new Error(`families: ${r.error.message}`);
    return (r.data ?? []).length === 1;
  }
}
