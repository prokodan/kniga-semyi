// П4 (docs/v3/PRINT.md §11): печать на витрине — «от N ₸»; в текстах и компонентах цен печати нет; «Полная» обещает больше фото не зря.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PLANS } from "@/lib/payments/plans";
import { photoSlots } from "@/lib/photos/slots";
import { withLivePrint } from "./offers";
import { lowestFrom } from "./PrintEntry";
import { digitalOnly, kindOfPlan, laterStep, PLAN_OF_KIND, printBookPath } from "./types";

const offer = (id: string, priceKzt: number) => ({ id, title: id, note: "", priceKzt });

describe("витрина", () => {
  const base = { print: [offer("print-1", 1), offer("print-2", 2)], soon: [offer("extra.copy", 3), offer("extra.archive", 4)], printTopUp: { fromTitle: "x", priceKzt: 5 }, digital: [offer("digital-1", 6)] };

  it("цены печати — из расчёта, «ещё экземпляр» не «скоро», доплаты числом нет", () => {
    const o = withLivePrint(base, { standard: 100, full: 200 });
    expect(o.print.map((p) => p.priceKzt)).toEqual([100, 200]);
    expect(o.soon.map((s) => s.id)).toEqual(["extra.archive"]);
    expect(o.printTopUp).toBeNull();
    expect(o.digital).toBe(base.digital);
  });

  it("вид закрыт — с витрины уходит; закрыто всё — цены «от» нет", () => {
    expect(withLivePrint(base, { standard: 100, full: null }).print.map((p) => p.id)).toEqual(["print-1"]);
    expect(lowestFrom({ standard: 300, full: 200 })).toBe(200);
    expect(lowestFrom({ standard: 300, full: 200 }, ["standard"])).toBe(300);
    expect(lowestFrom({ standard: null, full: null })).toBeNull();
  });
});

it("вид ↔ тариф и адрес экрана: чужой вид в адрес не попадает", () => {
  for (const [kind, plan] of Object.entries(PLAN_OF_KIND)) {
    expect(kindOfPlan(plan)).toBe(kind);
    expect(PLANS.find((p) => p.id === plan)?.product).toBe("print");
  }
  expect(kindOfPlan("digital-1")).toBeNull();
  expect(printBookPath("t k", { kind: "full", failed: true, promo: "ABC" })).toBe("/print-book/t%20k?kind=full&pay=failed&promo=ABC");
  expect(printBookPath("t", { kind: "gold" })).toBe("/print-book/t");
  expect(digitalOnly(PLANS).every((p) => p.product === "digital")).toBe(true);
});

it("команда отметила печать и по-старому, и у партнёра — семье говорим то, что дальше", () => {
  expect(laterStep("printing", "paid")).toBe("printing");
  expect(laterStep("paid", "delivered")).toBe("delivered");
  expect(laterStep("sent", "sent")).toBe("sent");
});

it("«Полная» обещает больше фото — мест под фото в ней и правда больше", () => {
  expect(photoSlots("full").length).toBeGreaterThan(photoSlots("standard").length);
  expect(photoSlots("standard").length).toBeGreaterThan(photoSlots("short").length);
});

/** Цена печати числом: прежние прайсовые и стартовые «Фиксированной» — в любом написании. */
const PRICES = /(?<!\d)(39|59|33|42|17|24)[\s_. \u00a0\u202f]?900(?!\d)/;
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
  });

// Админка — экран команды: там эти цены и задают (П3)
it("в текстах и компонентах цен печати нет — источник один", () => {
  const found = ["app", "components", "content", "lib/i18n"].flatMap(files).filter((f) => !f.startsWith(join("app", "admin")) && PRICES.test(readFileSync(f, "utf8").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "")));
  expect(found).toEqual([]);
});
