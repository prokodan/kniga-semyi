// Л3 (12.12, флаг accounts_v1): порт хранилища «книги по приглашению центра» (org_families) и «Сообщить о проблеме»
// (feedback) + двойник в памяти (локально, тесты, e2e без DATABASE_URL). Kysely — lib/db/community/sql.ts.
// Принцип приватности №1: в feedback вместо семьи — 8 знаков id книги; центр видит только число книг.

export const FEEDBACK_PAGES = ["book", "record", "cabinet"] as const;
export type FeedbackPage = (typeof FEEDBACK_PAGES)[number];

export const FEEDBACK_KINDS = ["record", "open", "pay", "other"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const FEEDBACK_MESSAGE_MAX = 1000;
export const FEEDBACK_DEVICE_MAX = 80;

export interface NewFeedback {
  familyShort: string | null;
  page: FeedbackPage;
  kind: FeedbackKind;
  message: string;
  device: string;
}

export interface FeedbackRow {
  id: string;
  family_short: string | null;
  page: string;
  kind: string;
  message: string;
  device: string;
  created_at: string;
}

export interface OrgBooks {
  total: number;
  /** Книг за последние сутки. */
  today: number;
}

/**
 * Т16 (13.12): воронка теста центра — только числа по книгам, созданным по ссылке центра (без демо). Книги — «семьи» в k-анонимности
 * (бот показывает меньше K_MIN как «<3»); ни имён, ни текстов, ни id семей здесь нет.
 */
export interface OrgFunnel {
  books: OrgBooks;
  /** Книги с согласием (галочка или голосовое согласие рассказчика). */
  consent: number;
  /** Книги с первой записью (основной рассказ, без уточнений и пропусков). */
  firstRecord: number;
  /** Книги, где глава «Корни» готова. */
  roots: number;
  /** Готовых глав (рассказчик × раздел) во всех книгах центра. */
  chapters: number;
  /** Ответы голосом (записи с аудио, без пропусков; уточнения — тоже ответы) и их длительность, минут. */
  voice: { answers: number; minutes: number };
  /** «Сообщить о проблеме» за последние сутки по страницам — только число, без текстов. */
  feedbackDay: Record<FeedbackPage, number>;
  stuck: {
    /** Книги без первой записи дольше ORG_STUCK.noRecordHours часов. */
    noFirstRecord: number;
    /** Книги, где рассказ в обработке дольше ORG_STUCK.processingMin минут. */
    processing: number;
  };
}

/** Пороги «застряли» для воронки центра. processingMin совпадает с ALERTS.storyStuckMin бота (сторож — тест lib/bot/akcc.test.ts). */
export const ORG_STUCK = { noRecordHours: 24, processingMin: 15 } as const;

export interface CommunityStore {
  readonly kind: "sql" | "memory";
  /** Книга создана по ссылке центра. Повтор — без ошибки, первая связь остаётся. */
  linkOrg(familyId: string, orgRef: string): Promise<void>;
  /** Код центра книги или null. */
  orgOf(familyId: string): Promise<string | null>;
  /** Сколько книг создано по ссылке центра: всего и с момента since. */
  orgBooks(orgRef: string, since: Date): Promise<OrgBooks>;
  /**
   * Т16: воронка теста центра на момент now. null — хранилище без данных семей (память процесса: локально, e2e) — бот пишет
   * «нет данных», а не нули.
   */
  orgFunnel(orgRef: string, now: Date): Promise<OrgFunnel | null>;
  addFeedback(f: NewFeedback): Promise<FeedbackRow>;
  /** Последние сообщения, новые сверху. */
  listFeedback(limit: number): Promise<FeedbackRow[]>;
}

export class MemoryCommunityStore implements CommunityStore {
  readonly kind = "memory" as const;
  orgs = new Map<string, { org_ref: string; created_at: string }>();
  feedback: FeedbackRow[] = [];

  async linkOrg(familyId: string, orgRef: string) {
    if (!this.orgs.has(familyId)) this.orgs.set(familyId, { org_ref: orgRef, created_at: new Date().toISOString() });
  }

  async orgOf(familyId: string) {
    return this.orgs.get(familyId)?.org_ref ?? null;
  }

  async orgBooks(orgRef: string, since: Date) {
    const rows = [...this.orgs.values()].filter((r) => r.org_ref === orgRef);
    return { total: rows.length, today: rows.filter((r) => Date.parse(r.created_at) >= since.getTime()).length };
  }

  async orgFunnel() {
    return null; // истории и главы в памяти этого двойника не живут
  }

  async addFeedback(f: NewFeedback) {
    const row: FeedbackRow = {
      id: crypto.randomUUID(),
      family_short: f.familyShort,
      page: f.page,
      kind: f.kind,
      message: f.message,
      device: f.device,
      created_at: new Date().toISOString(),
    };
    this.feedback.unshift(row);
    return { ...row };
  }

  async listFeedback(limit: number) {
    return this.feedback.slice(0, limit).map((r) => ({ ...r }));
  }
}
