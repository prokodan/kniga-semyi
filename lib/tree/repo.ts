import "server-only";
// #235: хранилище древа. База — через lib/db/tree (А3-6: Kysely или supabase-js, выбор по области tree); без неё — память
// процесса (локально, mock).
// Таблицы: family_relations, family_entities (+ birth_year, death_year, gender, same_as), storytellers.entity_id,
// stories.facts (только чтение).
import { entityPhotoFromDb, treeRepo } from "@/lib/db/tree";
import type { Family, FamilyEntity, FamilyRelation, Story, Storyteller } from "@/lib/types";
import type { TreeChapter, TreeEdge, TreeSource } from "./build";
import { sameAny } from "@/lib/i18n/case";
import { TreeConflictError, type NewPerson, type PersonPatch, type TreeRepo } from "./store";

export { applyPlanToRepo, TreeConflictError, type TreeRepo } from "./store";

// ---------------- память процесса (локально без Supabase) ----------------

const g = globalThis as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore?: { families?: Map<string, Family>; storytellers: Map<string, Storyteller>; stories: Map<string, Story> };
};

export class MemoryTreeRepo implements TreeRepo {
  private get entities() {
    return (g.__entityMemory ??= new Map());
  }
  private get relations() {
    return (g.__treeMemory ??= []);
  }

  async load(familyId: string): Promise<TreeSource> {
    const store = g.__familyMemoryStore;
    const chapters: TreeChapter[] = [...(store?.stories.values() ?? [])]
      .filter((s) => s.family_id === familyId && !s.parent_story_id && s.status !== "skipped")
      .map((s) => ({ id: s.id, storyteller_id: s.storyteller_id, facts: s.facts ?? [], question_id: s.question_id ?? null, text_ru: s.text_ru ?? null }));
    const family = store?.families?.get(familyId);
    return structuredClone({
      familyId,
      ...(family ? { family: { labs: family.labs ?? null, source: family.source } } : {}),
      entities: [...this.entities.values()].filter((e) => e.family_id === familyId),
      storytellers: [...(store?.storytellers.values() ?? [])].filter((s) => s.family_id === familyId),
      chapters,
      relations: this.relations.filter((r) => r.family_id === familyId),
    });
  }

  async insertPeople(rows: NewPerson[]): Promise<string[]> {
    const ok: string[] = [];
    for (const row of rows) {
      const clash = [...this.entities.values()].some((e) => e.family_id === row.family_id && sameAny(e.name_ru, row.name_ru));
      if (clash) {
        if (rows.length === 1) throw new TreeConflictError();
        continue;
      }
      this.entities.set(row.id, { ...row, same_as: row.same_as ?? null, updated_at: new Date().toISOString() } as FamilyEntity);
      ok.push(row.id);
    }
    return ok;
  }

  async updatePerson(familyId: string, id: string, patch: PersonPatch): Promise<void> {
    const cur = this.entities.get(id);
    if (!cur || cur.family_id !== familyId) return;
    if (patch.name_ru && [...this.entities.values()].some((e) => e.id !== id && e.family_id === familyId && sameAny(e.name_ru, patch.name_ru!))) {
      throw new TreeConflictError();
    }
    this.entities.set(id, { ...cur, ...patch, updated_at: new Date().toISOString() });
  }

  async linkStoryteller(storytellerId: string, entityId: string): Promise<void> {
    const st = g.__familyMemoryStore?.storytellers.get(storytellerId);
    if (st && !st.entity_id) st.entity_id = entityId;
  }

  async insertEdges(familyId: string, rows: TreeEdge[]): Promise<void> {
    for (const r of rows) {
      const dup = this.relations.some((x) => x.family_id === familyId && x.from_entity_id === r.from_entity_id && x.to_entity_id === r.to_entity_id && x.kind === r.kind);
      if (!dup) this.relations.push({ ...r, id: crypto.randomUUID(), family_id: familyId, created_at: new Date().toISOString() });
    }
  }

  async updateStorytellerGender(familyId: string, storytellerId: string, gender: FamilyEntity["gender"]): Promise<void> {
    const st = g.__familyMemoryStore?.storytellers.get(storytellerId);
    if (st && st.family_id === familyId) st.gender = gender ?? null;
  }

  async deleteEdgesOf(familyId: string, ids: string[]): Promise<void> {
    g.__treeMemory = this.relations.filter((r) => r.family_id !== familyId || (!ids.includes(r.from_entity_id) && !ids.includes(r.to_entity_id)));
  }
}

/**
 * #414: путь фото человека древа, который рассказчик (family_entities.photo_url по storytellers.entity_id). Без базы — из
 * памяти. Нет связи / фото / сбой — null (страница покажет фото со /start или букву).
 */
export async function entityPhotoPath(familyId: string, entityId: string | null | undefined): Promise<string | null> {
  if (!entityId) return null;
  const fromDb = await entityPhotoFromDb(familyId, entityId);
  if (fromDb === undefined) return g.__entityMemory?.get(entityId)?.photo_url ?? null;
  return fromDb;
}

export function getTreeRepo(): TreeRepo {
  return treeRepo() ?? new MemoryTreeRepo();
}

