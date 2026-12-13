// Д2б (флаг design_v3): /pricing v3 — цены и названия из каталога (lib/payments), кнопки выбора ведут на /start,
// зачёт и скидки — только при payments_v2.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COMMUNITY_PCT, DEFAULT_PRICES, SECOND_BOOK_PCT } from "@/lib/payments/catalog";
import { formatKzt } from "@/lib/payments/plans";
import { siteOffers } from "./offers";
import { PricingV3 } from "./PricingV3";

vi.mock("server-only", () => ({}));
afterEach(() => vi.unstubAllEnvs());

async function render(flags: string): Promise<string> {
  vi.stubEnv("FLAGS_ON", flags);
  const offers = await siteOffers();
  return renderToStaticMarkup(await PricingV3({ offers }));
}

describe("/pricing v3", () => {
  it("payments_v2: цены каталога, доплата за печать = разница цен, скидки из каталога", async () => {
    vi.stubEnv("FLAGS_ON", "landing_v3,design_v3,payments_v2");
    const offers = await siteOffers();
    expect(offers.printTopUp?.priceKzt).toBe(DEFAULT_PRICES["book.print.standard"]! - DEFAULT_PRICES["book.digital.standard"]!);
    expect(offers.communityPct).toBe(COMMUNITY_PCT);
    expect(offers.secondBookPct).toBe(SECOND_BOOK_PCT);

    const html = await render("landing_v3,design_v3,payments_v2");
    for (const sku of ["book.digital.short", "book.digital.standard", "book.digital.full", "book.print.standard", "book.print.gift", "extra.tale2"]) {
      expect(html, sku).toContain(formatKzt(DEFAULT_PRICES[sku]!));
    }
    expect(html.match(/href="\/start"/g)).toHaveLength(4); // три тарифа + «Создать книгу семьи»
    expect(html).toContain("pricing-print-credit");
    expect(html).toContain("pricing-discounts");
  });

  it.each(["landing_v3,design_v3", "landing_v3,design_v3,payments_v2"])("подарок из каталога виден с пометкой «В подарок» (%s)", async (flags) => {
    const html = await render(flags);
    expect(html).toContain('data-offer="extra.little_story"');
    expect(html).toContain("История для самых маленьких");
    expect(html).toContain("В подарок");
  });

  it("без payments_v2 — цены прежнего экрана оплаты, без обещаний зачёта и скидок", async () => {
    const html = await render("landing_v3,design_v3");
    expect(html).toContain(formatKzt(24_900));
    expect(html).not.toContain(formatKzt(16_900));
    expect(html).not.toContain("pricing-print-credit");
    expect(html).not.toContain("pricing-discounts");
    expect(html).not.toContain("Можно перейти на тариф выше?");
  });
});
