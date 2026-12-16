// А3-7: хранилища ссылок носителей на supabase-js — SupabaseReviewStore (#232, /admin/reviews) и SupabaseCheckStore (#353,
// /admin/quality/checks, /review 2.0). Код перенесён из app/admin/{reviews,quality/checks}/_lib/repo.ts без изменений
// (там остались интерфейсы, типы и память — её читают тесты и локальный режим). Без server-only: те же классы читают
// scripts/reviews-export.ts (клиент staging передаётся снаружи).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { FeedbackInput } from "@/app/admin/reviews/_lib/core";
import type { LinkBundle, NewLink, ReviewStore } from "@/app/admin/reviews/_lib/repo";
import type { ItemSeed } from "@/app/admin/reviews/_lib/sets";
import type { CheckBundle, CheckFeedback, CheckFeedbackInput, CheckItem, CheckLink, CheckStore, NewCheckLink } from "@/app/admin/quality/checks/_lib/repo";
import type { CheckItemSeed } from "@/app/admin/quality/checks/_lib/materials";
import type { TermVerdicts } from "@/app/admin/quality/checks/_lib/core";
import type { ReviewFeedback, ReviewItem, ReviewLink, ReviewRatings } from "@/lib/types";

// ---------------- общее ----------------

/** terms с отметкой kept у всех строк, где носитель отметил «непонятен оригинал». */
export function withKept(terms: unknown): Record<string, unknown> {
  const t = { ...((terms ?? {}) as Record<string, unknown>) };
  const m = t.$;
  if (m && typeof m === "object") t.$ = { ...(m as Record<string, unknown>), kept: true };
  return t;
}

export const REVIEW_LINK_COLS = "id, pair, mode, reviewer_label, items_set, expires_at, revoked_at, created_at";
export const REVIEW_ITEM_COLS = "id, link_id, position, kind, source_lang, target_lang, title, source_text, model_text, prompt_version, persona";
export const REVIEW_FB_COLS = "item_id, paragraph, edited_text, ratings, comment, skipped, updated_at";

export const CHECK_LINK_COLS = "id, pair, mode, kind, criteria, ui_lang, reviewer_label, items_set, expires_at, revoked_at, completed_at, created_at";
export const CHECK_ITEM_COLS =
  "id, link_id, position, kind, source_lang, target_lang, title, source_text, model_text, prompt_version, persona, focus_terms, item_ref";
export const CHECK_FB_COLS = "item_id, paragraph, edited_text, ratings, comment, skipped, terms, updated_at";

export const checkFeedbackRow = (f: CheckFeedback): CheckFeedback => ({ ...f, ratings: (f.ratings ?? {}) as ReviewRatings, terms: (f.terms ?? {}) as TermVerdicts });

// ---------------- #232 ----------------

export class SupabaseReviewStore implements ReviewStore {
  constructor(private readonly db: SupabaseClient) {}

  async createLink(link: NewLink, items: ItemSeed[]): Promise<ReviewLink> {
    const { data, error } = await this.db.from("review_links").insert(link).select(REVIEW_LINK_COLS).single();
    if (error) throw new Error(`review_links: ${error.message}`);
    const created = data as ReviewLink;
    if (items.length) {
      const { error: e2 } = await this.db.from("review_items").insert(items.map((i) => ({ ...i, link_id: created.id })));
      if (e2) {
        await this.db.from("review_links").delete().eq("id", created.id);
        throw new Error(`review_items: ${e2.message}`);
      }
    }
    return created;
  }

  async revokeLink(id: string): Promise<void> {
    const { error } = await this.db.from("review_links").update({ revoked_at: new Date().toISOString() }).eq("id", id).is("revoked_at", null);
    if (error) throw new Error(`review_links: ${error.message}`);
  }

  async findByHash(tokenHash: string): Promise<ReviewLink | null> {
    const { data, error } = await this.db.from("review_links").select(REVIEW_LINK_COLS).eq("token_hash", tokenHash).maybeSingle();
    if (error) throw new Error(`review_links: ${error.message}`);
    return (data as ReviewLink | null) ?? null;
  }

  async bundle(link: ReviewLink): Promise<LinkBundle> {
    const { data: items, error } = await this.db.from("review_items").select(REVIEW_ITEM_COLS).eq("link_id", link.id).order("position");
    if (error) throw new Error(`review_items: ${error.message}`);
    const list = (items ?? []) as ReviewItem[];
    let feedback: ReviewFeedback[] = [];
    if (list.length) {
      const { data: fb, error: e2 } = await this.db.from("review_feedback").select(REVIEW_FB_COLS).in("item_id", list.map((i) => i.id));
      if (e2) throw new Error(`review_feedback: ${e2.message}`);
      feedback = ((fb ?? []) as ReviewFeedback[]).map((f) => ({ ...f, ratings: (f.ratings ?? {}) as ReviewRatings }));
    }
    return { link, items: list, feedback };
  }

  async links(): Promise<ReviewLink[]> {
    const { data, error } = await this.db.from("review_links").select(REVIEW_LINK_COLS).order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error(`review_links: ${error.message}`);
    return (data ?? []) as ReviewLink[];
  }

