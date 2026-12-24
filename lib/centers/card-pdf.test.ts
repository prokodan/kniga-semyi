// Ц6 (docs/v3/CENTERS.md §7.1): карточка для семьи. На всех языках — одна страница A6, даже с длинными именами; код читается из контура.
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { writeFileSync } from "node:fs";
import QRCode from "qrcode";

vi.mock("server-only", () => ({}));
import { LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { CARD_SIZE, cardPdf, nameSize, qrPath } from "./card-pdf";

const url = `https://example.test/take/${"ab12".repeat(16)}`;
beforeAll(() => vi.spyOn(console, "warn").mockImplementation(() => undefined));
afterAll(() => vi.restoreAllMocks());

it.each(LOCALES)("%s: одна страница A6 — одна книга, длинное имя, три книги", async (locale) => {
  const t = makeT(locale);
  for (const names of [["Анна Примерова"], ["Константинопольская-Преображенская Александра Аполлинарьевна"], ["Пример Первый", "Пример Второй", "Пример Третий"]]) {
    const pdf = Buffer.from(await cardPdf({ names, center: "Музей семейной истории имени Примерова", url, until: "22 февраля 2027 г.", locale, t }));
    const text = pdf.toString("latin1");
    expect(text.match(/\/Type \/Page\b/g)).toHaveLength(1);
    const box = text.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/)!;
    expect([Number(box[1]), Number(box[2])].map(Math.round)).toEqual(CARD_SIZE.map(Math.round));
    if (process.env.CARD_OUT) writeFileSync(`${process.env.CARD_OUT}/${locale}-${names.length}-${names[0]!.length}.pdf`, pdf);
  }
}, 60_000);

it("контур кода — те же клетки, что в QR", () => {
  const { d, size } = qrPath(url);
  const { modules } = QRCode.create(url, { errorCorrectionLevel: "M" });
  const drawn = new Set<string>();
  for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1/g)) for (let i = 0; i < Number(w); i++) drawn.add(`${Number(x) - 4 + i}:${Number(y) - 4}`);
  const want = new Set<string>();
  for (let y = 0; y < modules.size; y++) for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) want.add(`${x}:${y}`);
  expect(size).toBe(modules.size + 8);
  expect(drawn).toEqual(want);
});

it("длинная фамилия печатается мельче, обычная — в полный размер", () => {
  expect(nameSize(["Анна Примерова"], 21)).toBe(21);
  const long = nameSize(["Константинопольская-Преображенская Анна"], 21);
  expect(long).toBeLessThan(13);
  expect(long).toBeGreaterThan(8);
});
