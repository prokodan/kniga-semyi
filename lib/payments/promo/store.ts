// Л1f (флаг promo_v1): контракт хранилища промокодов + реализация в памяти (локально без базы, e2e без DATABASE_URL, тесты).
// Адаптер базы — lib/db/promo (Kysely, ADR 0001: запросы только в lib/db/**). Один контрактный тест на память и Kysely —
// lib/db/promo/store.test.ts. Без server-only: тесты и чистые модули импортируют типы.
//
// Главное — reserve: «использований < лимита» и «бюджет не превышен» проверяются и увеличиваются одним атомарным шагом
// (Kysely — транзакция под замком кода; память — без await между проверкой и записью). Перед бронью погасшие брони этого
// кода (старше RESERVE_MIN и без оплаты) освобождают свои использования и бюджет.
import { randomUUID } from "node:crypto";
import type { PromoCampaign, PromoCode, Redemption } from "./core";

export type NewCampaign = Pick<PromoCampaign, "kind" | "title" | "discount_kind" | "discount_value"> &
  Partial<Pick<PromoCampaign, "id" | "slug" | "skus" | "gift_sku" | "starts_at" | "ends_at" | "max_uses" | "budget_kzt" | "first_purchase_only" | "allow_free_print" | "created_by">>;

export type NewCode = Pick<PromoCode, "campaign_id" | "code_hash"> & Partial<Pick<PromoCode, "code_text" | "email_hash" | "holder_hash" | "max_uses">>;

export interface ReserveInput {
  codeId: string;
  familyId: string;
  accountId: string | null;
  discountKzt: number;
  deviceHash: string | null;
  ipHash: string | null;
  /** Время брони (ISO) и до какого момента она держится (ISO). */
  at: string;
  expiresAt: string;
}

export type ReserveResult =
  | { ok: true; redemption: Redemption }
  | { ok: false; reason: "inactive" | "used_up" | "budget" | "used_by_family" };

export interface PromoStats {
  /** Выдано кодов (личные, подарки, коды кампаний) */
  issued: number;
  /** Активировано (оплаченные активации) */
  activated: number;
  /** ₸ скидки по оплаченным активациям */
  discountKzt: number;
  /** Семьи с оплаченной активацией: с какого момента считать их докупки (заказ с кодом не в счёт) — до limit */
  families: { family_id: string; since: string; order_id: string | null }[];
}

