// #1926: правку, слияние или «поставить в древо» не приняли — причина в открытом листе, рядом с кнопкой, а не над древом под листом.
// Нажатие и «введённое на месте» — e2e/net-seti.family.spec.ts.
import { createElement as h, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { TreeNode } from "@/lib/tree/layout";
import { PersonSheet } from "./TreeView";

const node = (id: string, name: string): TreeNode => ({
  id, name, nameKo: null, realName: name, years: null, birthYear: 1950, deathYear: null, gender: "m", label: null, storytellerId: null, isViewer: false,
  loose: false, kinOnly: false, checked: false, gen: 1, rel: 1, x: 0, y: 0, chapters: 0, storyIds: [], photo: null, ownPhoto: false, place: null,
});
const people = [node("n1", "Олег"), node("n2", "Вера")];
const WHY = "Год смерти раньше года рождения";

function sheet(mode: ComponentProps<typeof PersonSheet>["mode"], refusal: string | null): string {
  const props: ComponentProps<typeof PersonSheet> = {
    n: people[0]!, mode, setMode: () => undefined, busy: false, links: { tree: "/tree", names: null, book: null, chapterQuery: null, recordFrom: null }, canEdit: true, familyName: "Книга",
    startQuery: [], showKo: false, everyone: people, placed: people, ownBook: false, chapterTitles: {}, onSubmit: async () => false, onPhoto: async () => false, refusal,
  };
  return renderToStaticMarkup(h(PersonSheet, props));
}

describe("отказ в листе человека", () => {
  it.each([["edit", "Сохранить"], ["merge", "Объединить"], ["place", "Поставить"]] as const)("%s: причина — над кнопкой, один раз", (mode, button) => {
    const html = sheet(mode, WHY);
    expect(html.split(WHY)).toHaveLength(2);
    expect(html).toMatch(/role="alert"[^>]*data-testid="tree-refusal"/);
    expect(html.indexOf(WHY)).toBeLessThan(html.lastIndexOf(button));
    expect(html.indexOf(WHY)).toBeGreaterThan(Math.max(html.lastIndexOf("<select"), html.lastIndexOf("<input")));
  });
  it("просмотр (фото, «это разные люди»): причина тоже в листе; отказа нет — блока нет", () => {
    expect(sheet("view", WHY)).toContain(WHY);
    for (const mode of ["view", "edit", "merge", "place"] as const) expect(sheet(mode, null)).not.toContain("tree-refusal");
  });
});
