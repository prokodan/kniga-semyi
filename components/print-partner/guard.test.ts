// П2 (docs/v3/PRINT.md §1, §5): сторож — кабинет типографии не читает наших денег, настроек цены, семьи и токенов. Здесь смотрим код, ответы —
// в app/print/orders/orders.test.ts и e2e/print-partner.family.spec.ts.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOTS = ["app/print", "app/api/print", "components/print-partner", "lib/print/partner"];
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
const CODE = ROOTS.flatMap(files).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts"));

describe("кабинет типографии", () => {
  it("не читает наших денег, настроек цены и ссылок семьи", () => {
    expect(CODE.length).toBeGreaterThan(15);
    for (const f of CODE) {
      const src = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
      expect(src, f).not.toMatch(/\bprintRules\b|\bprintPricing\b|\.money\(|PriceRule|PrintOrderMoney|[pP]rofitKzt|paidKzt|costKzt|familyLink|family_links|listen_token/);
    }
  });

  it("каждая страница, кроме входа и приглашения, начинается с partnerPage", () => {
    for (const f of CODE.filter((f) => f.endsWith("page.tsx") && f !== join("app", "print", "page.tsx") && !f.includes("join"))) expect(readFileSync(f, "utf8"), f).toMatch(/await partnerPage\("print_/);
  });
});
