import "server-only";
// А3-6: прежний SupabaseEntityRepo (#104, #245) — перенесён из lib/entities/repo.ts без изменений (только импорты). Живёт, пока
// область entities не в проде на Kysely (docs/REPOSITORY.md §6).
import { loadStoryTexts, nativeOriginal, withStoryTexts } from "@/lib/book/texts";
import { EntityError, type ChapterPatch, type ChapterText, type EntityRepo, type EntityRow, type NewEntity } from "@/lib/entities/service";
import type { getDbOrNull } from "../index";

const CHAPTER_FIELDS = "id, status, title, quote, text_ru, title_ko, quote_ko, text_ko, facts, created_at"; // #441: + facts

function conflict(e: { code?: string; message: string }): Error {
  // 23505 — уникальность (family_id, lower(name_ru))
  return e.code === "23505" ? new EntityError("conflict", "Такое имя уже есть в словаре — объедините записи") : new Error(`словарь: ${e.message}`);
}

export class SupabaseEntityRepo implements EntityRepo {
  constructor(private readonly db: NonNullable<ReturnType<typeof getDbOrNull>>) {}

  async list(familyId: string): Promise<EntityRow[]> {
    const { data, error } = await this.db.from("family_entities").select("*").eq("family_id", familyId);
    if (error) throw conflict(error);
    return (data ?? []) as EntityRow[];
  }

  async insert(row: NewEntity): Promise<EntityRow> {
    const { data, error } = await this.db.from("family_entities").insert(row).select("*").single();
    if (error || !data) throw conflict(error ?? { message: "нет данных" });
    return data as EntityRow;
  }

  async update(id: string, patch: Partial<NewEntity>): Promise<EntityRow> {
    const { data, error } = await this.db.from("family_entities").update(patch).eq("id", id).select("*").single();
    if (error || !data) throw conflict(error ?? { message: "нет данных" });
    return data as EntityRow;
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.db.from("family_entities").delete().eq("id", id);
    if (error) throw conflict(error);
  }

  async chapters(familyId: string): Promise<ChapterText[]> {
    const { data, error } = await this.db
      .from("stories")
      .select(CHAPTER_FIELDS)
      .eq("family_id", familyId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .order("created_at", { ascending: true });
    if (error) throw new Error(`главы: ${error.message}`);
    const chapters = (data ?? []) as ChapterText[];
    const texts = await loadStoryTexts(this.db, chapters.map((c) => c.id));
    // Л5b (#1375): у истории на языке рассказа — её оригинал (словарь имён правит его)
    return chapters.map((c) => ({ ...withStoryTexts(c, texts), original: nativeOriginal(c, texts) }));
  }

  async saveChapter(id: string, patch: ChapterPatch): Promise<void> {
    const { error } = await this.db
      .from("stories")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw new Error(`глава: ${error.message}`);
  }
}