export interface PromoStore {
  /** Такая уже есть (slug или id — повтор формы, #2051) — вернуть её, вторую не создавать. */
  createCampaign(c: NewCampaign): Promise<PromoCampaign>;
  getCampaign(id: string): Promise<PromoCampaign | null>;
  campaignBySlug(slug: string): Promise<PromoCampaign | null>;
  /** Кампании, новые первыми. */
  listCampaigns(limit: number): Promise<PromoCampaign[]>;
  setCampaignActive(id: string, active: boolean): Promise<void>;
  /** Новый код; такой хэш уже есть — null (код занят). */
  insertCode(c: NewCode): Promise<PromoCode | null>;
  /** Код и его кампания по хэшу. */
  codeByHash(hash: string): Promise<{ code: PromoCode; campaign: PromoCampaign } | null>;
  getCode(id: string): Promise<PromoCode | null>;
  /** Коды кампании, новые первыми. */
  codesOf(campaignId: string, limit: number): Promise<PromoCode[]>;
  setCodeActive(id: string, active: boolean): Promise<void>;
  /** Когда держателю (Н2: HMAC носителя) последний раз выдан код этих кампаний; null — не выдавали. */
  lastHolderCode(holderHash: string, campaignIds: readonly string[]): Promise<string | null>;
  /**
   * Бронь кода семьей (атомарно): гасит просроченные брони кода; у семьи / аккаунта уже есть оплаченная активация кампании —
   * used_by_family; живая бронь той же семьи — заменяется новой (другая корзина, другая скидка); лимит использований и бюджет
   * проверяются и увеличиваются одним шагом.
   */
  reserve(i: ReserveInput): Promise<ReserveResult>;
  /** У семьи или аккаунта уже есть оплаченная активация кампании (один код кампании на аккаунт и на семью). */
  usedBy(campaignId: string, familyId: string, accountId: string | null): Promise<boolean>;
  /** #1990: сколько бюджета кампании уже держат живые брони этой семьи или аккаунта — новая бронь их заменит. */
  heldBy(campaignId: string, familyId: string, accountId: string | null): Promise<number>;
  /** Привязать заказ к брони. */
  attachOrder(redemptionId: string, orderId: string): Promise<void>;
  /**
   * Заказ оплачен → активация consumed (повтор — та же строка). Бронь уже погасла (оплата пришла позже 30 минут) — всё равно
   * consumed: семья заплатила цену со скидкой, использование и бюджет возвращаются в счёт (лимит может быть превышен на 1).
   * null — к заказу кода нет.
   */
  consume(orderId: string, at: string): Promise<Redemption | null>;
  /** Снять бронь (заказ не создался, оплата не прошла). Оплаченную — нет. */
  release(redemptionId: string, at: string): Promise<void>;
  /** Погасить просроченные брони (до limit; codeId — только этого кода) — сколько погашено. */
  sweepExpired(at: string, limit: number, codeId?: string): Promise<number>;
  redemptionByOrder(orderId: string): Promise<Redemption | null>;
  /** Активации кампании (живые и оплаченные), новые первыми. */
  redemptionsOf(campaignId: string, limit: number): Promise<Redemption[]>;
  /** Попытка ввода кода по ключам (аккаунт, устройство, IP — хэши). */
  recordAttempt(keys: readonly string[], ok: boolean, at: string): Promise<void>;
  /** Неудачи с момента since по каждому ключу (в ключах сервиса есть и общий — для тревоги о всплеске). */
  failuresSince(keys: readonly string[], since: string): Promise<Record<string, number>>;
  stats(limit: number): Promise<PromoStats>;
  /** Устройства, с которых активированы коды для minFamilies и больше разных книг. */
  deviceFlags(minFamilies: number): Promise<{ device_hash: string; families: number; last_at: string }[]>;
}

const ms = (t: string | null | undefined) => (t ? new Date(t).getTime() : 0);

export class MemoryPromoStore implements PromoStore {
  campaigns: PromoCampaign[] = [];
  codes: PromoCode[] = [];
  redemptions: Redemption[] = [];
  attempts: { key_hash: string; ok: boolean; at: string }[] = [];

  async createCampaign(c: NewCampaign) {
    const t = new Date().toISOString();
    const row: PromoCampaign = {
      id: randomUUID(),
      slug: null,
      skus: [],
      gift_sku: null,
      starts_at: t,
      ends_at: null,
      max_uses: null,
      budget_kzt: null,
      budget_used_kzt: 0,
      first_purchase_only: false,
      allow_free_print: false,
      active: true,
      created_by: "system",
      created_at: t,
      ...structuredClone(c),
    };
    if (row.slug && this.campaigns.some((x) => x.slug === row.slug)) return structuredClone(this.campaigns.find((x) => x.slug === row.slug)!);
    const same = this.campaigns.find((x) => x.id === row.id);
    if (same) return structuredClone(same);
    this.campaigns.push(row);
    return structuredClone(row);
  }

  async getCampaign(id: string) {
    const c = this.campaigns.find((x) => x.id === id);
    return c ? structuredClone(c) : null;
  }

  async campaignBySlug(slug: string) {
    const c = this.campaigns.find((x) => x.slug === slug);
    return c ? structuredClone(c) : null;
  }

  async listCampaigns(limit: number) {
    return structuredClone([...this.campaigns].reverse().slice(0, limit));
  }

  async setCampaignActive(id: string, active: boolean) {
    const c = this.campaigns.find((x) => x.id === id);
    if (c) c.active = active;
  }

  async insertCode(c: NewCode) {
    if (this.codes.some((x) => x.code_hash === c.code_hash)) return null;
    const row: PromoCode = { id: randomUUID(), code_text: null, email_hash: null, holder_hash: null, max_uses: null, uses: 0, active: true, created_at: new Date().toISOString(), ...structuredClone(c) };
    this.codes.push(row);
    return structuredClone(row);
  }

