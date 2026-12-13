// #1206: плитки хаба книги по ролям — у читателя нет «Пригласить родных» и покупок; у семьи, центра и киоска — как было.
import { describe, expect, it } from "vitest";
import { capabilitiesFor, pageCapabilities } from "@/lib/book/view/capabilities";
import type { BookView } from "@/lib/book/view/types";
import { hubTiles } from "./hub-tiles";

const T = "/f/tok";
function view(over: Partial<BookView["hrefs"]> = {}): BookView {
  return {
    familyId: "f1",
    familyName: "Книга",
    langs: ["ru"],
    ko: false,
    storyteller: null,
    progress: { covered: [], stories: 1, bookCount: 0 },
    sections: [{ key: "roots", listenHref: "/listen/chapter/x/roots?s=1" }],
    decisions: { count: 2 },
    recipes: [],
    voices: 1,
    hrefs: {
      hub: T,
      section: (k: string) => `${T}/chapter/${k}`,
      decisions: `${T}/decisions`,
      names: `${T}/names`,
      tree: `${T}/tree`,
      book: "/book/tok",
      record: "/record/tok",
      extras: "/extras/tok",
      tales: `${T}/tales`,
      checkout: "/checkout/tok",
      ...over,
    },
  } as unknown as BookView;
}

const keys = (...args: Parameters<typeof hubTiles>): string[] => hubTiles(...args).map((t) => t.key);

describe("плитки хаба книги (#1206)", () => {
  it("семья (владелец, соавтор, рассказчик) — все плитки, приглашение ведёт на #invite", () => {
    const tiles = hubTiles(view(), capabilitiesFor("family"));
    expect(tiles.map((t) => t.key)).toEqual(["decisions", "names", "tree", "book", "voices", "tales", "extras", "invite"]);
    expect(tiles.find((t) => t.key === "invite")?.href).toBe("#invite");
    expect(keys(view(), capabilitiesFor("family"), "ru", { reader: false })).toContain("invite");
  });

  it("читатель — без «Пригласить родных» и без покупок; книгу, голоса, решения (просмотр) и сказки видит", () => {
    const k = keys(view(), capabilitiesFor("family"), "ru", { reader: true });
    expect(k).not.toContain("invite");
    expect(k).not.toContain("extras");
    expect(k).toEqual(["decisions", "names", "tree", "book", "voices", "tales"]);
  });

  it("читатель и «Тариф и покупки» (payments_v2) — тоже без плитки", () => {
    const v = view({ purchases: "/checkout/tok/plan" });
    expect(keys(v, capabilitiesFor("family"))).toContain("extras");
    expect(keys(v, capabilitiesFor("family"), "ru", { reader: true })).not.toContain("extras");
  });

  it("ни одна плитка читателя не ведёт на якорь, которого у него нет", () => {
    for (const tile of hubTiles(view(), capabilitiesFor("family"), "ru", { reader: true })) expect(tile.href.startsWith("#")).toBe(false);
  });

  it("центр и киоск — как было (флаг reader их не касается)", () => {
    expect(keys(view(), capabilitiesFor("center"))).toEqual(["names", "tree", "book", "voices", "tales", "extras", "invite"]);
    expect(keys(view(), capabilitiesFor("kiosk"))).toEqual(["names", "tree"]);
  });

  it("страницы читателя (pageCapabilities) — без админских плиток, как раньше", () => {
    expect(keys(view(), pageCapabilities(false))).toEqual(["names", "tree", "book", "voices"]);
  });
});
