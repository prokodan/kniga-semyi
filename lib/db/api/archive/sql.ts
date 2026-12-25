import "server-only";
// А3б: витрины «Архив» на Kysely. Тот же контракт, что SupabaseArchiveSource (api.test.ts). Колонки — явные списки;
// stories.duration_sec — numeric (строка) → Number (§3). Тексты глав (story_texts) читает вызывающий через lib/book (область № 5).
import { centerRules, type CenterRules } from "@/lib/centers/old-cabinet";
import { centersOn } from "@/lib/centers/on";
import { centerRows, shownIn } from "../../centers/query";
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
  constructor(
    private db: DbOrTx,
    private on: boolean = centersOn(),
  ) {}

  /** Строка книги рядом с семьёй — для второй проверки у вызывающего. Флаг выключен или АКНЦ не переведён (Ф3) — строки как были. */
  private async marked<T extends { id: string }>(rows: T[], on: CenterRules): Promise<T[]> {
    if (on !== true) return rows;
    const marks = await step("книги центра", () => centerRows(this.db, rows.map((f) => f.id), true));
    return rows.map((f) => ({ ...f, row: marks.get(f.id) ?? null }));
  }

  /** Из присланных id — только те, что центр показывает (и демо, если это экран): чужой id читателю ничего не даёт. */
  private shownIds(orgId: string, ids: string[], to: "screen" | "staff", on: CenterRules) {
    return this.db
      .selectFrom("families")
      .select("families.id")
      .where("families.id", "in", ids)
      .where((eb) => (to === "screen" ? eb.or([shownIn(eb, orgId, to, on), eb("families.is_demo", "=", true)]) : shownIn(eb, orgId, to, on)));
  }

  async showFamilies(orgId: string) {
    const on = await centerRules(this.on, orgId);
    const rows = await step("архив киоска", () =>
      this.db
        .selectFrom("families")
        .select(["id", "name", "is_demo", "created_at"])
        .where((eb) => shownIn(eb, orgId, "screen", on))
        .limit(500)
        .execute(),
    );
    return this.marked(rows as ShowFamilyRow[], on);
  }

  async show2Families(orgId: string, demoIds: readonly string[]) {
    const demo = [...demoIds];
    const on = await centerRules(this.on, orgId);
    const rows = await step("показ 2.0", () =>
      this.db
        .selectFrom("families")
        .select(["id", "name", "is_demo", "created_at", "source", "archive_consent"])
        .where((eb) =>
          eb.or([
            shownIn(eb, orgId, "screen", on),
            ...(demo.length ? [eb.and([eb("is_demo", "=", true), eb("id", "in", demo)])] : []),
          ]),
        )
        .limit(500)
        .execute(),
    );
    return this.marked(rows as Show2FamilyRow[], on);
  }

  async showContent(orgId: string, ids: string[]) {
    if (ids.length === 0) return { storytellers: [], stories: [] }; // in () — синтаксическая ошибка в pg
    const on = await centerRules(this.on, orgId);
    const [st, stories] = await Promise.all([
      step("архив киоска, рассказчики", () =>
        this.db.selectFrom("storytellers").select(["id", "family_id", "name", "name_ko", "birth_year", "birth_place", "created_at"]).where("family_id", "in", this.shownIds(orgId, ids, "screen", on)).execute(),
      ),
      step("архив киоска, главы", () =>
        this.db
          .selectFrom("stories")
          .select(["id", "family_id", "storyteller_id", "block", "title", "title_ko", "quote", "quote_ko", "text_ru", "text_ko", "created_at"])
          .where("family_id", "in", this.shownIds(orgId, ids, "screen", on))
          .where("status", "=", "ready")
          .where("parent_story_id", "is", null)
          .limit(5000)
          .execute(),
      ),
    ]);
    return { storytellers: st as ShowStorytellerRow[], stories: stories as ShowStoryRow[] };
  }

  async centerFamilies(orgId: string) {
    const on = await centerRules(this.on, orgId);
    const rows = await step("архив", () =>
      this.db
        .selectFrom("families")
        .select(["id", "name", "source", "is_demo", "created_at"])
        .where((eb) => shownIn(eb, orgId, "staff", on))
        .limit(500)
        .execute(),
    );
    return this.marked(rows as CenterFamilyRow[], on);
  }

  async centerContent(orgId: string, ids: string[]) {
    if (ids.length === 0) return { storytellers: [], stories: [], books: [] };
    const on = await centerRules(this.on, orgId);
    const [st, stories, books] = await Promise.all([
      step("архив, рассказчики", () =>
        this.db.selectFrom("storytellers").select(["family_id", "name", "name_ko", "birth_year", "birth_place", "created_at"]).where("family_id", "in", this.shownIds(orgId, ids, "staff", on)).execute(),
      ),
      step("архив, главы", () =>
        this.db
          .selectFrom("stories")
          .select(["id", "family_id", "block", "title", "title_ko", "quote", "duration_sec", "audio_url", "created_at"])
          .where("family_id", "in", this.shownIds(orgId, ids, "staff", on))
          .where("status", "=", "ready")
          .where("parent_story_id", "is", null)
          .limit(5000)
          .execute(),
      ),
      step("архив, книги", () => this.db.selectFrom("books").select(["family_id", "status", "page_count", "created_at"]).where("family_id", "in", this.shownIds(orgId, ids, "staff", on)).execute()),
    ]);
    return {
      storytellers: st as CenterStorytellerRow[],
      stories: stories.map((s) => ({ ...s, duration_sec: s.duration_sec == null ? null : Number(s.duration_sec) })) as CenterStoryRow[],
      books: books as CenterBookRow[],
    };
  }
}