  async codeByHash(hash: string) {
    const code = this.codes.find((x) => x.code_hash === hash);
    const campaign = code ? this.campaigns.find((x) => x.id === code.campaign_id) : undefined;
    return code && campaign ? { code: structuredClone(code), campaign: structuredClone(campaign) } : null;
  }

  async getCode(id: string) {
    const c = this.codes.find((x) => x.id === id);
    return c ? structuredClone(c) : null;
  }

  async codesOf(campaignId: string, limit: number) {
    return structuredClone(this.codes.filter((x) => x.campaign_id === campaignId).reverse().slice(0, limit));
  }

  async setCodeActive(id: string, active: boolean) {
    const c = this.codes.find((x) => x.id === id);
    if (c) c.active = active;
  }

  async lastHolderCode(holderHash: string, campaignIds: readonly string[]) {
    const mine = this.codes.filter((x) => x.holder_hash === holderHash && campaignIds.includes(x.campaign_id)).sort((a, b) => ms(b.created_at) - ms(a.created_at));
    return mine[0]?.created_at ?? null;
  }

  /** Погасить одну бронь: использование и бюджет — обратно. Синхронно (атомарно в памяти). */
  private releaseRow(r: Redemption, at: string) {
    if (r.status !== "reserved") return;
    r.status = "released";
    r.released_at = at;
    const code = this.codes.find((x) => x.id === r.code_id);
    if (code) code.uses = Math.max(0, code.uses - 1);
    const camp = this.campaigns.find((x) => x.id === r.campaign_id);
    if (camp) camp.budget_used_kzt = Math.max(0, camp.budget_used_kzt - r.discount_kzt);
  }

  async reserve(i: ReserveInput): Promise<ReserveResult> {
    // без await до конца: проверка и запись — одним шагом
    const code = this.codes.find((x) => x.id === i.codeId);
    const camp = code ? this.campaigns.find((x) => x.id === code.campaign_id) : undefined;
    if (!code || !camp || !code.active || !camp.active) return { ok: false, reason: "inactive" };
    for (const r of this.redemptions) if (r.code_id === code.id && r.status === "reserved" && ms(r.expires_at) <= ms(i.at)) this.releaseRow(r, i.at);
    const mineLive = (r: Redemption) => r.campaign_id === camp.id && r.status !== "released" && (r.family_id === i.familyId || (i.accountId !== null && r.account_id === i.accountId));
    if (this.redemptions.some((r) => mineLive(r) && r.status === "consumed")) return { ok: false, reason: "used_by_family" };
    const prev = this.redemptions.filter((r) => mineLive(r) && r.status === "reserved");
    const prevUses = prev.filter((r) => r.code_id === code.id).length;
    const prevBudget = prev.reduce((s, r) => s + r.discount_kzt, 0);
    if (code.max_uses !== null && code.uses - prevUses >= code.max_uses) return { ok: false, reason: "used_up" };
    if (camp.budget_kzt !== null && camp.budget_used_kzt - prevBudget + i.discountKzt > camp.budget_kzt) return { ok: false, reason: "budget" };
    for (const r of prev) this.releaseRow(r, i.at);
    code.uses++;
    camp.budget_used_kzt += i.discountKzt;
    const row: Redemption = {
      id: randomUUID(),
      code_id: code.id,
      campaign_id: camp.id,
      family_id: i.familyId,
      account_id: i.accountId,
      order_id: null,
      status: "reserved",
      discount_kzt: i.discountKzt,
      device_hash: i.deviceHash,
      ip_hash: i.ipHash,
      reserved_at: i.at,
      expires_at: i.expiresAt,
      consumed_at: null,
      released_at: null,
    };
    this.redemptions.push(row);
    return { ok: true, redemption: structuredClone(row) };
  }

