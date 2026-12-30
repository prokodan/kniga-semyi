import "server-only";
// А3-9: хвосты lib/* на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же, что у supabase.ts — тест lib/db/tails/tails.test.ts
// (оба на одних данных в PGlite). Отличия от supabase-js (§3): время приходит как «…123Z»; ошибки — DbError с кодом Postgres
// (42P01 «таблицы нет» вместо PGRST205 — lib/spelling/store.ts узнаёт оба); колонки перечислены явно (§2 п. 7).
import type { ConsentStore, NewConsent } from "@/lib/consent/store";
import type { FamilyConsent } from "@/lib/consent/rules";
import type { FamilySpelling } from "@/lib/types";
import type { DbOrTx } from "../sql/core";
import { DbError, type SpellingDb, type SpellingValues, type StageDb, type StageRow, type WelcomeColumn, type WelcomeDb } from "./types";

const dbError = (e: unknown): DbError => new DbError(e instanceof Error ? e.message : String(e), (e as { code?: string } | null)?.code);

const CONSENT_COLS = ["id", "family_id", "storyteller_id", "kind", "policy_version", "consent_version", "method", "created_at"] as const;
/** #1715: + дано / отозвано (миграция 20261226010000; до migrate колонки нет — все строки «дано»). */
const CONSENT_COLS_V3 = [...CONSENT_COLS, "action"] as const;
const noAction = (e: unknown) => (e as { code?: string } | null)?.code === "42703";
const SPELLING_COLS = ["id", "family_id", "entity_id", "from_ru", "to_ru", "from_ko", "to_ko", "source", "created_at"] as const;

export class SqlConsentStore implements ConsentStore {
  constructor(private db: DbOrTx) {}
  async list(familyId: string) {
    try {
      return (await this.db.selectFrom("family_consents").select(CONSENT_COLS_V3).where("family_id", "=", familyId).orderBy("created_at", "asc").execute()) as FamilyConsent[];
    } catch (e) {
      if (noAction(e)) return this.listBefore(familyId);
      throw new Error(`согласия семьи: ${dbError(e).message}`);
    }
  }
  private async listBefore(familyId: string) {
    try {
      const rows = await this.db.selectFrom("family_consents").select(CONSENT_COLS).where("family_id", "=", familyId).orderBy("created_at", "asc").execute();
      return rows.map((r) => ({ ...r, action: "given" })) as FamilyConsent[];
    } catch (e) {
      throw new Error(`согласия семьи: ${dbError(e).message}`);
    }
  }
  async add({ action = "given", ...input }: NewConsent) {
    try {
      // отзыв — с колонкой action; согласие — без неё (её значение по умолчанию): так запись идёт и до migrate
      const row = await this.db
        .insertInto("family_consents")
        .values({ kind: "recording", ...input, ...(action === "given" ? {} : { action }) })
        .returning(CONSENT_COLS)
        .executeTakeFirstOrThrow();
      return { ...row, action } as FamilyConsent;
    } catch (e) {
      throw new Error(`сохранение согласия: ${dbError(e).message}`);
    }
  }
}

export class SqlSpellingDb implements SpellingDb {
  constructor(private db: DbOrTx) {}
  async list(familyId: string) {
    try {
      return (await this.db.selectFrom("family_spellings").select(SPELLING_COLS).where("family_id", "=", familyId).orderBy("created_at", "asc").orderBy("id", "asc").execute()) as FamilySpelling[];
    } catch (e) {
      throw dbError(e);
    }
  }
  async add(familyId: string, values: SpellingValues) {
    try {
      await this.db.insertInto("family_spellings").values({ family_id: familyId, ...values }).execute();
    } catch (e) {
      throw dbError(e);
    }
  }
}

export class SqlWelcomeDb implements WelcomeDb {
  constructor(private db: DbOrTx) {}
  async markOnce(familyId: string, column: WelcomeColumn, at: string) {
    try {
      // Колонка из закрытого списка WelcomeColumn; «только первый раз» — условие is null в том же update.
      const q = this.db.updateTable("families");
      if (column === "welcome_done_at") await q.set({ welcome_done_at: at }).where("id", "=", familyId).where("welcome_done_at", "is", null).execute();
      else await q.set({ welcome_autoplayed_at: at }).where("id", "=", familyId).where("welcome_autoplayed_at", "is", null).execute();
    } catch (e) {
      throw dbError(e);
    }
  }
}

export class SqlStageDb implements StageDb {
  constructor(private db: DbOrTx) {}
  async story(storyId: string): Promise<StageRow | null> {
    try {
      const row = await this.db.selectFrom("stories").select(["family_id", "question_id", "block", "parent_story_id"]).where("id", "=", storyId).executeTakeFirst();
      return (row as StageRow | undefined) ?? null;
    } catch {
      return null;
    }
  }
}
