// А3-4: «семья правила главу» (story_texts.origin = family у ru) на supabase-js — перенесено из lib/interview/edited.ts без изменений.
// Прежний путь импорта (@/lib/interview/edited) остаётся реэкспортом: его зовут конвейер, решения, баннер дополнения и правка главы.
import type { SupabaseClient } from "@supabase/supabase-js";
import { plainSql } from "../plain";

export async function familyEditedIn(db: SupabaseClient, storyId: string): Promise<boolean> {
  const { data, error } = await db.from("story_texts").select("origin").eq("story_id", storyId).eq("lang", "ru").maybeSingle();
  if (error || !data) return false;
  return (data as { origin?: string }).origin === "family";
}

export async function markFamilyEditedIn(db: SupabaseClient, storyId: string): Promise<void> {
  const sql = await plainSql(db); // С2: обычный Postgres без Supabase
  if (sql) {
    await sql.updateTable("story_texts").set({ origin: "family" }).where("story_id", "=", storyId).where("lang", "=", "ru").execute();
    return;
  }
  const { error } = await db.from("story_texts").update({ origin: "family" }).eq("story_id", storyId).eq("lang", "ru");
  if (error) console.warn(`[draft] отметка правки ${storyId.slice(0, 8)}:`, error.message); // нет таблицы до migrate — не страшно
}
