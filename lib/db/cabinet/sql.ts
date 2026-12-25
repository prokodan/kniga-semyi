// S2d (флаг accounts_v1): хранилище кабинета книги на Kysely — заказы семьи и заявка на возврат, удаление с отменой,
// экспорт (метки и данные архива), журнал доступа семьи. Без server-only (тесты на PGlite); вход — ./index.ts.
// Узкие select. Принцип приватности №1: в заказах — суммы, позиции и статусы; в журнале — роль, время, действие, причина.
import { now, type DbOrTx } from "../sql/core";

export const DELETION_GRACE_DAYS = 7;
/** А2д: почему архив не собрался (код, без текста). */
export type ExportFailReason = "too_big" | "failed";

export interface ExportState {
  requestedAt: string | null;
  readyAt: string | null;
  failedAt: string | null;
  failedReason: ExportFailReason | null;
}

export const DELETION_GRACE_MS = DELETION_GRACE_DAYS * 24 * 3600_000;

/** Причины заявки семьи на возврат (orders.refund_request_reason) — коды, без свободного текста. */
export const REFUND_REQUEST_REASONS = ["changed_mind", "not_as_expected", "duplicate", "other"] as const;
export type RefundRequestReason = (typeof REFUND_REQUEST_REASONS)[number];

export interface CabinetOrder {
  id: string;
  number: number;
  mode: string;
  status: string;
  items: { sku?: string; title?: string; unitKzt?: number; totalKzt?: number }[];
  amount_kzt: number;
  discount_kzt: number;
  created_at: string;
  paid_at: string | null;
  refunded_at: string | null;
  /** Т12 (#1126): сколько возвращено частично (0 — ничего) */
  refunded_kzt: number;
  refund_requested_at: string | null;
  refund_request_reason: string | null;
  /** S3d (#1015): печать передана в типографию / отправлена */
  print_stage: string | null;
}

export interface RefundRequestRow {
  order_id: string;
  number: number;
  /** S3d (#1014): null — книгу уже удалили; заявка остаётся обезличенной: № заказа, сумма, причина и время */
  family_id: string | null;
  amount_kzt: number;
  mode: string;
  reason: string | null;
  requested_at: string;
}

export interface DeletionState {
  scheduledAt: string | null;
  by: "owner" | "operator" | null;
  isDemo: boolean;
}

export interface FamilyLogRow {
  at: string;
  actor_kind: string;
  action: string;
  resource: string | null;
  reason_code: string | null;
}

/** Данные архива одной семьи — только её строки (фильтр family_id в каждом запросе). */
export interface ExportData {
  family: { id: string; created_at: string; book_langs: string[] };
  storytellers: { id: string; name: string; name_ko: string | null; birth_year: number | null; death_year: number | null; birth_place: string | null }[];
  books: { id: string; title: string | null; pdf_url: string | null; status: string; built_at: string | null }[];
  chapters: { storyteller_id: string; block: string; lang: string; title: string | null; text: string | null; epigraph: string | null; status: string }[];
  stories: { id: string; storyteller_id: string; block: string | null; audio_url: string | null; created_at: string; sort_order: number | null }[];
  entities: {
    id: string;
    kind: string;
    name_ru: string;
    name_ko: string | null;
    name_kk: string | null;
    birth_year: number | null;
    death_year: number | null;
    gender: string | null;
    birth_place: string | null;
  }[];
  relations: { from_entity_id: string; to_entity_id: string; kind: string }[];
}

/** Журнал, который видит семья (SPEC §1.4): сотрудники сервиса — оператор и суперадмин (break-glass). */
export const FAMILY_VISIBLE_ACTORS = ["operator", "superadmin"] as const;
/**
 * Т10 (#1099, решение Данила 11.12): и участники книги — приглашения и снятие доступа видны владельцу. Только эти действия:
 * «claim» (привязка владельца) и прочее служебное в журнал семьи не попадает. Кто именно (actor_id) и почты — не показываем.
 */
export const FAMILY_VISIBLE_MEMBER_ACTIONS = [
  "invite",
  "invite_accept",
  "invite_revoke",
  "member_remove",
  "member_leave",
  "member_role",
  // А2 (#1667, флаг account_nav): передача владения книгой — начата, состоялась, отменена
  "owner_transfer_ask",
  "owner_transfer",
  "owner_transfer_cancel",
] as const;

const isUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

export class SqlCabinetStore {
  constructor(private db: DbOrTx) {}

