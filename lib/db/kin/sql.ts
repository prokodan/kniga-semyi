// С2: ссылки и вопросы родных на Kysely — те же строки и правила, что у SupabaseKinStore (./store.ts). Берётся там, где
// supabase-js нет (обычный Postgres, lib/db/plain.ts); с Supabase путь прежний.
import type { DbOrTx } from "../sql/core";
import { KinTableMissing, type KinLinkRow, type KinQuestionRow, type KinStatus, type KinStore, type NewKinQuestion, type SealedFields } from "./store";

const LINK_COLS = ["id", "family_id", "token_hash", "scope", "created_at", "revoked_at"] as const;
const Q_COLS = [
  "id",
  "family_id",
  "storyteller_id",
  "question_enc",
  "asker_enc",
  "asker_age",
  "lang",
  "status",
  "verdict",
  "answer_story_id",
  "created_at",
  "removed_at",
] as const;

/** Наружу — код ошибки, без текста (в нём бывают значения строк). */
async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "42P01") throw new KinTableMissing();
    throw new Error(`${what}: ${code ?? "db"}`);
  }
}

export class SqlKinStore implements KinStore {
  constructor(private db: DbOrTx) {}

  linkByHash(hash: string) {
    return step("ссылка родных", async () => {
      const row = await this.db.selectFrom("kin_links").select(LINK_COLS).where("token_hash", "=", hash).executeTakeFirst();
      return (row as KinLinkRow | undefined) ?? null;
    });
  }

  activeLinks(familyId: string, scope: string) {
    return step(
      "ссылки родных",
      () =>
        this.db
          .selectFrom("kin_links")
          .select(LINK_COLS)
          .where("family_id", "=", familyId)
          .where("scope", "=", scope)
          .where("revoked_at", "is", null)
          .execute() as Promise<KinLinkRow[]>,
    );
  }

  async insertLink(row: Omit<KinLinkRow, "created_at" | "revoked_at">) {
    await step("новая ссылка родных", () => this.db.insertInto("kin_links").values(row).execute());
  }

  revokeLinks(familyId: string, scope: string, at: string) {
    return step("отзыв ссылки родных", async () => {
      const rows = await this.db
        .updateTable("kin_links")
        .set({ revoked_at: at })
        .where("family_id", "=", familyId)
        .where("scope", "=", scope)
        .where("revoked_at", "is", null)
        .returning("id")
        .execute();
      return rows.length;
    });
  }

  async insertQuestion(row: NewKinQuestion) {
    await step("вопрос родных", () => this.db.insertInto("kin_questions").values(row).execute());
  }

  questions(familyId: string) {
    return step(
      "вопросы родных",
      () => this.db.selectFrom("kin_questions").select(Q_COLS).where("family_id", "=", familyId).orderBy("created_at", "asc").execute() as Promise<KinQuestionRow[]>,
    );
  }

  setStatus(familyId: string, id: string, status: KinStatus, at: string) {
    return this.patch("модерация вопроса родных", familyId, id, { status, removed_at: status === "removed" ? at : null });
  }

  setAnswer(familyId: string, id: string, storyId: string) {
    return this.patch("ответ на вопрос родных", familyId, id, { answer_story_id: storyId });
  }

  setVerdict(familyId: string, id: string, verdict: string) {
    return this.patch("отметка вопроса родных", familyId, id, { verdict });
  }

  reseal(familyId: string, id: string, was: SealedFields, next: SealedFields) {
    return step("новый ключ вопроса родных", async () => {
      const rows = await this.db
        .updateTable("kin_questions")
        .set({ question_enc: next.question_enc, asker_enc: next.asker_enc })
        .where("family_id", "=", familyId)
        .where("id", "=", id)
        .where("question_enc", "=", was.question_enc)
        .where("asker_enc", "=", was.asker_enc)
        .returning("id")
        .execute();
      return rows.length > 0;
    });
  }

  private patch(what: string, familyId: string, id: string, set: { status?: string; removed_at?: string | null; answer_story_id?: string; verdict?: string }) {
    return step(what, async () => {
      const rows = await this.db.updateTable("kin_questions").set(set).where("family_id", "=", familyId).where("id", "=", id).returning("id").execute();
      return rows.length > 0;
    });
  }
}
