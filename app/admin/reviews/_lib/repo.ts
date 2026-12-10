// #232: хранилище ссылок носителей — интерфейс и память (локально без базы, тесты); база — lib/db/admin (А3-7: Kysely или supabase-js).
// Без server-only: тот же код читает scripts/reviews-export.ts.
import { randomUUID } from "node:crypto";
import type { ReviewFeedback, ReviewItem, ReviewLink, ReviewMode, ReviewPair } from "@/lib/types";
import type { FeedbackInput } from "./core";
import type { ItemSeed } from "./sets";

export interface NewLink {
  token_hash: string;
  pair: ReviewPair;
  mode: ReviewMode;
  reviewer_label: string;
  items_set: string;
  expires_at: string;
}

export interface LinkBundle {
  link: ReviewLink;
  items: ReviewItem[];
  feedback: ReviewFeedback[];
}

export interface ReviewStore {
  createLink(link: NewLink, items: ItemSeed[]): Promise<ReviewLink>;
  revokeLink(id: string): Promise<void>;
  /** Ссылка по хэшу токена (в том числе истёкшая / отозванная — статус решает вызывающий) */
  findByHash(tokenHash: string): Promise<ReviewLink | null>;
  /** Ссылка со всеми текстами и отзывами */
  bundle(link: ReviewLink): Promise<LinkBundle>;
  /** Все ссылки, новые сверху */
  links(): Promise<ReviewLink[]>;
  /** Записать отзыв (одна строка на текст + абзац). false — текст не из этой ссылки. */
  saveFeedback(linkId: string, input: FeedbackInput): Promise<boolean>;
}

// А3-7: SupabaseReviewStore перенесён в lib/db/admin (reviews-supabase.ts, рядом SqlReviewStore); здесь — тот же класс для
// scripts/reviews-export.ts и прежних импортов.
export { SupabaseReviewStore } from "@/lib/db/admin/reviews-supabase";

/** Память процесса: локально без Supabase и в тестах. */
export class MemoryReviewStore implements ReviewStore {
  private readonly linkRows: (ReviewLink & { token_hash: string })[] = [];
  private readonly itemRows: ReviewItem[] = [];
  private readonly fbRows: ReviewFeedback[] = [];

  async createLink(link: NewLink, items: ItemSeed[]): Promise<ReviewLink> {
    const row = { ...link, id: randomUUID(), revoked_at: null, created_at: new Date().toISOString() };
    this.linkRows.push(row);
    for (const i of items) this.itemRows.push({ ...i, id: randomUUID(), link_id: row.id });
    return strip(row);
  }

  async revokeLink(id: string): Promise<void> {
    const l = this.linkRows.find((x) => x.id === id);
    if (l && !l.revoked_at) l.revoked_at = new Date().toISOString();
  }

  async findByHash(tokenHash: string): Promise<ReviewLink | null> {
    const l = this.linkRows.find((x) => x.token_hash === tokenHash);
    return l ? strip(l) : null;
  }

  async bundle(link: ReviewLink): Promise<LinkBundle> {
    const items = this.itemRows.filter((i) => i.link_id === link.id).sort((a, b) => a.position - b.position);
    const ids = new Set(items.map((i) => i.id));
    return { link, items, feedback: this.fbRows.filter((f) => ids.has(f.item_id)).map((f) => ({ ...f })) };
  }

  async links(): Promise<ReviewLink[]> {
    return [...this.linkRows].reverse().map(strip);
  }

  async saveFeedback(linkId: string, input: FeedbackInput): Promise<boolean> {
    if (!this.itemRows.some((i) => i.id === input.item_id && i.link_id === linkId)) return false;
    const row: ReviewFeedback = {
      item_id: input.item_id,
      paragraph: input.paragraph,
      edited_text: input.edited_text,
      ratings: input.ratings,
      comment: input.comment,
      skipped: input.skipped,
      updated_at: new Date().toISOString(),
    };
    const i = this.fbRows.findIndex((f) => f.item_id === input.item_id && f.paragraph === input.paragraph);
    if (i >= 0) this.fbRows[i] = row;
    else this.fbRows.push(row);
    return true;
  }
}

function strip(l: ReviewLink & { token_hash?: string }): ReviewLink {
  const { token_hash: _omit, ...rest } = l;
  void _omit;
  return rest;
}
