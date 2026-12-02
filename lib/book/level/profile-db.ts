import "server-only";
// #548 (флаг book_assembler): анкета рассказчика для сверки с рассказами (lib/book/level/profile.ts) — чтение из базы.
// Год и место рождения — со /start (storytellers). Имена родителей — только те, что семья вписала или поправила САМА
// на древе (family_entities.source = family у человека, который родитель человека-рассказчика): автоматическое имя
// пришло из тех же рассказов — сверять его с ними незачем. Нет базы / древа / сбой — имён нет (сверяем год и место).
import { getDbOrNull } from "@/lib/db";
import type { Storyteller } from "@/lib/types";
import type { Profile } from "./profile";

export async function loadProfile(familyId: string, storyteller: Pick<Storyteller, "birth_year" | "birth_place" | "entity_id"> | null): Promise<Profile | null> {
  if (!storyteller) return null;
  const profile: Profile = { birthYear: storyteller.birth_year ?? null, birthPlace: storyteller.birth_place?.trim() || null };
  const db = getDbOrNull();
  if (!db || !storyteller.entity_id) return profile;
  try {
    const rel = await db.from("family_relations").select("from_entity_id").eq("family_id", familyId).eq("kind", "parent").eq("to_entity_id", storyteller.entity_id);
    const ids = ((rel.data ?? []) as { from_entity_id: string }[]).map((r) => r.from_entity_id);
    if (rel.error || !ids.length) return profile;
    const ent = await db.from("family_entities").select("name_ru, gender, source").eq("family_id", familyId).in("id", ids);
    for (const e of (ent.data ?? []) as { name_ru: string; gender?: string | null; source: string }[]) {
      if (e.source !== "family" || !e.name_ru?.trim()) continue;
      if (e.gender === "f" && !profile.mother) profile.mother = e.name_ru.trim();
      if (e.gender === "m" && !profile.father) profile.father = e.name_ru.trim();
    }
  } catch (e) {
    console.warn(`[book] ${familyId.slice(0, 8)}: анкета, родители — ${e instanceof Error ? e.message : e}`);
  }
  return profile;
}