  async heldBy(campaignId: string, familyId: string, accountId: string | null) {
    const mine = (r: Redemption) => r.campaign_id === campaignId && r.status === "reserved" && (r.family_id === familyId || (accountId !== null && r.account_id === accountId));
    return this.redemptions.filter(mine).reduce((s, r) => s + r.discount_kzt, 0);
  }

  async usedBy(campaignId: string, familyId: string, accountId: string | null) {
    return this.redemptions.some((r) => r.campaign_id === campaignId && r.status === "consumed" && (r.family_id === familyId || (accountId !== null && r.account_id === accountId)));
  }

  async attachOrder(redemptionId: string, orderId: string) {
    const r = this.redemptions.find((x) => x.id === redemptionId);
    if (r) r.order_id = orderId;
  }

  async consume(orderId: string, at: string) {
    const r = this.redemptions.filter((x) => x.order_id === orderId).sort((a, b) => ms(b.reserved_at) - ms(a.reserved_at))[0];
    if (!r) return null;
    if (r.status === "released") {
      const code = this.codes.find((x) => x.id === r.code_id);
      if (code) code.uses++;
      const camp = this.campaigns.find((x) => x.id === r.campaign_id);
      if (camp) camp.budget_used_kzt += r.discount_kzt;
    }
    if (r.status !== "consumed") Object.assign(r, { status: "consumed", consumed_at: at });
    return structuredClone(r);
  }

  async release(redemptionId: string, at: string) {
    const r = this.redemptions.find((x) => x.id === redemptionId);
    if (r) this.releaseRow(r, at);
  }

  async sweepExpired(at: string, limit: number, codeId?: string) {
    let n = 0;
    for (const r of this.redemptions) {
      if (n >= limit) break;
      if (r.status === "reserved" && ms(r.expires_at) <= ms(at) && (!codeId || r.code_id === codeId)) {
        this.releaseRow(r, at);
        n++;
      }
    }
    return n;
  }

  async redemptionByOrder(orderId: string) {
    const r = this.redemptions.filter((x) => x.order_id === orderId).sort((a, b) => ms(b.reserved_at) - ms(a.reserved_at))[0];
    return r ? structuredClone(r) : null;
  }

  async redemptionsOf(campaignId: string, limit: number) {
    return structuredClone(
      this.redemptions
        .filter((x) => x.campaign_id === campaignId && x.status !== "released")
        .sort((a, b) => ms(b.reserved_at) - ms(a.reserved_at))
        .slice(0, limit),
    );
  }

  async recordAttempt(keys: readonly string[], ok: boolean, at: string) {
    for (const key_hash of keys) this.attempts.push({ key_hash, ok, at });
  }

  async failuresSince(keys: readonly string[], since: string) {
    const fails = this.attempts.filter((a) => !a.ok && ms(a.at) >= ms(since));
    const byKey: Record<string, number> = {};
    for (const k of keys) byKey[k] = fails.filter((a) => a.key_hash === k).length;
    return byKey;
  }

  async stats(limit: number) {
    const used = this.redemptions.filter((r) => r.status === "consumed");
    return {
      issued: this.codes.length,
      activated: used.length,
      discountKzt: used.reduce((s, r) => s + r.discount_kzt, 0),
      families: used
        .sort((a, b) => ms(a.consumed_at) - ms(b.consumed_at))
        .slice(0, limit)
        .map((r) => ({ family_id: r.family_id, since: r.consumed_at ?? r.reserved_at, order_id: r.order_id })),
    };
  }

  async deviceFlags(minFamilies: number) {
    const by = new Map<string, { fams: Set<string>; last: string }>();
    for (const r of this.redemptions) {
      if (!r.device_hash || r.status === "released") continue;
      const e = by.get(r.device_hash) ?? { fams: new Set<string>(), last: r.reserved_at };
      e.fams.add(r.family_id);
      if (ms(r.reserved_at) > ms(e.last)) e.last = r.reserved_at;
      by.set(r.device_hash, e);
    }
    return [...by]
      .filter(([, e]) => e.fams.size >= minFamilies)
      .map(([device_hash, e]) => ({ device_hash, families: e.fams.size, last_at: e.last }))
      .sort((a, b) => b.families - a.families);
  }
}
