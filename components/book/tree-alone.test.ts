// #1936: в новой книге на древе один рассказчик — рядом с карточкой сказано, когда появятся остальные.
import { createElement as h, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push: () => undefined, replace: () => undefined }) }));

import type { TreeModel, TreeNode } from "@/lib/tree/layout";
import { TreeView } from "./TreeView";

const node = (id: string, name: string, storytellerId: string | null): TreeNode => ({
  id, name, nameKo: null, realName: name, years: null, birthYear: 1950, deathYear: null, gender: "m", label: null, storytellerId, isViewer: Boolean(storytellerId),
  loose: false, kinOnly: false, checked: false, gen: 1, rel: 1, x: 0, y: 0, chapters: 0, storyIds: [], photo: null, ownPhoto: false, place: null,
});
type P = ComponentProps<typeof TreeView>;
function tree(nodes: TreeNode[], more: { others?: TreeNode[]; family?: P["family"] } = {}): string {
  const model: TreeModel = { viewer: "n1", nodes, hidden: [], chips: [], lines: [], capsules: [], rows: [], width: 400, height: 300, couples: [], edges: [], focus: null, homes: [], others: more.others ?? [] };
  const props: P = {
    links: { tree: "/tree", names: null, book: null, chapterQuery: null, recordFrom: null }, caps: { canEdit: false } as P["caps"], familyName: "Книга", model, photos: {}, showKo: false, rowLang: "ru" as P["rowLang"],
    storytellers: [], chapterTitles: {}, book: null, opened: [], focusId: null, family: more.family ?? null,
  };
  return renderToStaticMarkup(h(TreeView, props));
}
const [me, other] = [node("n1", "Олег", "s1"), node("n2", "Вера", null)];

describe("древо новой книги (#1936)", () => {
  it("один рассказчик — подсказка и карточка вместе", () => {
    const html = tree([me]);
    expect(html).toContain('data-testid="tree-alone"');
    expect(html).toMatch(/перв[а-я]+ глав/);
    expect(html).toContain("Олег");
  });
  it("есть другие люди или «Ещё в рассказах» — подсказки нет", () => {
    expect(tree([me, other])).not.toContain("tree-alone");
    expect(tree([me], { others: [other] })).not.toContain("tree-alone");
  });
});
