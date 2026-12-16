import "server-only";
// А3-7: хранилища ссылок носителей на Kysely (docs/REPOSITORY.md §5): SqlReviewStore (#232) и SqlCheckStore (#353). Контракт
// тот же, что у MemoryReviewStore / MemoryCheckStore и supabase-вариантов — тест lib/db/admin/admin.test.ts (память = Kysely
// на PGlite). Отличия от supabase-js (§3): ссылка и её тексты создаются одной транзакцией (откат целиком вместо «удалить ссылку,
// если тексты не легли»); jsonb (ratings, terms, criteria, focus_terms) — только json(), у focus_terms «нет» — SQL NULL;
// отзыв — upsert по (item_id, paragraph); время — «…123Z»; пустой in () не уходит в базу.
import type { FeedbackInput } from "@/app/admin/reviews/_lib/core";
import type { LinkBundle, NewLink, ReviewStore } from "@/app/admin/reviews/_lib/repo";
import type { ItemSeed } from "@/app/admin/reviews/_lib/sets";
import type { CheckBundle, CheckFeedback, CheckFeedbackInput, CheckItem, CheckLink, CheckStore, NewCheckLink } from "@/app/admin/quality/checks/_lib/repo";
import type { CheckItemSeed } from "@/app/admin/quality/checks/_lib/materials";
import type { ReviewFeedback, ReviewItem, ReviewLink, ReviewRatings } from "@/lib/types";
import { json, withTx, type DbOrTx } from "../sql/core";
import { checkFeedbackRow, withKept } from "./reviews-supabase";
import { tagged } from "./sql";

const LINK_COLS = ["id", "pair", "mode", "reviewer_label", "items_set", "expires_at", "revoked_at", "created_at"] as const;
const ITEM_COLS = ["id", "link_id", "position", "kind", "source_lang", "target_lang", "title", "source_text", "model_text", "prompt_version", "persona"] as const;
const FB_COLS = ["item_id", "paragraph", "edited_text", "ratings", "comment", "skipped", "updated_at"] as const;

const CHECK_LINK_COLS = ["id", "pair", "mode", "kind", "criteria", "ui_lang", "reviewer_label", "items_set", "expires_at", "revoked_at", "completed_at", "created_at"] as const;
const CHECK_ITEM_COLS = [...ITEM_COLS, "focus_terms", "item_ref"] as const;
const CHECK_FB_COLS = ["item_id", "paragraph", "edited_text", "ratings", "comment", "skipped", "terms", "updated_at"] as const;

const itemRow = (i: ItemSeed, linkId: string) => ({
  link_id: linkId,
  position: i.position,
  kind: i.kind,
  source_lang: i.source_lang,
  target_lang: i.target_lang,
  title: i.title,
  source_text: i.source_text,
  model_text: i.model_text,
  prompt_version: i.prompt_version,
  persona: i.persona,
});

export class SqlReviewStore implements ReviewStore {
  constructor(private readonly db: DbOrTx) {}

  async createLink(link: NewLink, items: ItemSeed[]): Promise<ReviewLink> {
    return withTx(this.db, async (tx) => {
      const created = await tagged("review_links", () => tx.insertInto("review_links").values(link).returning(LINK_COLS).executeTakeFirstOrThrow());
      if (items.length) await tagged("review_items", () => tx.insertInto("review_items").values(items.map((i) => itemRow(i, created.id))).execute());
      return created as unknown as ReviewLink;
    });
  }

  async revokeLink(id: string): Promise<void> {
    await tagged("review_links", () =>
      this.db.updateTable("review_links").set({ revoked_at: new Date().toISOString() }).where("id", "=", id).where("revoked_at", "is", null).execute(),
    );
  }

  async findByHash(tokenHash: string): Promise<ReviewLink | null> {
    const row = await tagged("review_links", () => this.db.selectFrom("review_links").select(LINK_COLS).where("token_hash", "=", tokenHash).executeTakeFirst());
    return (row as unknown as ReviewLink | undefined) ?? null;
  }

  async bundle(link: ReviewLink): Promise<LinkBundle> {
    const items = (await tagged("review_items", () => this.db.selectFrom("review_items").select(ITEM_COLS).where("link_id", "=", link.id).orderBy("position").execute())) as unknown as ReviewItem[];
    let feedback: ReviewFeedback[] = [];
    if (items.length) {
      const fb = await tagged("review_feedback", () => this.db.selectFrom("review_feedback").select(FB_COLS).where("item_id", "in", items.map((i) => i.id)).execute());
      feedback = (fb as unknown as ReviewFeedback[]).map((f) => ({ ...f, ratings: (f.ratings ?? {}) as ReviewRatings }));
    }
    return { link, items, feedback };
  }

  async links(): Promise<ReviewLink[]> {
    const rows = await tagged("review_links", () => this.db.selectFrom("review_links").select(LINK_COLS).orderBy("created_at", "desc").limit(200).execute());
    return rows as unknown as ReviewLink[];
  }

