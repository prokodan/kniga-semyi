// В3c (контрольный аудит версий книги, docs/audit/2026-12-19-editions.md): одно место правды о версии семьи.
// Версию семьи читают два модуля: content/editions.ts editionOf (интервью, сборщик, «Голоса семьи», «Внуки спрашивают») и
// lib/payments/service.ts editionOfRights (оплата, хаб, стена). Разойдутся — книга соберётся одной версией, а оплата покажет
// другую. Здесь — перебор прав: версии, апгрейды, возвраты, истёкшие, книги без версии и печать.
import { describe, expect, it } from "vitest";
import { EDITION_PROFILES, EDITION_SKU as CONTENT_SKU, EDITIONS as CONTENT_EDITIONS, editionOf, editionOfSku as contentSku, editionRefunded, upgradeSku } from "@/content/editions";
import { DEFAULT_PRICES, EDITION_SKU as PAY_SKU, EDITIONS as PAY_EDITIONS, defaultPriceBook, editionOfSku as paySku, grantSkuOf, sellable } from "@/lib/payments/catalog";
import { editionOfRights } from "@/lib/payments/service";
import type { EntitlementRow } from "@/lib/payments/store";

const AT = new Date("2026-12-19T10:00:00Z");
const SKUS = [
  ...CONTENT_EDITIONS.map((e) => CONTENT_SKU[e]),
  ...CONTENT_EDITIONS.flatMap((a) => CONTENT_EDITIONS.map((b) => upgradeSku(a, b))),
  "book.digital.short",
  "book.digital.standard",
  "book.digital.full",
  "book.print.standard",
  "extra.tale",
] as const;
type State = "active" | "revoked" | "expired" | "future";
const STATES: readonly State[] = ["active", "revoked", "expired", "future"];

const row = (sku: string, state: State, i: number): EntitlementRow => ({
  id: `e-${i}`,
  family_id: "f",
  sku,
  source: "order",
  order_id: `o-${i}`,
  granted_at: "2026-12-18T10:00:00Z",
  ends_at: state === "expired" ? "2026-12-19T09:00:00Z" : state === "future" ? "2027-01-19T10:00:00Z" : null,
  revoked_at: state === "revoked" ? "2026-12-19T08:00:00Z" : null,
  revoke_reason: state === "revoked" ? "request" : null,
});

describe("В3c · версия семьи — одна в интервью, сборке и оплате", () => {
  it("каталог оплаты и профиль версии — одни и те же версии и SKU; у каждой версии есть цена и товар в продаже", () => {
    expect([...PAY_EDITIONS]).toEqual([...CONTENT_EDITIONS]);
    expect(PAY_SKU).toEqual(CONTENT_SKU);
    for (const e of CONTENT_EDITIONS) {
      expect(DEFAULT_PRICES[CONTENT_SKU[e]], e).toBeGreaterThan(0);
      expect(sellable(defaultPriceBook(), CONTENT_SKU[e], AT), e).toBe(true);
    }
    // цены растут с версией — апгрейд = положительная разница (решение Данила 18.12: 12 900 / 14 900 / 16 900)
    expect(CONTENT_EDITIONS.map((e) => DEFAULT_PRICES[CONTENT_SKU[e]])).toEqual([12_900, 14_900, 16_900]);
  });

  it("SKU → версия: одинаково в обоих модулях (апгрейд вниз и «на месте» версии не даёт)", () => {
    for (const sku of SKUS) expect(contentSku(sku), sku).toBe(paySku(sku));
  });

  it("права пишутся SKU версии: заказ апгрейда выдаёт book.<до>, а не upgrade.<от>.<до>", () => {
    for (const a of CONTENT_EDITIONS) for (const b of CONTENT_EDITIONS) if (contentSku(upgradeSku(a, b))) expect(grantSkuOf({ sku: upgradeSku(a, b) })).toBe(CONTENT_SKU[b]);
  });

  it("любые два права в любом состоянии (действует, снято возвратом, истекло, до даты) — версия семьи одна и та же", () => {
    const granted = [...new Set(SKUS.map((sku) => grantSkuOf({ sku })))];
    let i = 0;
    for (const a of granted)
      for (const b of granted)
        for (const sa of STATES)
          for (const sb of STATES) {
            const rows = [row(a, sa, ++i), row(b, sb, ++i)];
            expect(editionOf({ entitlements: rows }, AT), `${a}:${sa} + ${b}:${sb}`).toBe(editionOfRights(rows, AT));
          }
    expect(editionOf({ entitlements: [] }, AT)).toBeNull();
    expect(editionOfRights([], AT)).toBeNull();
  });

  it("версии с главами родных — только Полная; голосов в Короткой и Стандарте нет (#1488)", () => {
    expect(CONTENT_EDITIONS.filter((e) => EDITION_PROFILES[e].newChapters.length > 0)).toEqual(["full"]);
    expect(CONTENT_EDITIONS.map((e) => EDITION_PROFILES[e].voices)).toEqual([0, 0, 3]);
    expect(CONTENT_EDITIONS.map((e) => EDITION_PROFILES[e].chapters.length)).toEqual([5, 8, 8]);
  });

  it("Х3 #1534: «снято возвратом» — только возврат старшего права; истёкшее, покупка и младший возврат — нет", () => {
    const short = (st: State, i: number) => row("book.short", st, i);
    const up = (st: State, i: number) => row(upgradeSku("short", "standard"), st, i);
    expect(editionRefunded({ entitlements: [short("active", 1), up("revoked", 2)] }, AT)).toBe(true);
    expect(editionRefunded({ entitlements: [short("active", 1), up("active", 2)] }, AT)).toBe(false);
    expect(editionRefunded({ entitlements: [short("active", 1), up("expired", 2)] }, AT)).toBe(false);
    expect(editionRefunded({ entitlements: [short("revoked", 1), up("active", 2)] }, AT)).toBe(false);
    expect(editionRefunded({ entitlements: [short("active", 1)] }, AT)).toBe(false);
    expect(editionRefunded({ entitlements: [] }, AT)).toBe(false);
  });
});
