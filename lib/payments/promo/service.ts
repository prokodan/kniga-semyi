// Л1f (флаг promo_v1): порт промокодов — проверка, бронь, оплата, выдача. Без окружения и next/*: хранилище, перец и тревога
// приходят параметрами (сборка для сервера — ./server.ts, в тестах — память).
//
//   check      — перебор (5 неудач / 10 мин на аккаунт, устройство, IP) → код по хэшу → годность (срок, почта, 100 % только
//                аккаунту, первая покупка, печать 100 % без галочки). Семье — всегда «Код не подошёл»; причина — только в тестах.
//   reserve    — атомарно «использований < лимита» и бюджет; бронь 30 минут, без оплаты гаснет.
//   consume    — заказ оплачен (service.settlePaid → onPaid) → активация «оплачено».
//   issueCode  — выдать личный код кампании (Н2: награда носителю — не чаще 1 кода в месяц); код показывается один раз.
// В логах и аналитике — только id кода и кампании (8 знаков) и хэш почты; кодов, почты и семей нет.
import {
  ATTEMPT_LIMIT,
  ATTEMPT_WINDOW_MIN,
  CAMPAIGN_DEFAULT_DAYS,
  CAMPAIGN_DEFAULT_USES,
  HOLDER_COOLDOWN_DAYS,
  isCampaignCode,
  isFullOffer,
  lookupVariants,
  normalizePromo,
  NOT_VALID_RU,
  offerOf,
  personalCode,
  promoHash,
  refusalOf,
  repeatCode,
  RESERVE_MIN,
  shortHash,
  SPIKE_FAILS,
  TOO_MANY_RU,
  type PromoCampaign,
  type PromoCode,
  type PromoOffer,
  type Refusal,
} from "./core";
import type { NewCampaign, PromoStore, ReserveResult } from "./store";

export class PromoError extends Error {
  constructor(
    readonly code: "bad_input" | "code_taken" | "cooldown" | "unknown_campaign" | "print_free",
    message: string,
  ) {
    super(message);
  }
}

export interface PromoDeps {
  store: PromoStore;
  /** AUTH_PEPPER: HMAC кодов, почты, устройства и IP */
  pepper: string;
  now?: () => Date;
  /** Тревога в бот — без кодов, почты и семей. */
  alert?(text: string): Promise<void>;
  /** Журнал сервера (по умолчанию console.info) — только id. */
  log?(line: string): void;
}

/** Кто вводит код. Хэши считает сервис (сырой IP и id устройства дальше него не уходят). */
export interface Who {
  familyId: string;
  /** Аккаунт плательщика (почта подтверждена кодом или Google) и HMAC его почты; null — гость по ссылке. */
  account: { id: string; emailHash: string } | null;
  deviceId: string | null;
  ip: string | null;
  /** У семьи ещё нет ни одной оплаты */
  firstPurchase: boolean;
}

export type CheckResult =
  /** leftKzt — сколько ₸ скидки ещё даст бюджет кампании этой семье (#1990); null — без бюджета */
  | { ok: true; campaign: PromoCampaign; code: PromoCode; offer: PromoOffer; leftKzt: number | null }
  | { ok: false; message: string; reason: Refusal };

export interface CampaignInput {
  kind: PromoCampaign["kind"];
  title: string;
  discountKind: PromoCampaign["discount_kind"];
  discountValue: number;
  skus?: string[];
  giftSku?: string | null;
  /** Срок в днях от сейчас; null — без срока; не задан — 30 дней у кампании, без срока у личных и подарков */
  days?: number | null;
  /** Лимит одного кода; не задан — 50 у кампании, 1 у личного и подарка */
  maxUses?: number | null;
  budgetKzt?: number | null;
  firstPurchaseOnly?: boolean;
  allowFreePrint?: boolean;
  createdBy?: string;
  slug?: string | null;
  /** Повтор формы (#2051): тот же id — та же кампания, второй не будет */
  id?: string | null;
}

const id8 = (id: string) => id.replace(/-/g, "").slice(0, 8);

