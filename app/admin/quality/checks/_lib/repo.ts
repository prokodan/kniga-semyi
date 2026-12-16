// #353: хранилище ссылок /review 2.0 — те же таблицы review_links / review_items / review_feedback (#232)
// + поля миграции 20261128200000 (kind, criteria, ui_lang, completed_at, focus_terms, item_ref, terms).
// Интерфейс, типы и память (локально без базы, тесты); база — lib/db/admin (А3-7). Без server-only: тесты.
import { randomUUID } from "node:crypto";
import type { ReviewAxis, ReviewFeedback, ReviewItem, ReviewLink, ReviewPair, ReviewRatings, ReviewTaskLang, ReviewTaskType } from "@/lib/types";
import type { FeedbackInput } from "@/app/admin/reviews/_lib/core";
import type { CheckKind, FocusTerm, TermVerdicts, UiLang } from "./core";
import type { CheckItemSeed } from "./materials";
import type { N2Kind } from "@/app/review/_lib/n2/core";

/** Л1e (флаг review_v2): у задания v2 kind — тип задания (phrases | ui | book), pair — «ru-<язык>», ui_lang — язык носителя. */
/** Л2e (#1306): + задания Н2 — book_compare | asr | dialog. */
export type LinkKind = CheckKind | ReviewTaskType | N2Kind;
export type LinkUiLang = UiLang | ReviewTaskLang;

export interface CheckLink extends Omit<ReviewLink, "pair"> {
  /** #232 / #353: ru-ko | ru-kk; Л1e: ru-<язык задания> */
  pair: ReviewPair | `ru-${ReviewTaskLang}`;
  /** null — старая ссылка #232 */
  kind: LinkKind | null;
  criteria: ReviewAxis[] | null;
  ui_lang: LinkUiLang | null;
  completed_at: string | null;
}
export interface CheckItem extends ReviewItem {
  focus_terms: FocusTerm[] | null;
  item_ref: string | null;
}
export interface CheckFeedback extends ReviewFeedback {
  terms: TermVerdicts;
}
export interface CheckBundle {
  link: CheckLink;
  items: CheckItem[];
  feedback: CheckFeedback[];
}

export interface NewCheckLink {
  token_hash: string;
  pair: CheckLink["pair"];
  kind: LinkKind;
  criteria: ReviewAxis[];
  ui_lang: LinkUiLang;
  reviewer_label: string;
  items_set: string;
  expires_at: string;
}

export type CheckFeedbackInput = FeedbackInput & { terms: TermVerdicts | null };

export interface CheckStore {
  createLink(link: NewCheckLink, items: CheckItemSeed[]): Promise<CheckLink>;
  findByHash(tokenHash: string): Promise<CheckLink | null>;
  bundle(link: CheckLink): Promise<CheckBundle>;
  links(): Promise<CheckLink[]>;
  /** false — текст не из этой ссылки */
  saveFeedback(linkId: string, input: CheckFeedbackInput): Promise<boolean>;
  complete(linkId: string): Promise<void>;
  revoke(linkId: string): Promise<void>;
  /**
   * #465: «Непонятен оригинал» — Данил решил оставить текст: отметка kept в terms["$"] (карточка банка уходит).
   * #477: только запасной путь для базы до миграции — решение теперь в находке про банк (lib/quality/bank-findings.ts),
   * отзыв не трогаем: эта запись двигает updated_at отзыва (триггер), и quality-digest разбирает текст ещё раз.
   */
  keepOriginal(itemId: string): Promise<void>;
  /**
   * Л1e: почта носителя задания v2 — только шифртекст (AES-256-GCM, ACCOUNT_KEY) и HMAC (AUTH_PEPPER); таблица review_contacts.
   * Повтор на ту же ссылку заменяет прежнюю.
   */
  saveContact(linkId: string, emailEnc: string, emailHmac: string): Promise<void>;
}