  // ── оплата ──

  async ordersOf(familyId: string): Promise<CabinetOrder[]> {
    if (!isUuid(familyId)) return [];
    const rows = await this.db
      .selectFrom("orders")
      .select([
        "id",
        "number",
        "mode",
        "status",
        "items",
        "amount_kzt",
        "discount_kzt",
        "created_at",
        "paid_at",
        "refunded_at",
        "refunded_kzt",
        "refund_requested_at",
        "refund_request_reason",
        "print_stage",
      ])
      .where("family_id", "=", familyId)
      .where("status", "in", ["paid", "partially_refunded", "refunded", "pending"])
      .orderBy("created_at", "desc")
      .limit(100)
      .execute();
    return rows.map((r) => ({ ...r, items: Array.isArray(r.items) ? (r.items as CabinetOrder["items"]) : [] }));
  }

  /**
   * Заявка на возврат: только оплаченный заказ этой семьи, без прежней заявки и (S3d, #1015) не печать, уже переданная в
   * типографию. № заказа или null (нельзя / уже есть).
   */
  async requestRefund(familyId: string, orderId: string, reason: RefundRequestReason): Promise<number | null> {
    if (!isUuid(familyId) || !isUuid(orderId)) return null;
    const r = await this.db
      .updateTable("orders")
      .set({ refund_requested_at: now(), refund_request_reason: reason, updated_at: now() })
      .where("id", "=", orderId)
      .where("family_id", "=", familyId)
      .where("status", "in", ["paid", "partially_refunded"])
      .where("refund_requested_at", "is", null)
      .where("print_stage", "is", null)
      .returning("number")
      .executeTakeFirst();
    return r?.number ?? null;
  }

  /** S3d (#1005): у семьи есть оплаченная печать, переданная в типографию (и ещё не отправленная). */
  async inPrint(familyId: string): Promise<boolean> {
    if (!isUuid(familyId)) return false;
    const r = await this.db
      .selectFrom("orders")
      .select("id")
      .where("family_id", "=", familyId)
      .where("status", "in", ["paid", "partially_refunded"])
      .where("print_stage", "=", "sent_to_print")
      .limit(1)
      .executeTakeFirst();
    if (r) return true;
    // #1994: печать со счёта центра лежит в своей таблице; оплачена она сразу, поэтому держит книгу с заявки до отправки
    const center = await this.db
      .selectFrom("org_prints")
      .innerJoin("org_books", "org_books.id", "org_prints.org_book_id")
      .select("org_prints.id")
      .where("org_books.family_id", "=", familyId)
      .where("org_prints.status", "in", ["new", "printing"])
      .limit(1)
      .executeTakeFirst();
    return Boolean(center);
  }

  /**
   * Заявки на возврат для админки: оплаченные заказы с заявкой (после возврата статус refunded — из списка уходят).
   * S3d (#1014): заявка переживает удаление книги — тогда family_id в ответе null (обезличенно: № заказа, сумма, причина).
   */
  async refundRequests(limit = 50): Promise<RefundRequestRow[]> {
    const rows = await this.db
      .selectFrom("orders")
      .leftJoin("families", "families.id", "orders.family_id")
      .select([
        "orders.id",
        "orders.number",
        "families.id as family_id",
        "orders.amount_kzt",
        "orders.mode",
        "orders.refund_request_reason",
        "orders.refund_requested_at",
      ])
      .where("orders.refund_requested_at", "is not", null)
      .where("orders.status", "in", ["paid", "partially_refunded"])
      .orderBy("orders.refund_requested_at", "asc")
      .limit(limit)
      .execute();
    return rows.map((r) => ({
      order_id: r.id,
      number: r.number,
      family_id: r.family_id ?? null,
      amount_kzt: r.amount_kzt,
      mode: r.mode,
      reason: r.refund_request_reason,
      requested_at: r.refund_requested_at!,
    }));
  }

  // ── удаление ──

  async deletionState(familyId: string): Promise<DeletionState | null> {
    if (!isUuid(familyId)) return null;
    const r = await this.db
      .selectFrom("families")
      .select(["deletion_scheduled_at", "deletion_by", "is_demo"])
      .where("id", "=", familyId)
      .executeTakeFirst();
    if (!r) return null;
    return { scheduledAt: r.deletion_scheduled_at, by: (r.deletion_by as DeletionState["by"]) ?? null, isDemo: r.is_demo };
  }