  async saveFeedback(linkId: string, input: FeedbackInput): Promise<boolean> {
    const item = await tagged("review_items", () =>
      this.db.selectFrom("review_items").select("id").where("id", "=", input.item_id).where("link_id", "=", linkId).executeTakeFirst(),
    );
    if (!item) return false;
    const at = new Date().toISOString();
    const set = { edited_text: input.edited_text, ratings: json(input.ratings), comment: input.comment, skipped: input.skipped, updated_at: at };
    await tagged("review_feedback", () =>
      this.db
        .insertInto("review_feedback")
        .values({ item_id: input.item_id, paragraph: input.paragraph, ...set })
        .onConflict((oc) => oc.columns(["item_id", "paragraph"]).doUpdateSet(set))
        .execute(),
    );
    return true;
  }
}

export class SqlCheckStore implements CheckStore {
  constructor(private readonly db: DbOrTx) {}

  async createLink(link: NewCheckLink, items: CheckItemSeed[]): Promise<CheckLink> {
    return withTx(this.db, async (tx) => {
      const created = await tagged("review_links", () =>
        tx
          .insertInto("review_links")
          .values({ ...link, criteria: json(link.criteria), mode: "texts" })
          .returning(CHECK_LINK_COLS)
          .executeTakeFirstOrThrow(),
      );
      if (items.length) {
        await tagged("review_items", () =>
          tx
            .insertInto("review_items")
            // нет фокус-слов — настоящий NULL (как PostgREST), а не jsonb 'null'
            .values(items.map((i) => ({ ...itemRow(i, created.id), focus_terms: i.focus_terms == null ? null : json(i.focus_terms), item_ref: i.item_ref })))
            .execute(),
        );
      }
      return created as unknown as CheckLink;
    });
  }

  async findByHash(tokenHash: string): Promise<CheckLink | null> {
    const row = await tagged("review_links", () => this.db.selectFrom("review_links").select(CHECK_LINK_COLS).where("token_hash", "=", tokenHash).executeTakeFirst());
    return (row as unknown as CheckLink | undefined) ?? null;
  }

  async bundle(link: CheckLink): Promise<CheckBundle> {
    const items = (await tagged("review_items", () =>
      this.db.selectFrom("review_items").select(CHECK_ITEM_COLS).where("link_id", "=", link.id).orderBy("position").execute(),
    )) as unknown as CheckItem[];
    let feedback: CheckFeedback[] = [];
    if (items.length) {
      const fb = await tagged("review_feedback", () => this.db.selectFrom("review_feedback").select(CHECK_FB_COLS).where("item_id", "in", items.map((i) => i.id)).execute());
      feedback = (fb as unknown as CheckFeedback[]).map(checkFeedbackRow);
    }
    return { link, items, feedback };
  }

  async links(): Promise<CheckLink[]> {
    const rows = await tagged("review_links", () => this.db.selectFrom("review_links").select(CHECK_LINK_COLS).orderBy("created_at", "desc").limit(200).execute());
    return rows as unknown as CheckLink[];
  }

  async saveFeedback(linkId: string, input: CheckFeedbackInput): Promise<boolean> {
    const item = await tagged("review_items", () =>
      this.db.selectFrom("review_items").select("id").where("id", "=", input.item_id).where("link_id", "=", linkId).executeTakeFirst(),
    );
    if (!item) return false;
    const at = new Date().toISOString();
    const set = {
      edited_text: input.edited_text,
      ratings: json(input.ratings),
      comment: input.comment,
      skipped: input.skipped,
      terms: json(input.terms ?? {}),
      updated_at: at,
    };
    await tagged("review_feedback", () =>
      this.db
        .insertInto("review_feedback")
        .values({ item_id: input.item_id, paragraph: input.paragraph, ...set })
        .onConflict((oc) => oc.columns(["item_id", "paragraph"]).doUpdateSet(set))
        .execute(),
    );
    return true;
  }

  async complete(linkId: string): Promise<void> {
    await tagged("review_links", () =>
      this.db.updateTable("review_links").set({ completed_at: new Date().toISOString() }).where("id", "=", linkId).where("completed_at", "is", null).execute(),
    );
  }

  async revoke(linkId: string): Promise<void> {
    await tagged("review_links", () =>
      this.db.updateTable("review_links").set({ revoked_at: new Date().toISOString() }).where("id", "=", linkId).where("revoked_at", "is", null).execute(),
    );
  }

  async keepOriginal(itemId: string): Promise<void> {
    const rows = await tagged("review_feedback", () => this.db.selectFrom("review_feedback").select(["paragraph", "terms"]).where("item_id", "=", itemId).execute());
    for (const r of rows) {
      if (!r.terms || typeof r.terms !== "object" || !("$" in (r.terms as object))) continue;
      // запасной путь (#477): триггер set_updated_at всё равно двигает updated_at — разбор увидит текст ещё раз
      await tagged("review_feedback", () =>
        this.db.updateTable("review_feedback").set({ terms: json(withKept(r.terms)) }).where("item_id", "=", itemId).where("paragraph", "=", r.paragraph).execute(),
      );
    }
  }
  /** Л1e (флаг review_v2): почта носителя — только шифртекст и HMAC (review_contacts); повтор заменяет. */
  async saveContact(linkId: string, emailEnc: string, emailHmac: string): Promise<void> {
    await tagged("review_contacts", () =>
      this.db
        .insertInto("review_contacts")
        .values({ link_id: linkId, email_enc: emailEnc, email_hmac: emailHmac })
        .onConflict((oc) => oc.column("link_id").doUpdateSet({ email_enc: emailEnc, email_hmac: emailHmac }))
        .execute(),
    );
  }
}