// А3-7: SupabaseCheckStore перенесён в lib/db/admin (reviews-supabase.ts, рядом SqlCheckStore); здесь — тот же класс для
// scripts/reviews-export.ts и прежних импортов; withKept — общий помощник адаптеров и памяти.
export { SupabaseCheckStore } from "@/lib/db/admin/reviews-supabase";
import { withKept } from "@/lib/db/admin/reviews-supabase";

const fbRow = (f: CheckFeedback): CheckFeedback => ({ ...f, ratings: (f.ratings ?? {}) as ReviewRatings, terms: (f.terms ?? {}) as TermVerdicts });

/** Память процесса: локально без Supabase и в тестах. */
export class MemoryCheckStore implements CheckStore {
  private readonly linkRows: (CheckLink & { token_hash: string })[] = [];
  private readonly itemRows: CheckItem[] = [];
  private readonly fbRows: CheckFeedback[] = [];

  async createLink(link: NewCheckLink, items: CheckItemSeed[]): Promise<CheckLink> {
    const row = { ...link, mode: "texts" as const, id: randomUUID(), revoked_at: null, completed_at: null, created_at: new Date().toISOString() };
    this.linkRows.push(row);
    for (const i of items) this.itemRows.push({ ...i, id: randomUUID(), link_id: row.id });
    return strip(row);
  }

  async findByHash(tokenHash: string): Promise<CheckLink | null> {
    const l = this.linkRows.find((x) => x.token_hash === tokenHash);
    return l ? strip(l) : null;
  }

  async bundle(link: CheckLink): Promise<CheckBundle> {
    const items = this.itemRows.filter((i) => i.link_id === link.id).sort((a, b) => a.position - b.position);
    const ids = new Set(items.map((i) => i.id));
    return { link, items, feedback: this.fbRows.filter((f) => ids.has(f.item_id)).map((f) => fbRow({ ...f })) };
  }

  async links(): Promise<CheckLink[]> {
    return [...this.linkRows].reverse().map(strip);
  }

  async saveFeedback(linkId: string, input: CheckFeedbackInput): Promise<boolean> {
    if (!this.itemRows.some((i) => i.id === input.item_id && i.link_id === linkId)) return false;
    const row: CheckFeedback = {
      item_id: input.item_id,
      paragraph: input.paragraph,
      edited_text: input.edited_text,
      ratings: input.ratings,
      comment: input.comment,
      skipped: input.skipped,
      terms: input.terms ?? {},
      updated_at: new Date().toISOString(),
    };
    const i = this.fbRows.findIndex((f) => f.item_id === input.item_id && f.paragraph === input.paragraph);
    if (i >= 0) this.fbRows[i] = row;
    else this.fbRows.push(row);
    return true;
  }

  async complete(linkId: string): Promise<void> {
    const l = this.linkRows.find((x) => x.id === linkId);
    if (l && !l.completed_at) l.completed_at = new Date().toISOString();
  }

  async revoke(linkId: string): Promise<void> {
    const l = this.linkRows.find((x) => x.id === linkId);
    if (l && !l.revoked_at) l.revoked_at = new Date().toISOString();
  }

  async keepOriginal(itemId: string): Promise<void> {
    for (const f of this.fbRows) if (f.item_id === itemId && "$" in (f.terms ?? {})) f.terms = withKept(f.terms) as TermVerdicts;
  }

  /** Л1e: память — только для тестов и локального режима (шифртекст и HMAC, адреса нет и здесь). */
  readonly contacts = new Map<string, { email_enc: string; email_hmac: string }>();
  async saveContact(linkId: string, emailEnc: string, emailHmac: string): Promise<void> {
    if (!this.linkRows.some((l) => l.id === linkId)) throw new Error("review_contacts: нет такой ссылки");
    this.contacts.set(linkId, { email_enc: emailEnc, email_hmac: emailHmac });
  }
}

function strip(l: CheckLink & { token_hash?: string }): CheckLink {
  const { token_hash: _omit, ...rest } = l;
  void _omit;
  return rest;
}
