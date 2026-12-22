// Р3в (флаг family_tree): лист человека в слое «семья» — из какой он книги, где книги расходятся, куда идти править и
// «Разъединить»; править здесь же нельзя. Без пропса family лист прежний.
import { createElement as h, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { FamilyCard } from "@/lib/tree/layers";
import type { TreeNode } from "@/lib/tree/layout";
import { PersonSheet, type TreeFamily } from "./TreeView";

const node: TreeNode = {
  id: "p1", name: "Мария", nameKo: null, realName: "Мария", years: "1931", birthYear: 1931, deathYear: null, gender: "f", label: null,
  storytellerId: null, isViewer: false, loose: false, kinOnly: false, checked: false, gen: 1, rel: 1, x: 0, y: 0, chapters: 0, storyIds: [],
  photo: null, ownPhoto: false, place: null,
};
const at = (familyId: string, personId: string, storytellerId: string | null = null) => ({ familyId, personId, storytellerId, storyIds: [] });
const person = (patch: Partial<FamilyCard>): FamilyCard => ({ id: "p1", books: [at("f1", "p1")], from: null, otherNames: [], birthYears: [], deathYears: [], about: [], distance: 0, ...patch });
const family = (card: FamilyCard): TreeFamily => ({
  familyId: "f1",
  cards: { p1: card },
  captions: { f1: "Первая", f2: "Вторая", f3: "Третья" },
  books: { f1: { href: "/f/one", tree: "/f/one/tree" }, f2: { href: "/f/two", tree: "/f/two/tree" }, f3: { href: "/account/books/f3", tree: null } },
  branches: [],
  open: [],
  separate: async () => "ok",
});

function sheet(fam: TreeFamily | null, recordFrom: string | null = "link"): string {
  const props: ComponentProps<typeof PersonSheet> = {
    n: node, mode: "view", setMode: () => undefined, busy: false, links: { tree: "/f/one/tree?layer=family", names: null, book: null, chapterQuery: null, recordFrom }, canEdit: false, familyName: "Первая",
    startQuery: [], showKo: false, everyone: [node], placed: [node], ownBook: false, chapterTitles: {}, onSubmit: async () => true, onPhoto: async () => true, family: fam, onSeparate: async () => true, onSpell: async () => true,
  };
  return renderToStaticMarkup(h(PersonSheet, props)).replaceAll("&amp;", "&");
}
const count = (html: string, id: string) => html.split(`data-testid="${id}"`).length - 1;

describe("лист человека в слое «семья»", () => {
  it("расхождения видны: имена, годы и слова другой книги", () => {
    const html = sheet(family(person({ books: [at("f1", "p1"), at("f2", "p2")], otherNames: ["Мария Сергеевна"], birthYears: [1931, 1932], deathYears: [1999, 2000], about: [{ familyId: "f2", text: "Учила детей" }] })));
    expect(html).toContain("В других книгах: Мария Сергеевна");
    expect(html).toContain("Годы рождения в книгах: 1931 / 1932");
    expect(html).toContain("Годы смерти в книгах: 1999 / 2000");
    expect(html).toMatch(/Учила детей.*из книги «Вторая»/);
    expect(count(html, "family-split")).toBe(1);
  });

  it("человек из другой книги: «из книги …», правка — в древе той книги; ссылки на неё нет — кнопки нет", () => {
    const html = sheet(family(person({ books: [at("f2", "p2")], from: "f2" })));
    expect(html).toContain("из книги «Вторая»");
    expect(html).toMatch(/href="\/f\/two\/tree\?open=all&focus=p2"/);
    expect(html).not.toMatch(/>✎ Исправить</);
    expect(count(html, "family-split")).toBe(0); // он один — разъединять не с кем
    expect(count(sheet(family(person({ books: [at("f3", "p3")], from: "f3" }))), "family-fix")).toBe(0);
  });

  it("у рассказчика — «Открыть книгу», без «Записать историю»; без книги — записать можно", () => {
    const own = sheet(family(person({ books: [at("f1", "p1"), at("f2", "p2", "s2")] })));
    expect(own).toContain('href="/f/two"');
    expect(count(own, "family-open-book")).toBe(1);
    expect(count(own, "record-story")).toBe(0);
    expect(count(sheet(family(person({}))), "record-story")).toBe(1);
  });

  it("читателю (записывать нельзя) слой не даёт и правку в другой книге", () => {
    const html = sheet(family(person({ books: [at("f2", "p2")], from: "f2" })), null);
    for (const id of ["record-story", "family-fix"]) expect(count(html, id), id).toBe(0);
  });

  it("не владелец (separate: null) — «Разъединить» нет; адреса книги нет — нет и ссылки на неё", () => {
    const html = sheet({ ...family(person({ books: [at("f1", "p1"), at("f2", "p2", "s2")] })), separate: null, books: { f1: { href: "/f/one", tree: "/f/one/tree" } } });
    for (const id of ["family-split", "family-open-book", "record-story"]) expect(count(html, id), id).toBe(0);
    expect(count(html, "family-fix")).toBe(1); // в открытой книге рассказчик правит, как раньше
  });

  it("в трёх книгах — отделить можно человека каждой", () => {
    expect(count(sheet(family(person({ books: [at("f1", "p1"), at("f2", "p2"), at("f3", "p3")] }))), "family-split")).toBe(3);
  });

  it("Р4б: «Писать так во всех моих книгах» — владельцу и только когда имена расходятся", () => {
    const two = [at("f1", "p1"), at("f2", "p2")];
    const spell: TreeFamily["spell"] = async () => ({ kind: "ok", done: [], left: [] });
    const html = sheet({ ...family(person({ books: two, otherNames: ["Мария Сергеевна"] })), spell });
    expect(html).toContain("Писать так во всех моих книгах");
    expect(html).not.toContain("Да, писать так"); // сначала вопрос
    for (const fam of [
      { ...family(person({ books: two })), spell }, // имена одинаковые
      { ...family(person({ books: two, otherNames: ["Мария Сергеевна"] })), spell: null }, // не владелец или флаг выключен
      family(person({ books: two, otherNames: ["Мария Сергеевна"] })),
    ])
      expect(count(sheet(fam), "family-spell")).toBe(0);
  });

  it("древо одной книги — ничего нового", () => {
    expect(sheet(null)).not.toMatch(/data-testid="family-/);
  });
});