  async saveFeedback(linkId: string, input: FeedbackInput): Promise<boolean> {
    const { data: item, error } = await this.db.from("review_items").select("id").eq("id", input.item_id).eq("link_id", linkId).maybeSingle();
    if (error) throw new Error(`review_items: ${error.message}`);
    if (!item) return false;
    const { error: e2 } = await this.db.from("review_feedback").upsert(
      {
        item_id: input.item_id,
        paragraph: input.paragraph,
        edited_text: input.edited_text,
        ratings: input.ratings,
        comment: input.comment,
        skipped: input.skipped,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "item_id,paragraph" },
    );
    if (e2) throw new Error(`review_feedback: ${e2.message}`);
    return true;
  }
}

// ---------------- #353 ----------------

export class SupabaseCheckStore implements CheckStore {
  constructor(private readonly db: SupabaseClient) {}

  async createLink(link: NewCheckLink, items: CheckItemSeed[]): Promise<CheckLink> {
    const { data, error } = await this.db
      .from("review_links")
      .insert({ ...link, mode: "texts" })
      .select(CHECK_LINK_COLS)
      .single();
    if (error) throw new Error(`review_links: ${error.message}`);
    const created = data as CheckLink;
    if (items.length) {
      const { error: e2 } = await this.db.from("review_items").insert(items.map((i) => ({ ...i, link_id: created.id })));
      if (e2) {
        await this.db.from("review_links").delete().eq("id", created.id);
        throw new Error(`review_items: ${e2.message}`);
      }
    }
    return created;
  }

  async findByHash(tokenHash: string): Promise<CheckLink | null> {
    const { data, error } = await this.db.from("review_links").select(CHECK_LINK_COLS).eq("token_hash", tokenHash).maybeSingle();
    if (error) throw new Error(`review_links: ${error.message}`);
    return (data as CheckLink | null) ?? null;
  }

  async bundle(link: CheckLink): Promise<CheckBundle> {
    const { data: items, error } = await this.db.from("review_items").select(CHECK_ITEM_COLS).eq("link_id", link.id).order("position");
    if (error) throw new Error(`review_items: ${error.message}`);
    const list = (items ?? []) as CheckItem[];
    let feedback: CheckFeedback[] = [];
    if (list.length) {
      const { data: fb, error: e2 } = await this.db.from("review_feedback").select(CHECK_FB_COLS).in("item_id", list.map((i) => i.id));
      if (e2) throw new Error(`review_feedback: ${e2.message}`);
      feedback = ((fb ?? []) as CheckFeedback[]).map(checkFeedbackRow);
    }
    return { link, items: list, feedback };
  }

  async links(): Promise<CheckLink[]> {
    const { data, error } = await this.db.from("review_links").select(CHECK_LINK_COLS).order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error(`review_links: ${error.message}`);
    return (data ?? []) as CheckLink[];
  }

  async saveFeedback(linkId: string, input: CheckFeedbackInput): Promise<boolean> {
    const { data: item, error } = await this.db.from("review_items").select("id").eq("id", input.item_id).eq("link_id", linkId).maybeSingle();
    if (error) throw new Error(`review_items: ${error.message}`);
    if (!item) return false;
    const { error: e2 } = await this.db.from("review_feedback").upsert(
      {
        item_id: input.item_id,
        paragraph: input.paragraph,
        edited_text: input.edited_text,
        ratings: input.ratings,
        comment: input.comment,
        skipped: input.skipped,
        terms: input.terms ?? {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: "item_id,paragraph" },
    );
    if (e2) throw new Error(`review_feedback: ${e2.message}`);
    return true;
  }

  async complete(linkId: string): Promise<void> {
    const { error } = await this.db.from("review_links").update({ completed_at: new Date().toISOString() }).eq("id", linkId).is("completed_at", null);
    if (error) throw new Error(`review_links: ${error.message}`);
  }

  async revoke(linkId: string): Promise<void> {
    const { error } = await this.db.from("review_links").update({ revoked_at: new Date().toISOString() }).eq("id", linkId).is("revoked_at", null);
    if (error) throw new Error(`review_links: ${error.message}`);
  }

  async keepOriginal(itemId: string): Promise<void> {
    const { data, error } = await this.db.from("review_feedback").select("paragraph, terms").eq("item_id", itemId);
    if (error) throw new Error(`review_feedback: ${error.message}`);
    for (const r of (data ?? []) as { paragraph: number; terms: unknown }[]) {
      if (!r.terms || typeof r.terms !== "object" || !("$" in (r.terms as object))) continue;
      // запасной путь (#477): триггер set_updated_at всё равно двигает updated_at — разбор увидит текст ещё раз
      const { error: e2 } = await this.db.from("review_feedback").update({ terms: withKept(r.terms) }).eq("item_id", itemId).eq("paragraph", r.paragraph);
      if (e2) throw new Error(`review_feedback: ${e2.message}`);
    }
  }
  /** Л1e (флаг review_v2): почта носителя — только шифртекст и HMAC (review_contacts); повтор заменяет. */
  async saveContact(linkId: string, emailEnc: string, emailHmac: string): Promise<void> {
    const { error } = await this.db.from("review_contacts").upsert({ link_id: linkId, email_enc: emailEnc, email_hmac: emailHmac }, { onConflict: "link_id" });
    if (error) throw new Error(`review_contacts: ${error.message}`);
  }
}
