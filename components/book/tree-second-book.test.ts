// #1680 (чат Р1б): лист человека на древе — «Записать историю …» есть у всех, кто может записывать, а строка «Вторая книга в семье —
// со скидкой» — только у того, кому скидку дадут (право оплаты считает страница /f/<токен>/tree и передаёт в links.secondBookOffer).
import { createElement as h, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { TreeNode } from "@/lib/tree/layout";
import { PersonSheet, type TreeLinks } from "./TreeView";

const node: TreeNode = {
  id: "n1", name: "Олег", nameKo: null, realName: "Олег", years: null, birthYear: null, deathYear: null, gender: "m", label: null,
  storytellerId: null, isViewer: false, loose: false, kinOnly: false, checked: false, gen: 1, rel: 1, x: 0, y: 0, chapters: 0, storyIds: [],
  photo: null, ownPhoto: false, place: null,
};
const links = (patch: Partial<TreeLinks>): TreeLinks => ({ tree: "/tree", names: null, book: null, chapterQuery: null, recordFrom: "family-link", ...patch });

function sheet(patch: Partial<TreeLinks>): string {
  const props: ComponentProps<typeof PersonSheet> = {
    n: node, mode: "view", setMode: () => undefined, busy: false, links: links(patch), canEdit: true, familyName: "Книга", showKo: false,
    everyone: [node], placed: [node], ownBook: false, chapterTitles: {}, onSubmit: async () => true, onPhoto: async () => true,
  };
  return renderToStaticMarkup(h(PersonSheet, props));
}
const PROMISE = "Вторая книга в семье";

describe("#1680 древо: скидку на вторую книгу обещаем только по праву оплаты", () => {
  it("владелец (право оплаты есть) — кнопка и строка про скидку", () => {
    const html = sheet({ secondBookOffer: true });
    expect(html).toContain('data-testid="record-story"');
    expect(html).toContain(PROMISE);
  });

  it("рассказчик по ссылке и соавтор (права нет) — та же кнопка, строки нет", () => {
    for (const html of [sheet({ secondBookOffer: false }), sheet({})]) {
      expect(html).toContain('data-testid="record-story"');
      expect(html).toContain('href="/start?from=family-link');
      expect(html).not.toContain(PROMISE);
    }
  });

  it("читатель (записывать нельзя) — ни кнопки, ни строки", () => {
    const html = sheet({ recordFrom: null, secondBookOffer: true });
    expect(html).not.toContain('data-testid="record-story"');
    expect(html).not.toContain(PROMISE);
  });
});
