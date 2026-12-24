// Ц8 (docs/v3/CENTERS.md §12.2, РД-12): расчёт отчёта и файл для Excel.
import { describe, expect, it, vi } from "vitest";
import { makeT } from "@/lib/i18n/translate";
import { BOOKS, GIFTS, mark } from "./testing/report";
import { buildReport, csvCell, csvFile, csvSep, monthOf, reportRows } from "./stats";

vi.mock("server-only", () => ({}));

const NOW = new Date("2027-03-15T06:00:00Z");
const O = { tz: "Asia/Almaty", now: NOW };

describe("месяцы и год", () => {
  it("граница месяца — по часам центра, а не по UTC", () => {
    const at = "2027-01-31T19:30:00.000Z"; // в Алматы уже 1 февраля, в Лондоне ещё январь
    expect(monthOf(at, "Asia/Almaty")).toBe("2027-02");
    expect(monthOf(at, "Europe/London")).toBe("2027-01");
    const months = (tz: string) => buildReport([mark(at)], [], { tz, now: NOW }).months.map((m) => m.recorded);
    expect(months("Asia/Almaty")).toEqual([0, 1, 0]);
    expect(months("Europe/London")).toEqual([1, 0, 0]);
  });

  it("граница года — тоже: книга новогодней ночи попадает в новый год центра", () => {
    const books = [mark("2026-12-31T20:00:00.000Z")];
    expect(buildReport(books, [], O)).toMatchObject({ year: 2027, years: [2027], total: { recorded: 1 } });
    expect(buildReport(books, [], { ...O, tz: "Europe/London" })).toMatchObject({ years: [2027, 2026], total: { recorded: 0 }, all: { recorded: 1 } });
  });

  it("каждое событие — в своём месяце; итог года и всё время сходятся с перечнем", () => {
    const r = buildReport(BOOKS, GIFTS, O);
    expect(r.months).toHaveLength(3); // будущих месяцев нет
    expect(r.total).toEqual({ recorded: 3, ready: 2, handed: 1, gifts: 2, giftsStarted: 1 });
    expect(r.all).toEqual({ recorded: 4, ready: 2, handed: 1, gifts: 2, giftsStarted: 1 });
    expect([r.gone, r.community]).toEqual([1, 1]);
    const last = buildReport(BOOKS, GIFTS, { ...O, year: "2026" });
    expect(last.months).toHaveLength(12);
    expect(last.total.recorded).toBe(1);
    for (const bad of ["1999", "x", undefined, ["2026"]]) expect(buildReport(BOOKS, GIFTS, { ...O, year: bad }).year).toBe(2027);
  });

  it("пустой центр: текущий год, нули", () => {
    const r = buildReport([], [], O);
    expect(r).toMatchObject({ year: 2027, years: [2027], gone: 0, left: null });
    expect(r.months.every((m) => m.recorded === 0)).toBe(true);
  });
});

describe("файл", () => {
  it.each(["=1+1", "+7", "-2", "@SUM(A1)", " =1", "\t=1", "\r=1", "\nтекст"])("%j не станет формулой", (v) => {
    expect(csvCell(v, ";").replace(/^"/, "")).toMatch(/^'/);
  });

  it("обычный текст и числа — как есть; разделитель и кавычка — в кавычках", () => {
    expect(csvCell("Март 2027", ";")).toBe("Март 2027");
    expect(csvCell(-5, ";")).toBe("-5");
    expect(csvCell('Музей "Дом"; зал', ";")).toBe('"Музей ""Дом""; зал"');
    expect(csvCell("a,b", ";")).toBe("a,b");
    expect(csvCell("a,b", ",")).toBe('"a,b"');
  });

  it("начинается с BOM, строки разделены CRLF; разделитель — по языку", () => {
    expect(csvFile([["а", 1], ["б", 2]], ";")).toBe("\uFEFFа;1\r\nб;2\r\n");
    expect(["ru", "kk", "uk", "tr", "en", "ko"].map(csvSep)).toEqual([";", ";", ";", ";", ",", ","]);
  });

  it("в файле — те же числа, что на странице; во всех строках таблицы столько же столбцов, сколько в шапке", () => {
    const r = buildReport(BOOKS, GIFTS, { ...O, left: [{ unit: "book", available: 7, held: 2 }] });
    const rows = reportRows(r, "=Центр", makeT("ru"), "ru");
    expect(rows[0]).toHaveLength(6);
    expect(rows.slice(1, 6).every((x) => x.length === 6)).toBe(true);
    expect(rows[4]!.slice(1)).toEqual([3, 2, 1, 2, 1]);
    expect(rows[5]!.slice(1)).toEqual([4, 2, 1, 2, 1]);
    expect(rows[6]![1]).toBe(7);
    expect(csvFile(rows, ";")).toContain(";'=Центр\r\n");
  });
});
