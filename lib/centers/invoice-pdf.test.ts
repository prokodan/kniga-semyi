// Ц7 (docs/v3/CENTERS.md §8.3, §14.3): счёт в PDF. Пока нет юрлица — крупно «Демо-счёт, не для оплаты» на языке кабинета.
import * as mupdf from "mupdf";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { READY_LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { renderInvoice } from "./invoice-pdf";

const org = { name: "Музей «Пример»", city: "Алматы", tz: "Asia/Almaty" };
const inv = {
  number: 7,
  status: "issued" as const,
  demo: true,
  created_at: "2026-12-24T05:00:00Z",
  total_kzt: 30 * 1_111 + 2_222,
  lines: [
    { sku: "center.book.30", title: "x", qty: 30, unitKzt: 1_111, totalKzt: 33_330 },
    { sku: "center.print", title: "x", qty: 1, unitKzt: 2_222, totalKzt: 2_222 },
  ],
};
function read(pdf: Buffer) {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const text = Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText()).join(" ");
  return { pages: doc.countPages(), text: text.replace(/\s+/g, " ") };
}
const flat = (s: string) => s.replace(/\s+/g, "");

describe("счёт центра в PDF", () => {
  it.each(READY_LOCALES)("%s: демо-счёт, состав, итог, один лист", async (locale) => {
    const t = makeT(locale);
    const { pages, text } = read(await renderInvoice(inv, org, locale, null));
    expect(pages).toBe(1);
    const got = flat(text);
    for (const s of [t("cm.pdf.demo"), t("cm.pdf.title", { n: 7 }), t("cm.pdf.legal.soon"), t("cm.item.book"), t("cm.item.print"), t("cm.pdf.total")]) expect(got, s).toContain(flat(s));
    expect(got).toContain("33330₸");
    expect(got).toContain("35552₸");
    if (locale === "ru") expect(text).toContain("Демо-счёт, не для оплаты");
  }, 60_000);

  it("реквизиты появились: новый счёт — с ними, прежний демо-счёт остаётся демо", async () => {
    const legal = "ТОО «Пример», БИН — выдуманный";
    const real = read(await renderInvoice({ ...inv, demo: false }, org, "ru", legal)).text;
    expect(real).toContain("ТОО «Пример»");
    expect(real).not.toContain("Демо-счёт");
    const old = read(await renderInvoice(inv, org, "ru", legal)).text;
    expect(old).toContain("Демо-счёт, не для оплаты");
    expect(old).not.toContain("ТОО «Пример»");
    expect(read(await renderInvoice({ ...inv, status: "cancelled" }, org, "ru", null)).text).toContain("Счёт отменён");
  }, 60_000);
});