export function createPromo(deps: PromoDeps) {
  const { store, pepper } = deps;
  const now = deps.now ?? (() => new Date());
  const log = deps.log ?? ((line: string) => console.info(line));
  const ALL = shortHash(pepper, "all", "all");

  function attemptKeys(w: Pick<Who, "account" | "deviceId" | "ip">): string[] {
    const keys: string[] = [];
    if (w.account) keys.push(shortHash(pepper, "acc", w.account.id));
    if (w.deviceId) keys.push(shortHash(pepper, "dev", w.deviceId));
    if (w.ip) keys.push(shortHash(pepper, "ip", w.ip));
    return keys;
  }

  async function lookup(input: string): Promise<{ code: PromoCode; campaign: PromoCampaign } | null> {
    for (const v of lookupVariants(input)) {
      const hit = await store.codeByHash(promoHash(pepper, v));
      if (hit) return hit;
    }
    return null;
  }

  /** Неудача: записать попытку; всплеск у всех — одна тревога на порог. */
  async function failed(keys: string[], at: Date, reason: Refusal): Promise<CheckResult> {
    await store.recordAttempt([...keys, ALL], false, at.toISOString());
    const since = new Date(at.getTime() - ATTEMPT_WINDOW_MIN * 60_000).toISOString();
    const total = (await store.failuresSince([ALL], since))[ALL] ?? 0;
    if (total === SPIKE_FAILS) {
      await deps.alert?.(`🎟 Промокоды: ${total} неудачных попыток ввода за ${ATTEMPT_WINDOW_MIN} мин — возможен перебор. Коды в тревоге не пишем.`).catch(() => undefined);
    }
    return { ok: false, message: NOT_VALID_RU, reason };
  }

  /** Проверить код для семьи. Лимит здесь — только «уже кончился», остаток бюджета — для показа (leftKzt); держит их бронь (reserve). */
  async function check(input: string, w: Who): Promise<CheckResult> {
    const at = now();
    const keys = attemptKeys(w);
    const since = new Date(at.getTime() - ATTEMPT_WINDOW_MIN * 60_000).toISOString();
    const fails = await store.failuresSince(keys, since);
    if (keys.some((k) => (fails[k] ?? 0) >= ATTEMPT_LIMIT)) return { ok: false, message: TOO_MANY_RU, reason: "rate_limited" };
    if (!normalizePromo(input) || normalizePromo(input).length > 24) return failed(keys, at, "unknown");
    let hit = await lookup(input);
    if (!hit) return failed(keys, at, "unknown");
    // лимит и бюджет могли держаться погасшими бронями — погасить их и перечитать код
    const full = (h: typeof hit) => (h!.code.max_uses !== null && h!.code.uses >= h!.code.max_uses) || h!.campaign.budget_kzt !== null;
    if (full(hit) && (await store.sweepExpired(at.toISOString(), 50, hit.campaign.budget_kzt !== null ? undefined : hit.code.id)) > 0) hit = (await lookup(input)) ?? hit;
    const why = refusalOf({ campaign: hit.campaign, code: hit.code, at, account: w.account, firstPurchase: w.firstPurchase });
    if (why) return failed(keys, at, why);
    if (await store.usedBy(hit.campaign.id, w.familyId, w.account?.id ?? null)) return failed(keys, at, "used_by_family");
    await store.recordAttempt([...keys, ALL], true, at.toISOString());
    const c = hit.campaign;
    const leftKzt = c.budget_kzt === null ? null : c.budget_kzt - c.budget_used_kzt + (await store.heldBy(c.id, w.familyId, w.account?.id ?? null));
    return { ok: true, campaign: c, code: hit.code, offer: offerOf(c, hit.code), leftKzt };
  }

  /** Бронь кода на заказ: скидка заказа уже посчитана (pricing.ts). */
  async function reserve(c: { codeId: string; campaignId: string }, w: Who, discountKzt: number): Promise<ReserveResult> {
    const at = now();
    const r = await store.reserve({
      codeId: c.codeId,
      familyId: w.familyId,
      accountId: w.account?.id ?? null,
      discountKzt,
      deviceHash: w.deviceId ? shortHash(pepper, "dev", w.deviceId) : null,
      ipHash: w.ip ? shortHash(pepper, "ip", w.ip) : null,
      at: at.toISOString(),
      expiresAt: new Date(at.getTime() + RESERVE_MIN * 60_000).toISOString(),
    });
    log(r.ok ? `[promo] бронь: код ${id8(c.codeId)}, кампания ${id8(c.campaignId)}, скидка ${discountKzt} ₸` : `[promo] бронь не прошла: код ${id8(c.codeId)} — ${r.reason}`);
    return r;
  }

  async function attach(redemptionId: string, orderId: string): Promise<void> {
    await store.attachOrder(redemptionId, orderId);
  }

  async function release(redemptionId: string): Promise<void> {
    await store.release(redemptionId, now().toISOString());
  }

  /** Заказ оплачен (в том числе 0 ₸) → активация «оплачено». Код к заказу не привязан — null. */
  async function consume(orderId: string) {
    const r = await store.consume(orderId, now().toISOString());
    if (r) log(`[promo] активирован: код ${id8(r.code_id)}, кампания ${id8(r.campaign_id)}, скидка ${r.discount_kzt} ₸`);
    return r;
  }

  /** Новая кампания с умолчаниями решений 16.12. */
  async function createCampaign(i: CampaignInput): Promise<PromoCampaign> {
    const title = i.title.trim().slice(0, 80);
    if (!title) throw new PromoError("bad_input", "Назовите кампанию");
    const kind = i.kind;
    const dk = kind === "gift" ? "free" : i.discountKind;
    const value = dk === "free" ? 0 : Math.floor(i.discountValue);
    if (dk === "pct" && !(value >= 1 && value <= 100)) throw new PromoError("bad_input", "Процент — от 1 до 100");
    if (dk === "kzt" && !(value > 0)) throw new PromoError("bad_input", "Сумма скидки — больше нуля");
    if (kind === "gift" && !i.giftSku) throw new PromoError("bad_input", "Для подарка выберите товар");
    if (kind === "gift" && i.giftSku?.startsWith("book.print.") && !i.allowFreePrint) {
      throw new PromoError("print_free", "Подарок 100 % на печать — только с отдельной галочкой «Разрешить 100 % на печать»");
    }
    const days = i.days === undefined ? (kind === "campaign" ? CAMPAIGN_DEFAULT_DAYS : null) : i.days;
    const maxUses = i.maxUses === undefined ? (kind === "campaign" ? CAMPAIGN_DEFAULT_USES : 1) : i.maxUses;
    const at = now();
    const c: NewCampaign = {
      kind,
      title,
      discount_kind: dk,
      discount_value: value,
      skus: kind === "gift" ? [] : [...new Set(i.skus ?? [])],
      gift_sku: kind === "gift" ? (i.giftSku ?? null) : null,
      starts_at: at.toISOString(),
      ends_at: days ? new Date(at.getTime() + days * 86_400_000).toISOString() : null,
      max_uses: maxUses && maxUses > 0 ? Math.floor(maxUses) : null,
      budget_kzt: i.budgetKzt && i.budgetKzt > 0 ? Math.floor(i.budgetKzt) : null,
      first_purchase_only: Boolean(i.firstPurchaseOnly),
      allow_free_print: Boolean(i.allowFreePrint),
      created_by: (i.createdBy ?? "system").slice(0, 80),
      ...(i.slug ? { slug: i.slug } : {}),
      ...(i.id ? { id: i.id } : {}),
    };
    const row = await store.createCampaign(c);
    log(`[promo] кампания ${id8(row.id)}: ${row.kind}, ${row.discount_kind} ${row.discount_value}`);
    return row;
  }

  const taken = () => new PromoError("code_taken", "Такой код уже есть — придумайте другой");

  function campaignCode(text: string): string {
    const code = normalizePromo(text);
    if (!isCampaignCode(code)) throw new PromoError("bad_input", "Код кампании — латиница, цифры и дефис, 4–24 знака");
    return code;
  }

  /** Код годится и не занят другой кампанией — проверить ДО createCampaign, чтобы не осталось кампании без кода. */
  async function assertCodeFree(text: string, campaignId: string | null): Promise<void> {
    const hit = await store.codeByHash(promoHash(pepper, campaignCode(text)));
    if (hit && hit.campaign.id !== campaignId) throw taken();
  }

  /** Читаемый код кампании (его раздают): «ZIMA2027». Уже её код (повтор, #2051) — он и вернётся; занят другой — PromoError. */
  async function addCampaignCode(campaign: PromoCampaign, text: string): Promise<PromoCode> {
    const code = campaignCode(text);
    const hash = promoHash(pepper, code);
    const row = await store.insertCode({ campaign_id: campaign.id, code_hash: hash, code_text: code, max_uses: campaign.max_uses });
    if (row) return row;
    const mine = await store.codeByHash(hash);
    if (mine?.campaign.id !== campaign.id) throw taken();
    return mine.code;
  }

  /** Случайный код; с ключом повтора — всегда один и тот же */
  const codeFor = (repeat: string | null) => (repeat ? repeatCode(pepper, repeat) : personalCode());

  /**
   * Личный код (или подарок): 10 знаков, в базе — только хэш; вернуть его можно один раз (здесь). email — привязка к почте
   * (HMAC, как accounts.email_hmac). holder — кому выдаёт система (Н2: HMAC носителя): не чаще 1 кода за 30 дней по этим
   * кампаниям (cooldownCampaigns; по умолчанию — эта). repeat — ключ повтора (#2051): тот же ключ даёт тот же код, второго не будет.
   */
  async function issueCode(i: {
    campaign: PromoCampaign;
    emailHash?: string | null;
    holder?: string | null;
    cooldownCampaigns?: readonly string[];
    repeat?: string | null;
  }): Promise<{ code: string; row: PromoCode }> {
    if (i.campaign.kind === "campaign") throw new PromoError("bad_input", "У кампании один читаемый код — личные коды выдаются в личных кампаниях и подарках");
    const holderHash = i.holder ? shortHash(pepper, "holder", i.holder) : null;
    if (holderHash) {
      const last = await store.lastHolderCode(holderHash, i.cooldownCampaigns ?? [i.campaign.id]);
      if (last && now().getTime() - new Date(last).getTime() < HOLDER_COOLDOWN_DAYS * 86_400_000) {
        throw new PromoError("cooldown", "Код уже выдавали в этом месяце — следующий через 30 дней после прошлого");
      }
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = codeFor(i.repeat ? `${i.repeat}:${i.campaign.id}:${attempt}` : null);
      const hash = promoHash(pepper, code);
      const row = await store.insertCode({
        campaign_id: i.campaign.id,
        code_hash: hash,
        email_hash: i.emailHash ?? null,
        holder_hash: holderHash,
        max_uses: i.campaign.max_uses ?? 1,
      });
      if (row) {
        log(`[promo] выдан код ${id8(row.id)}, кампания ${id8(i.campaign.id)}${i.emailHash ? `, почта h:${i.emailHash.slice(0, 8)}` : ""}`);
        return { code, row };
      }
      if (i.repeat) {
        const mine = await store.codeByHash(hash);
        if (mine?.campaign.id === i.campaign.id) return { code, row: mine.code };
      }
    }
    throw new PromoError("code_taken", "Не получилось выдать код — попробуйте ещё раз");
  }

  /**
   * Н2: награда носителю за проверку. За принятую сессию — −50 % (тарифы, язык, сказка; печать не входит), за 3 принятые сессии —
   * 100 % на цифровую «Стандарт». Не чаще 1 кода в месяц на носителя (обе кампании вместе). Кампании системные (slug).
   */
  async function reviewerReward(i: { holder: string; sessions: number; emailHash?: string | null }) {
    const free = i.sessions >= 3;
    const half = await ensure("reviewer_half", {
      kind: "personal",
      title: "Носителю: −50 % за проверку",
      discountKind: "pct",
      discountValue: 50,
      skus: ["book.digital", "extra.lang", "extra.tale2"],
      days: null,
      maxUses: 1,
    });
    const full = await ensure("reviewer_full", {
      kind: "gift",
      title: "Носителю: цифровая «Стандарт» за 3 проверки",
      discountKind: "free",
      discountValue: 0,
      giftSku: "book.digital.standard",
      days: null,
      maxUses: 1,
    });
    return issueCode({ campaign: free ? full : half, holder: i.holder, emailHash: i.emailHash ?? null, cooldownCampaigns: [half.id, full.id] });
  }

  async function ensure(slug: string, i: CampaignInput): Promise<PromoCampaign> {
    return (await store.campaignBySlug(slug)) ?? createCampaign({ ...i, slug });
  }

  return { check, reserve, attach, release, consume, createCampaign, assertCodeFree, addCampaignCode, codeFor, issueCode, reviewerReward, ensure, isFullOffer };
}

export type Promo = ReturnType<typeof createPromo>;
