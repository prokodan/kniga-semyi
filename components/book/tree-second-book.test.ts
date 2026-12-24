// #1680 (чат Р1б): лист человека на древе — «Записать историю …» есть у всех, кто может записывать, а строка «Вторая книга в семье —
// со скидкой» — только у того, кому скидку дадут (право оплаты считает страница /f/<токен>/tree и передаёт в links.secondBookOffer).
import { createElement as h, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { TreeNode } from "@/lib/tree/layout";
import { PersonSheet, type TreeLinks } from "./TreeView";

const node: TreeNode = {
  id: "n1", name: "Олег", nameKo: null, realName: "Олег", years: null, birthYear: 1950, deathYear: null, gender: "m", label: null,
  storytellerId: null, isViewer: false, loose: false, kinOnly: false, checked: false, gen: 1, rel: 1, x: 0, y: 0, chapters: 0, storyIds: [],
  photo: null, ownPhoto: false, place: "Уштобе",
};
const links = (patch: Partial<TreeLinks>): TreeLinks => ({ tree: "/tree", names: null, book: null, chapterQuery: null, recordFrom: "family-link", ...patch });

function sheet(patch: Partial<TreeLinks>): string {
  const props: ComponentProps<typeof PersonSheet> = {
    n: node, mode: "view", setMode: () => undefined, busy: false, links: links(patch), canEdit: true, familyName: "Книга", startQuery: [["pack", "koryo"], ["langs", "ru,ko"]], showKo: false,
    everyone: [node], placed: [node], ownBook: false, chapterTitles: {}, onSubmit: async () => true, onPhoto: async () => true,
  };
  return renderToStaticMarkup(h(PersonSheet, props));
}
const REST = new URLSearchParams([["book", "Книга"], ["storyteller", "Олег"], ["birthYear", "1950"], ["birthPlace", "Уштобе"], ["gender", "m"], ["pack", "koryo"], ["langs", "ru,ko"]]).toString();
const href = (html: string) => /href="([^"]+)"[^>]*data-testid="record-story"|data-testid="record-story"[^>]*href="([^"]+)"/.exec(html)?.slice(1).find(Boolean)?.replaceAll("&amp;", "&");
const PROMISE = "Вторая книга в семье";

describe("#1680 древо: скидку на вторую книгу обещаем только по праву оплаты", () => {
  it("владелец (право оплаты есть) — кнопка и строка про скидку", () => {
    const html = sheet({ secondBookOffer: true });
    expect(html).toContain('data-testid="record-story"');
    expect(html).toContain(PROMISE);
    expect(href(html)).toBe(`/start?from=family-link&${REST}`); // адрес владельца — как до #1680
  });

  it("рассказчик по ссылке и соавтор (права нет) — та же кнопка, строки нет", () => {
    for (const html of [sheet({ secondBookOffer: false }), sheet({})]) {
      expect(html).toContain('data-testid="record-story"');
      expect(href(html)).toBe(`/start?${REST}`); // без from: /start тоже не обещает скидку; остальное — то же, что у владельца
      expect(html).not.toContain(PROMISE);
    }
  });

  it("И2 (books_nav): право оплаты есть, а скидки не будет — плательщик в адресе остаётся, обещания нет; скидка без права — наоборот", () => {
    const full = sheet({ secondBookOffer: false, recordPayer: true });
    expect(href(full)).toBe(`/start?from=family-link&${REST}`);
    expect(full).not.toContain(PROMISE);
    const own = sheet({ secondBookOffer: true, recordPayer: false }); // открыл чужую книгу, а вторая оплаченная будет у него самого
    expect(href(own)).toBe(`/start?${REST}`);
    expect(own).toContain(PROMISE);
  });

  it("читатель (записывать нельзя) — ни кнопки, ни строки", () => {
    const html = sheet({ recordFrom: null, secondBookOffer: true });
    expect(html).not.toContain('data-testid="record-story"');
    expect(html).not.toContain(PROMISE);
  });
});

describe("Р3а (family_tree): id человека в адресе /start", () => {
  it("с флагом — person отдельно от from: есть и у того, кому скидки не дадут; без флага адрес прежний", () => {
    expect(href(sheet({ recordPerson: true }))).toBe(`/start?${REST}&person=n1`);
    expect(href(sheet({ recordPerson: true, secondBookOffer: true }))).toBe(`/start?from=family-link&${REST}&person=n1`);
    expect(href(sheet({ recordPerson: false }))).toBe(`/start?${REST}`);
  });
});
