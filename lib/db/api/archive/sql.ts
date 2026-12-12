import "server-only";
// А3б: витрины «Архив» на Kysely. Тот же контракт, что SupabaseArchiveSource (api.test.ts). Колонки — явные списки;
// stories.duration_sec — numeric (строка) → Number (§3). Тексты глав (story_texts) читает вызывающий через lib/book (область № 5).
import type { DbOrTx } from "../../sql/core";
import type { ArchiveSource, CenterBookRow, Show2FamilyRow, CenterFamilyRow, CenterStoryRow, CenterStorytellerRow, ShowFamilyRow, ShowStorytellerRow, ShowStoryRow } from "./core";

async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${what}: ${e instanceof Error ? e.message : "нет данных"}`);
  }
}

export class SqlArchiveSource implements ArchiveSource {
  constructor(private db: DbOrTx) {}

  async showFamilies() {
    const rows = await step("архив киоска", () =>
      this.db
        .selectFrom("families")
        .select(["id", "name", "is_demo", "created_at"])
        .where("source", "=", "kiosk")
        .where("archive_consent", "=", true)
        .limit(500)
        .execute(),
    );
    return rows as ShowFamilyRow[];
  }

  async show2Families(demoIds: readonly string[]) {
    const demo = [...demoIds];
    const rows = await step("показ 2.0", () =>
      this.db
        .selectFrom("families")
        .select(["id", "name", "is_demo", "created_at", "source", "archive_consent"])
        .where((eb) =>
          eb.or([
            eb.and([eb("source", "=", "kiosk"), eb("archive_consent", "=", true)]),
            ...(demo.length ? [eb.and([eb("is_demo", "=", true), eb("id", "in", demo)])] : []),
          ]),
        )
        .limit(500)
        .execute(),
    );
    return rows as Show2FamilyRow[];
  }

  async showContent(ids: string[]) {
    if (ids.length === 0) return { storytellers: [], stories: [] }; // in () — синтаксическая ошибка в pg
    const [st, stories] = await Promise.all([
      step("архив киоска, рассказчики", () =>
        this.db.selectFrom("storytellers").select(["id", "family_id", "name", "name_ko", "birth_year", "birth_place", "created_at"]).where("family_id", "in", ids).execute(),
      ),
      step("архив киоска, главы", () =>
        this.db
          .selectFrom("stories")
          .select(["id", "family_id", "storyteller_id", "block", "title", "title_ko", "quote", "quote_ko", "text_ru", "text_ko", "created_at"])
          .where("family_id", "in", ids)
          .where("status", "=", "ready")
          .where("parent_story_id", "is", null)
          .limit(5000)
          .execute(),
      ),
    ]);
    return { storytellers: st as ShowStorytellerRow[], stories: stories as ShowStoryRow[] };
  }

  async centerFamilies() {
    const rows = await step("архив", () =>
      this.db
        .selectFrom("families")
        .select(["id", "name", "source", "is_demo", "created_at"])
        .where("archive_consent", "=", true)
        .where("source", "=", "kiosk")
        .limit(500)
        .execute(),
    );
    return rows as CenterFamilyRow[];
  }

  async centerContent(ids: string[]) {
    if (ids.length === 0) return { storytellers: [], stories: [], books: [] };
    const [st, stories, books] = await Promise.all([
      step("архив, рассказчики", () =>
        this.db.selectFrom("storytellers").select(["family_id", "name", "name_ko", "birth_year", "birth_place", "created_at"]).where("family_id", "in", ids).execute(),
      ),
      step("архив, главы", () =>
        this.db
          .selectFrom("stories")
          .select(["id", "family_id", "block", "title", "title_ko", "quote", "duration_sec", "audio_url", "created_at"])
          .where("family_id", "in", ids)
          .where("status", "=", "ready")
          .where("parent_story_id", "is", null)
          .limit(5000)
          .execute(),
      ),
      step("архив, книги", () => this.db.selectFrom("books").select(["family_id", "status", "page_count", "created_at"]).where("family_id", "in", ids).execute()),
    ]);
    return {
      storytellers: st as CenterStorytellerRow[],
      stories: stories.map((s) => ({ ...s, duration_sec: s.duration_sec == null ? null : Number(s.duration_sec) })) as CenterStoryRow[],
      books: books as CenterBookRow[],
    };
  }
}
