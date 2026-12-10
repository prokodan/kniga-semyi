import "server-only";
// Хранилище словаря (#104): таблица family_entities (миграция #118) и главы stories.
// База — через lib/db/entities (А3-6: Kysely или supabase-js, выбор по области entities); без неё — память процесса
// (локальный запуск, mock).
// #245: текст глав — по правилу story_texts → колонки (withStoryTexts, одна загрузка на запрос); пишем по-прежнему
// в колонки stories (триггер stories_mirror_texts держит story_texts в ногу).
import { entityRepoDb } from "@/lib/db/entities";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { EntityError, type ChapterPatch, type ChapterText, type EntityRepo, type EntityRow, type NewEntity } from "./service";

const g = globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo; __entityMemory?: Map<string, EntityRow> };

/** Память процесса: те же истории, что у конвейера и правки главы (components/draft/save.ts). */
export class MemoryEntityRepo implements EntityRepo {
  constructor(
    readonly rows: Map<string, EntityRow> = (g.__entityMemory ??= new Map()),
    readonly stories: MemoryInterviewRepo = (g.__interviewMemoryRepo ??= new MemoryInterviewRepo()),
  ) {}

  async list(familyId: string) {
    return structuredClone([...this.rows.values()].filter((r) => r.family_id === familyId));
  }

  private clash(row: Pick<EntityRow, "id" | "family_id" | "name_ru">) {
    for (const r of this.rows.values()) {
      if (r.id !== row.id && r.family_id === row.family_id && r.name_ru.toLowerCase() === row.name_ru.toLowerCase()) {
        throw new EntityError("conflict", "Такое имя уже есть в словаре — объедините записи");
      }
    }
  }

  async insert(row: NewEntity) {
    const e: EntityRow = { ...row, id: crypto.randomUUID(), updated_at: new Date().toISOString() };
    this.clash(e);
    this.rows.set(e.id, e);
    return structuredClone(e);
  }

  async update(id: string, patch: Partial<NewEntity>) {
    const cur = this.rows.get(id);
    if (!cur) throw new EntityError("not_found", "Такой записи в словаре нет");
    const next = { ...cur, ...patch, updated_at: new Date().toISOString() };
    this.clash(next);
    this.rows.set(id, next);
    return structuredClone(next);
  }

  async remove(id: string) {
    this.rows.delete(id);
  }

  async chapters(familyId: string): Promise<ChapterText[]> {
    return [...this.stories.stories.values()]
      .filter((s) => s.family_id === familyId && !s.parent_story_id && s.status !== "skipped")
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map(({ id, status, title, quote, text_ru, title_ko, quote_ko, text_ko, facts }) => ({ id, status, title, quote, text_ru, title_ko, quote_ko, text_ko, facts: structuredClone(facts ?? []) }));
  }

  async saveChapter(id: string, patch: ChapterPatch) {
    const s = this.stories.stories.get(id);
    if (!s) throw new EntityError("not_found", "Глава не найдена");
    Object.assign(s, patch, { updated_at: new Date().toISOString() });
  }
}

export function getEntityRepo(): EntityRepo {
  return entityRepoDb() ?? new MemoryEntityRepo();
}
