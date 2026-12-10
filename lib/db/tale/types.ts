// А3-6: порт доступа к данным «Сказки» (lib/tale): источник глав семьи, extras (сама сказка), доступ и перегенерации
// (tale_access), демо-заказ «Сказки 2.0», пол человека древа. Реализации — supabase.ts (прежние запросы без изменений) и
// sql.ts (Kysely); выбор — index.ts. Логика сказки (шаги, сцены, ИИ) остаётся в lib/tale. Все методы при сбое базы бросают
// Error с текстом базы — префикс («сказка: …», «доступ к сказке: …») ставит вызывающий, как было.
import type { Extra, Family, Story, Storyteller, TaleAccess } from "@/lib/types";

export type TaleFamily = Pick<Family, "id" | "name"> & Partial<Pick<Family, "labs" | "source" | "book_langs" | "culture_packs">>;
export type TaleStoryteller = Pick<Storyteller, "name"> & Partial<Pick<Storyteller, "id" | "gender" | "entity_id">>;

export interface TaleSource {
  family: TaleFamily | null;
  storyteller: TaleStoryteller | null;
  stories: Story[];
}

export interface TaleOrderRow {
  family_id: string;
  product: string;
  extras: string[];
  amount_kzt: number;
}

export interface TaleDb {
  /** Семья, первый рассказчик и готовые главы с текстами (story_texts → колонки). */
  loadSource(familyId: string): Promise<TaleSource>;
  /** Сырое значение пола человека древа (f / m / иное) или null. Сбой — null. */
  entityGender(familyId: string, entityId: string): Promise<unknown>;
  /** Последняя сказка семьи этого типа (extras.type). */
  latestExtra(familyId: string, type: string): Promise<Extra | null>;
  /** Записать сказку: current есть — обновить её строку, нет — вставить. */
  saveExtra(familyId: string, current: Extra | null, type: string, patch: { status: string; data: object }): Promise<Extra>;
  /** Условная запись: только если updated_at строки всё ещё read.updated_at (лок шага, #651). Не прошла — null. */
  saveExtraIfSame(read: Extra, patch: { status: string; data: object }): Promise<Extra | null>;
  /** Сколько сказок type сейчас status = writing. */
  countExtras(type: string, status: string): Promise<number>;
  /** Сказки type в статусе status, старые первыми (до 100) — для таймера. */
  extrasByStatus(type: string, status: string): Promise<Extra[]>;
  /** Последние сказки type по updated_at (новые первыми). */
  recentExtras(type: string, limit: number): Promise<Extra[]>;
  getAccess(familyId: string, kind: string): Promise<TaleAccess | null>;
  /** Открыть доступ; повтор — без изменений (on conflict do nothing). */
  grantAccess(row: { family_id: string; kind: string; source: string; order_id: string | null; rewrites_left: number }): Promise<void>;
  /** Сравнение-с-обменом rewrites_left: true — строка поменялась именно у нас. */
  swapRewrites(id: string, expected: number, next: number): Promise<boolean>;
  /** Демо-заказ «Сказки 2.0» → demo_orders; id заказа. */
  insertTaleOrder(row: TaleOrderRow): Promise<string>;
  /** extras оплаченных (paid_demo) заказов книги — искать доп «tale». Сбой — бросает. */
  paidOrderExtras(familyId: string): Promise<unknown[]>;
}
