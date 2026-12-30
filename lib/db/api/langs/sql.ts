import "server-only";
// А3б: «Языки книги» на Kysely (docs/REPOSITORY.md §5). Тот же контракт, что SupabaseLangsRepo; ошибки — «<что>: <текст>».
// book_langs, from_langs, langs — text[] (массив JS), extras заказа — jsonb (только json(), §2 п. 5).
import type { SaveLangOrder } from "@/lib/payments";
import type { BookLang, BookLangConsent, SpokenLang, Story, Uuid } from "@/lib/types";
import { json, type DbOrTx } from "../../sql/core";
import type { LangsRepo } from "./core";

async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${what}: ${e instanceof Error ? e.message : "нет данных"}`);
  }
}

export class SqlLangsRepo implements LangsRepo {
  constructor(private db: DbOrTx) {}

  async setBookLangs(familyId: string, langs: BookLang[]) {
    await step("языки книги", () => this.db.updateTable("families").set({ book_langs: langs }).where("id", "=", familyId).execute());
  }

  async setSpokenLangs(familyId: string, storytellerId: string, langs: SpokenLang[]) {
    await step("язык вопросов", () =>
      this.db.updateTable("storytellers").set({ spoken_langs: langs }).where("id", "=", storytellerId).where("family_id", "=", familyId).execute(),
    );
  }

  async readyStories(familyId: string) {
    const rows = await step("главы семьи", () =>
      this.db
        .selectFrom("stories")
        .select(["id", "text_ko", "text_ru"])
        .where("family_id", "=", familyId)
        .where("status", "=", "ready")
        .where("parent_story_id", "is", null)
        .execute(),
    );
    return rows as Pick<Story, "id" | "text_ko" | "text_ru">[];
  }

  async markTranslating(ids: string[]) {
    if (ids.length === 0) return;
    await step("перевод глав", () =>
      this.db.updateTable("stories").set({ status: "translating", error: null }).where("id", "in", ids).where("status", "=", "ready").execute(),
    );
  }

  async saveConsent(row: Omit<BookLangConsent, "id" | "agreed_at">) {
    await step("согласие на языки", () =>
      this.db
        .insertInto("book_lang_consents")
        .values({
          family_id: row.family_id,
          storyteller_id: row.storyteller_id,
          reason: row.reason,
          from_langs: row.from_langs,
          langs: row.langs,
          text: row.text,
        })
        .execute(),
    );
  }

  async earlierLangs(familyId: string) {
    const rows = await step("прежние языки книги", () =>
      this.db
        .selectFrom("book_lang_consents")
        .select("from_langs")
        .where("family_id", "=", familyId)
        .where("reason", "=", "change")
        .orderBy("agreed_at", "desc")
        .limit(10)
        .execute(),
    );
    return rows.map((r) => (r.from_langs ?? []) as BookLang[]);
  }

  saveOrder: SaveLangOrder = async (row) => {
    const saved = await step("demo_orders insert", () =>
      this.db
        .insertInto("demo_orders")
        .values({
          family_id: row.family_id,
          product: row.product,
          amount_kzt: row.amount_kzt,
          extras: json(row.extras),
          status: row.status,
          provider: row.provider,
          paid_at: row.paid_at,
        })
        .returning("id")
        .executeTakeFirstOrThrow(),
    );
    return saved.id as Uuid;
  };
}