  /** Запланировать удаление. Уже запланировано или демо — false (метка не сдвигается: повтор не продлевает срок). */
  async scheduleDeletion(familyId: string, by: "owner" | "operator", at: Date): Promise<boolean> {
    if (!isUuid(familyId)) return false;
    const r = await this.db
      .updateTable("families")
      .set({ deletion_scheduled_at: at.toISOString(), deletion_by: by })
      .where("id", "=", familyId)
      .where("deletion_scheduled_at", "is", null)
      .where("is_demo", "=", false)
      .executeTakeFirst();
    return Number(r.numUpdatedRows) === 1;
  }

  /** Отменить удаление. Не было запланировано — false. */
  async cancelDeletion(familyId: string): Promise<boolean> {
    if (!isUuid(familyId)) return false;
    const r = await this.db
      .updateTable("families")
      .set({ deletion_scheduled_at: null, deletion_by: null })
      .where("id", "=", familyId)
      .where("deletion_scheduled_at", "is not", null)
      .executeTakeFirst();
    return Number(r.numUpdatedRows) === 1;
  }

  /** Семьи, у которых срок отмены вышел: запрошено не позже before. */
  async dueDeletions(before: Date, limit = 20): Promise<string[]> {
    const rows = await this.db
      .selectFrom("families")
      .select("id")
      .where("deletion_scheduled_at", "<=", before.toISOString())
      .where("is_demo", "=", false)
      .orderBy("deletion_scheduled_at", "asc")
      .limit(limit)
      .execute();
    return rows.map((r) => r.id);
  }

  /** Семьи из списка, у которых запланировано удаление (для страницы по ссылке и админки). */
  async scheduledAmong(familyIds: string[]): Promise<Map<string, string>> {
    const ids = familyIds.filter(isUuid);
    if (ids.length === 0) return new Map();
    const rows = await this.db
      .selectFrom("families")
      .select(["id", "deletion_scheduled_at"])
      .where("id", "in", ids)
      .where("deletion_scheduled_at", "is not", null)
      .execute();
    return new Map(rows.map((r) => [r.id, r.deletion_scheduled_at!]));
  }

  /** Все запланированные удаления (админка). */
  async scheduledDeletions(limit = 50): Promise<{ family_id: string; at: string; by: string | null }[]> {
    const rows = await this.db
      .selectFrom("families")
      .select(["id", "deletion_scheduled_at", "deletion_by"])
      .where("deletion_scheduled_at", "is not", null)
      .orderBy("deletion_scheduled_at", "asc")
      .limit(limit)
      .execute();
    return rows.map((r) => ({ family_id: r.id, at: r.deletion_scheduled_at!, by: r.deletion_by }));
  }

  // ── экспорт ──

  async exportState(familyId: string): Promise<ExportState | null> {
    if (!isUuid(familyId)) return null;
    const r = await this.db
      .selectFrom("families")
      .select(["export_requested_at", "export_ready_at", "export_failed_at", "export_failed_reason"])
      .where("id", "=", familyId)
      .executeTakeFirst();
    return r
      ? {
          requestedAt: r.export_requested_at,
          readyAt: r.export_ready_at,
          failedAt: r.export_failed_at,
          failedReason: r.export_failed_reason === "too_big" || r.export_failed_reason === "failed" ? r.export_failed_reason : null,
        }
      : null;
  }

  async markExportRequested(familyId: string, at: Date): Promise<void> {
    await this.db
      .updateTable("families")
      .set({ export_requested_at: at.toISOString(), export_ready_at: null, export_failed_at: null, export_failed_reason: null })
      .where("id", "=", familyId)
      .execute();
  }

  /** А2д (#1006): архив не собрался — кабинет показывает «не получилось», а не «Собираем» без конца. Только код причины. */
  async markExportFailed(familyId: string, at: Date, reason: ExportFailReason): Promise<void> {
    await this.db.updateTable("families").set({ export_failed_at: at.toISOString(), export_failed_reason: reason }).where("id", "=", familyId).execute();
  }

  async markExportReady(familyId: string, at: Date): Promise<void> {
    await this.db.updateTable("families").set({ export_ready_at: at.toISOString() }).where("id", "=", familyId).execute();
  }

  /** Архивы, срок которых вышел (готовы раньше before): файл убрать, метку снять. */
  async expiredExports(before: Date, limit = 50): Promise<string[]> {
    const rows = await this.db.selectFrom("families").select("id").where("export_ready_at", "<=", before.toISOString()).limit(limit).execute();
    return rows.map((r) => r.id);
  }

