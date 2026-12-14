// Д4b (флаг design_v3): снимки страниц PDF книги v3 — тестовые книги RU + KO и RU + KK из фикстур (lib/book/pdf/v3.fixture.ts,
// вымышленный рассказчик и синтетическое древо, без живых семей). Сам PDF проверяет lib/book/pdf/v3.test.ts: этот спек
// запускает его с PDF_V3_OUT — страницы в PNG и PDF целиком (v3 и прежний, для сравнения) кладутся в e2e-screens/pdf-v3/
// → артефакт CI kiosk-screens (папка pdf-v3/). Один раз — в проекте iphone (в pixel тот же спек пропускается).
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const DIR = "e2e-screens/pdf-v3";

test("PDF v3: снимки страниц тестовых книг RU + KO и RU + KK", async () => {
  test.skip(test.info().project.name !== "iphone", "снимки PDF — один раз, в проекте iphone");
  test.setTimeout(300_000);
  // PDF → PNG — тестом vitest (ESM: @react-pdf и mupdf)
  execFileSync("npx", ["vitest", "run", "lib/book/pdf/v3.test.ts"], {
    encoding: "utf8",
    timeout: 280_000,
    env: { ...process.env, PDF_V3_OUT: DIR, AI_MODE: "mock" },
  });
  for (const name of ["ru-ko", "ru-kk"]) {
    const pages = readdirSync(`${DIR}/${name}`).filter((f) => f.endsWith(".png"));
    expect(pages.length, name).toBeGreaterThan(10);
  }
  expect(readdirSync(DIR).filter((f) => f.endsWith(".pdf")).sort()).toEqual(["ru-kk-old.pdf", "ru-kk.pdf", "ru-ko-old.pdf", "ru-ko.pdf"]);
});
