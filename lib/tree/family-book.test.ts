// Р4б (флаг family_names): древо семьи в PDF — opts.family у treeForBook. Напечатаны все люди модели и каждый в карточке один раз;
// без галочки — ни полей, ни строк нового. Картинки посмотреть: TREE_PDF_OUT=<папка>. Люди вымышленные.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import type { AnyBookInput } from "@/lib/book/pdf/any";
import { chapterPieces } from "@/lib/book/chapters";
import { DEMO_BOOK } from "@/lib/book/pdf/demo";
import type { BookInput, BookTree } from "@/lib/book/pdf/model";
import { renderBook } from "@/lib/book/pdf/render";
import { branchTitle, familyTreeNote } from "@/lib/book/pdf/tree-note";
import type { BookLang } from "@/lib/types";
import { treeForBook } from "./book";
import { applyPlan, planTree, type TreeSource } from "./build";
import { bigFamily } from "./fixtures/big-family";
import { BROTHERS_STORYTELLER_ID, brothersFamily } from "./fixtures/brothers";
import { GEN_STORYTELLER_ID, generationsFamily } from "./fixtures/generations";
import { MANY_STORYTELLER_ID, manyPeople } from "./fixtures/many-people";
import { layoutTree, type TreeModel } from "./layout";

const OUT = process.env.TREE_PDF_OUT;
const AS_OF = "2026-12-22T08:00:00.000Z";
const model = (src: TreeSource, viewer?: string): TreeModel => {
  let n = 0;
  const plan = planTree(src, () => `p${++n}`);
  return layoutTree(applyPlan(src, plan), plan.claims, viewer);
};
const brothers = (side: "grandfather" | "brother") => model(brothersFamily("together", "family"), BROTHERS_STORYTELLER_ID[side]);
const family = (m: TreeModel, langs: readonly string[] = ["ru", "ko"]) => treeForBook(m, langs, { family: { asOf: AS_OF } })!;

/** Имена карточек ядра и строк внуков; плашки братьев и сестёр — отдельно: у брата со своей ветвью есть и карточка */
const cards = (t: BookTree) => [
  ...t.core.rows.flatMap((r) => r.units.flat().map((p) => p.name)),
  ...t.core.narrator.unit.map((p) => p.name),
  ...(t.core.children?.list ?? []).flatMap((c) => [...c.unit.flatMap((p) => [p.name, ...(/\+ (.+)$/.exec(p.label ?? "")?.slice(1) ?? [])]), ...c.grandchildren]),
  ...t.core.looseGrandchildren,
];
const onBranches = (t: BookTree) => t.branches.flatMap((b) => b.rows.flatMap((r) => r.units.flat().map((p) => p.name)));
const everyone = (m: TreeModel) => [...m.nodes, ...m.hidden].map((n) => n.name).sort();

const FAMILIES: [string, () => TreeModel][] = [
  ["братья, книга дедушки", () => brothers("grandfather")],
  ["братья, книга брата", () => brothers("brother")],
  ["5 поколений", () => model(generationsFamily(5), GEN_STORYTELLER_ID)],
  ["7 поколений", () => model(generationsFamily(7), GEN_STORYTELLER_ID)],
  ["40 человек", () => model(bigFamily())],
  ["100 человек", () => model(manyPeople(100), MANY_STORYTELLER_ID)],
];

describe("Р4б: древо семьи в книге", () => {
  it.each(FAMILIES)("%s: напечатаны все", (_, make) => {
    const m = make();
    const t = family(m);
    const printed = new Set([...cards(t), ...t.core.narrator.siblings, ...onBranches(t)]);
    expect(everyone(m).filter((n) => !printed.has(n))).toEqual([]);
  });

  it.each(FAMILIES)("%s: на новых страницах никто не напечатан дважды и не повторяет ядро", (_, make) => {
    const m = make();
    const t = family(m);
    const old = new Set(treeForBook(m, ["ru", "ko"])!.branches.map((b) => b.key));
    const added = t.branches.filter((b) => !old.has(b.key)).flatMap((b) => b.rows.flatMap((r) => r.units.flat().map((p) => p.name)));
    const count = (list: string[], n: string) => list.filter((x) => x === n).length;
    const all = everyone(m);
    for (const n of new Set(added)) expect(count(added, n), n).toBeLessThanOrEqual(count(all, n));
    const core = new Set(cards(t));
    expect(added.filter((n) => core.has(n) && count(all, n) === 1)).toEqual([]);
  });

  it.each(FAMILIES)("%s: без галочки — как раньше: ни даты, ни страниц", (_, make) => {
    const m = make();
    const plain = treeForBook(m, ["ru", "ko"])!;
    const t = family(m);
    expect(plain).not.toHaveProperty("asOf");
    expect(plain.branches.some((b) => b.rest)).toBe(false);
    const { asOf, ...core } = t;
    expect(asOf).toBeTruthy();
    expect({ ...plain, branches: [] }).toEqual({ ...core, branches: [] }); // ядро и лесенка — те же
    // прежние ветви — те же люди (длинный ряд разбит на строки)
    const people = (b: BookTree["branches"][number]) => b.rows.flatMap((r) => r.units);
    expect(t.branches.slice(0, plain.branches.length).map(people)).toEqual(plain.branches.map(people));
    expect(JSON.stringify(plain)).not.toMatch(/"(joined|rest|asOf)"/);
  });

  it("снимок: книга дедушки с роднёй брата", () => {
    const t = family(brothers("grandfather"));
    expect({ asOf: t.asOf, branches: t.branches.map((b) => ({ title: branchTitle(b), rows: b.rows.map((r) => r.units.map((u) => u.map((p) => `${p.name}${p.label ? ` (${p.label})` : ""}`).join(" + "))) })) }).toMatchInlineSnapshot(`
      {
        "asOf": "2026-12-22T08:00:00.000Z",
        "branches": [
          {
            "rows": [
              [
                "Тян Платон (брат) + Огай Нелли (жена брата)",
              ],
              [
                "Тян Станислав (племянник) + Тян Алия (родня)",
                "Цой Маргарита (племянница)",
              ],
              [
                "Тян Данияр (внучатый племянник)",
                "Цой Родион (внучатый племянник)",
                "Тян Камила (внучатая племянница)",
              ],
            ],
            "title": "Ветвь Тян Платон",
          },
          {
            "rows": [
              [
                "Огай Матвей (родня) + Огай Софья (родня)",
              ],
              [
                "Огай Эдуард (родня)",
              ],
              [
                "Огай Инна (родня)",
              ],
            ],
            "title": "Ветвь Огай Матвей",
          },
        ],
      }
    `);
  });
});

