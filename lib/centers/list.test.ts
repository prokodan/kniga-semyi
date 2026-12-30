// Ц5 (docs/v3/CENTERS.md §4.6, §5.7, РД-04): что центр видит о книге при каждом ответе на показ. Имена вымышлены.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { CenterListRow } from "@/lib/db/centers/books";
import type { OrgBookRow } from "@/lib/types";
import { bookItem, booksPage, countedOnly } from "./list";

const now = new Date("2026-12-24T10:00:00Z");
const row = (over: Partial<OrgBookRow> = {}): OrgBookRow =>
  ({
    id: "b1", org_id: "cexample000001", number: 12, family_id: "f1", origin: "kiosk", plan: "later", custody: "center", link_open: false, show_staff: false, show_screen: false,
    paid: "held", asked_at: null, created_at: "2026-12-20T00:00:00Z", ...over,
  }) as OrgBookRow;
const listed = (over: Partial<CenterListRow> = {}): CenterListRow => ({
  row: row(), familyId: "f1", name: "Пример Рассказчик", demo: false, archive: false, progress: { stories: 3, ready: 2, total: 8 }, hasOwner: false, handoverWaiting: false, asked: false, deletionAt: null,
  createdAt: "2026-12-20T00:00:00Z", lastAt: "2026-12-22T00:00:00Z", ...over,
});
const seen = (r: CenterListRow, hidden = false) => bookItem(r, { hidden, now });

describe("три ответа на показ", () => {
  it.each([
    ["никому", { show_staff: false, show_screen: false }, { show: "none", staffReads: false, screenOn: false }],
    ["сотрудникам", { show_staff: true, show_screen: false }, { show: "staff", staffReads: true, screenOn: false }],
    ["сотрудникам и на экран", { show_staff: true, show_screen: true }, { show: "screen", staffReads: true, screenOn: true }],
    ["только на экран — читать сотруднику нельзя", { show_staff: false, show_screen: true }, { show: "screen", staffReads: false, screenOn: true }],
  ])("%s: имя, ход, номер и дата есть всегда, чтение — по ответу", (_, show, want) => {
    expect(seen(listed({ row: row(show) }))).toMatchObject({ name: "Пример Рассказчик", number: 12, progress: { stories: 3, total: 8 }, createdAt: "2026-12-20T00:00:00Z", ...want });
  });

  it("в строке нет ничего, кроме имени, чисел, статусов и дат: ни глав, ни почты, ни ссылки", () => {
    expect(Object.keys(seen(listed())).sort()).toEqual(
      ["ask", "createdAt", "demo", "eraseOn", "familyId", "hasOwner", "lastAt", "name", "number", "paid", "plan", "progress", "row", "screenOn", "show", "staffOn", "staffReads", "status"].sort(),
    );
  });

  it("админский режим и неработающий центр: номер вместо имени и никакого чтения, даже при показе", () => {
    expect(seen(listed({ row: row({ show_staff: true, show_screen: true }) }), true)).toMatchObject({ name: null, number: 12, staffReads: false });
  });
});

describe("книги без имени", () => {
  const community = (over: Partial<OrgBookRow> = {}) => listed({ row: row({ origin: "community", custody: "family", ...over }), familyId: "c1", hasOwner: true });

  it("пришли по ссылке общины и не разрешили показ — только число; разрешили — обычная строка", () => {
    const page = booksPage([listed(), community(), community({ show_screen: true })], [], { hidden: false, now });
    expect(page.community).toBe(1);
    expect(page.items.map((b) => b.familyId)).toEqual(["f1", "c1"]);
    expect([countedOnly(community()), countedOnly(community({ show_staff: true })), countedOnly(listed())]).toEqual([true, false, false]);
  });

  it("отвязанная — номер и оплата; «ждут семью» — начатые книги, которые решено отдать", () => {
    const gone = [{ id: "g", number: 7, origin: "kiosk" as const, paid: "spent" as const, detachedAt: "2026-12-23T00:00:00Z" }];
    const page = booksPage([listed(), listed({ row: row({ plan: "center" }) }), listed({ progress: { stories: 0, ready: 0, total: 8 } }), listed({ hasOwner: true, row: row({ custody: "family" }) })], gone, { hidden: false, now });
    expect(page.gone).toEqual(gone);
    expect(page.toFamily).toBe(1);
  });
});

it("#1953: книга удаляется — виден день, когда исчезнет; «ждёт семью» её не считает", () => {
  const doomed = listed({ deletionAt: "2026-12-24T09:00:00Z" });
  expect(seen(doomed).eraseOn).toBe("2026-12-31T09:00:00.000Z");
  expect(seen(listed()).eraseOn).toBeNull();
  expect(booksPage([doomed, listed()], [], { hidden: false, now }).toFamily).toBe(1);
});

describe("«Попросить доступ»", () => {
  const atFamily = (over: Partial<OrgBookRow> = {}) => listed({ hasOwner: true, row: row({ custody: "family", ...over }) });
  it("только без показа и когда есть кого просить; раз в 30 дней", () => {
    expect(seen(listed()).ask).toBeNull(); // книга ещё у центра: спросить можно только самого рассказчика
    expect(seen(atFamily()).ask).toEqual({ open: true });
    expect(seen(atFamily({ show_screen: true })).ask).toBeNull();
    expect(seen(atFamily({ asked_at: "2026-12-01T10:00:00Z" })).ask).toEqual({ open: false, askedAt: "2026-12-01T10:00:00Z", retryAt: "2026-12-31T10:00:00.000Z" });
    expect(seen(atFamily({ asked_at: "2026-11-24T09:59:00Z" })).ask).toEqual({ open: true });
  });

  it("старая книга АКНЦ без строки: показ — по прежней галочке, номера нет", () => {
    expect(seen(listed({ row: null, archive: true }))).toMatchObject({ number: null, show: "screen", staffReads: true, paid: "legacy", ask: null });
    expect(seen(listed({ row: null }))).toMatchObject({ number: null, show: "none", staffReads: false, ask: { open: true } });
  });
});

it("СТОРОЖ: список и карточка книги не читают ни глав, ни фото, ни голоса, ни древа", () => {
  const files = ["lib/centers/list.ts", ...["app/center/books", "app/center/books/[id]", "components/center/books", "lib/db/centers/books"].flatMap((d) => readdirSync(path.join(process.cwd(), d)).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test.")).map((f) => `${d}/${f}`))];
  expect(files.length).toBeGreaterThan(8);
  for (const f of files) {
    const src = readFileSync(path.join(process.cwd(), f), "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src, f).not.toMatch(/loadModuleViews|loadBookView|loadTree|photoUrls|signedUrl|chapter_ru|transcript|audio_path/);
  }
});