  async clearExport(familyId: string): Promise<void> {
    await this.db
      .updateTable("families")
      .set({ export_requested_at: null, export_ready_at: null, export_failed_at: null, export_failed_reason: null })
      .where("id", "=", familyId)
      .execute();
  }

  async exportData(familyId: string): Promise<ExportData | null> {
    if (!isUuid(familyId)) return null;
    const family = await this.db.selectFrom("families").select(["id", "created_at", "book_langs"]).where("id", "=", familyId).executeTakeFirst();
    if (!family) return null;
    const [storytellers, books, chapters, stories, entities, relations] = await Promise.all([
      this.db
        .selectFrom("storytellers")
        .select(["id", "name", "name_ko", "birth_year", "death_year", "birth_place"])
        .where("family_id", "=", familyId)
        .orderBy("created_at", "asc")
        .execute(),
      this.db.selectFrom("books").select(["id", "title", "pdf_url", "status", "built_at"]).where("family_id", "=", familyId).orderBy("created_at", "asc").execute(),
      this.db
        .selectFrom("book_chapters")
        .select(["storyteller_id", "block", "lang", "title", "text", "epigraph", "status"])
        .where("family_id", "=", familyId)
        .orderBy("created_at", "asc")
        .execute(),
      this.db
        .selectFrom("stories")
        .select(["id", "storyteller_id", "block", "audio_url", "created_at", "sort_order"])
        .where("family_id", "=", familyId)
        .where("status", "!=", "skipped")
        .orderBy("created_at", "asc")
        .execute(),
      this.db
        .selectFrom("family_entities")
        .select(["id", "kind", "name_ru", "name_ko", "name_kk", "birth_year", "death_year", "gender", "birth_place"])
        .where("family_id", "=", familyId)
        .orderBy("updated_at", "asc")
        .execute(),
      this.db.selectFrom("family_relations").select(["from_entity_id", "to_entity_id", "kind"]).where("family_id", "=", familyId).orderBy("created_at", "asc").execute(),
    ]);
    return { family, storytellers, books, chapters, stories, entities, relations };
  }

  // ── журнал доступа ──

  /** Строка access_log (та же таблица и правила, что lib/db/access-log: только дополнение, без ПД). */
  async appendLog(row: {
    actor_kind: "family" | "operator" | "superadmin" | "system";
    actor_id: string;
    family_id: string;
    action: string;
    resource?: string | null;
    reason_code?: string | null;
    ticket?: string | null;
    ip_hash?: string | null;
  }): Promise<void> {
    await this.db
      .insertInto("access_log")
      .values({
        actor_kind: row.actor_kind,
        actor_id: row.actor_id,
        family_id: row.family_id,
        action: row.action,
        resource: row.resource ?? null,
        reason_code: row.reason_code ?? null,
        ticket: row.ticket ?? null,
        ip_hash: row.ip_hash ?? null,
      })
      .execute();
  }

  /** Записи журнала этой семьи: сотрудники сервиса и (Т10) приглашения / снятие доступа участников. Без actor_id, без IP. */
  async familyLog(familyId: string, limit = 100): Promise<FamilyLogRow[]> {
    if (!isUuid(familyId)) return [];
    return this.db
      .selectFrom("access_log")
      .select(["at", "actor_kind", "action", "resource", "reason_code"])
      .where("family_id", "=", familyId)
      .where((eb) =>
        eb.or([
          eb("actor_kind", "in", [...FAMILY_VISIBLE_ACTORS]),
          eb.and([eb("actor_kind", "=", "family"), eb("action", "in", [...FAMILY_VISIBLE_MEMBER_ACTIONS])]),
        ]),
      )
      .orderBy("at", "desc")
      .limit(limit)
      .execute();
  }

  /** Владелец книги для письма: шифртекст почты (расшифровка — lib/mail/recipient.ts). */
  async ownerEmailEnc(familyId: string): Promise<{ email_hmac: string; email_enc: string } | null> {
    if (!isUuid(familyId)) return null;
    const r = await this.db
      .selectFrom("family_members")
      .innerJoin("accounts", "accounts.id", "family_members.account_id")
      .select(["accounts.email_hmac", "accounts.email_enc"])
      .where("family_members.family_id", "=", familyId)
      .where("family_members.role", "=", "owner")
      .executeTakeFirst();
    return r ?? null;
  }
}