type Doc = [name: string, extra: Partial<BookInput>, langs: string[]];
const DOCS: Doc[] = [
  ["v3", { design: "v3" }, ["ru", "ko"]],
  ["legacy", {}, ["ru", "kk"]],
  ["any", { design: "v3" }, ["tr", "en"]],
];
const squeeze = (s: string) => s.replace(/[\s­-]+/g, "");
function pagesOf(pdf: Uint8Array, name: string, keep: RegExp): string[] {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) {
    const page = doc.loadPage(i);
    const text = squeeze(page.toStructuredText("preserve-whitespace").asText());
    out.push(text);
    if (OUT && keep.test(text)) {
      mkdirSync(OUT, { recursive: true });
      writeFileSync(path.join(OUT, `family-${name}-p${i + 1}.png`), page.toPixmap(mupdf.Matrix.scale(1.6, 1.6), mupdf.ColorSpace.DeviceRGB, false, true).asPNG());
    }
  }
  return out;
}
const any = (langs: string[]): AnyBookInput => ({
  langs: langs as BookLang[],
  sections: [{ block: "roots", storyOrder: ["a"], voiceUrl: "https://kniga.example/listen/a", texts: Object.fromEntries(langs.map((lang) => [lang, { lang, title: "Ev", epigraph: null, pieces: chapterPieces({ text: "Aile. ".repeat(40), captions: [] }) }])) } as AnyBookInput["sections"][number]],
});

describe("Р4б: страницы древа семьи в PDF", () => {
  it.each(DOCS)("%s: дата снимка, ветвь брата, все имена", async (name, extra, langs) => {
    const m = brothers("grandfather");
    const input = { ...DEMO_BOOK, voiceUrl: (id: string) => `https://kniga.example/listen/${id}`, langs, ...extra, ...(name === "any" ? { any: any(langs) } : {}) } as BookInput;
    const [withTree, plain] = await Promise.all([renderBook({ ...input, tree: family(m, langs) }), renderBook({ ...input, tree: treeForBook(m, langs) })]);
    const names = everyone(m);
    const pages = pagesOf(withTree.pdf, name, new RegExp(names.flatMap((n) => squeeze(n)).join("|")));
    const text = pages.join("\n");
    const lang = (name === "any" ? "tr" : "ru") as "tr" | "ru";
    expect(text).toContain(squeeze(familyTreeNote(AS_OF, lang)));
    expect(text).toContain(squeeze(branchTitle({ name: "Тян Платон" }, lang)));
    expect(names.filter((n) => !text.includes(squeeze(n)))).toEqual([]);
    const before = pagesOf(plain.pdf, `${name}-plain`, /$^/).join("\n");
    expect(before).not.toContain(squeeze(familyTreeNote(AS_OF, lang)).slice(0, 25));
    expect(before).not.toContain(squeeze("Тян Станислав"));
  }, 60_000);

  it("100 человек: книга собирается, все имена на месте", async () => {
    const m = model(manyPeople(100), MANY_STORYTELLER_ID);
    const book = await renderBook({ ...DEMO_BOOK, design: "v3", voiceUrl: () => "https://kniga.example/listen/a", langs: ["ru", "ko"], tree: family(m) });
    const pages = pagesOf(book.pdf, "many", /Ветвь|Ещёродные|Нашасемья/);
    const text = pages.join("\n");
    expect(everyone(m).filter((n) => !text.includes(squeeze(n)))).toEqual([]);
  }, 60_000);
});
