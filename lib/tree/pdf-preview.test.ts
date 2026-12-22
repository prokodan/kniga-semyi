// #277 → #415: древо в PDF — вариант 4 «ядро + ветви + лесенка». «Наша семья» — всегда одна страница A5 (3, 5, 7
// поколений и большая семья на 40 человек), ветви — своими страницами, имена ядра — все и без обрезки.
// Снимки для PR: TREE_PDF_OUT=<папка> → PNG страниц древа (mupdf); TREE_PDF_IN="kim=путь.pdf,…" — ещё и готовые PDF
// (e2e пересобирает книгу Ким и запускает этот тест — см. e2e/tree-screens.family.spec.ts).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { DEMO_BOOK } from "@/lib/book/pdf/demo";
import { renderBook } from "@/lib/book/pdf/render";
import { applyPlan, planTree, type TreeSource } from "./build";
import { treeForBook } from "./book";
import { bigFamily } from "./fixtures/big-family";
import { BROTHERS_STORYTELLER_ID, brothersFamily } from "./fixtures/brothers";
import { generationsFamily, GEN_STORYTELLER_ID } from "./fixtures/generations";
import { layoutTree } from "./layout";

const OUT = process.env.TREE_PDF_OUT;

/** Страницы древа («Древо семьи» в шапке, не оглавление): текст и PNG */
function treePages(pdf: Uint8Array, name: string) {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const pages: { n: number; text: string }[] = [];
  for (let i = 0; i < doc.countPages(); i++) {
    const page = doc.loadPage(i);
    // разрядка (letterSpacing) и переносы дают пробелы и «-» внутри слов — сравниваем без них
    const text = page.toStructuredText("preserve-whitespace").asText().replace(/[\s­-]+/g, "");
    if (!/ДРЕВОСЕМЬИ|Древосемьи|РОДОСЛОВНАЯ/i.test(text) || /СОДЕРЖАНИЕ/i.test(text)) continue;
    pages.push({ n: i + 1, text });
    if (OUT) {
      mkdirSync(OUT, { recursive: true });
      const png = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true).asPNG();
      writeFileSync(path.join(OUT, `pdf-${name}-p${i + 1}.png`), png);
    }
  }
  return pages;
}

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}`;
const model = (src: TreeSource, viewer?: string) => {
  let n = 0;
  const plan = planTree(src, () => `p${++n}`);
  return layoutTree(applyPlan(src, plan), plan.claims, viewer);
};
const squeeze = (s: string) => s.replace(/[\s­-]+/g, "");

describe("#415 древо в книге: 3, 5, 7 поколений", () => {
  for (const gens of [3, 5, 7] as const) {
    for (const langs of [["ru", "kk"], ["ru", "ko"]] as const) {
      it(`${gens} поколений, ${langs.join(" + ")}: «Наша семья» — одна страница, все имена ядра`, async () => {
        const src = generationsFamily(gens);
        const tree = treeForBook(model(src, GEN_STORYTELLER_ID), langs, { source: src })!;
        expect(tree).not.toBeNull();
        const book = await renderBook({ ...DEMO_BOOK, voiceUrl, langs: [...langs], tree });
        const pages = treePages(book.pdf, `gen${gens}-${langs.join("-")}`);
        const core = pages.filter((p) => /Нашасемья/.test(p.text));
        expect(core).toHaveLength(1); // ядро — всегда одна страница
        const names = [
          ...tree.core.rows.flatMap((r) => r.units.flat().map((p) => p.name)),
          ...tree.core.narrator.unit.map((p) => p.name),
          ...(tree.core.children?.list ?? []).flatMap((c) => [...c.unit.map((p) => p.name), ...c.grandchildren]),
        ];
        const missing = names.flatMap((n) => n.split(" ")).filter((w) => !core[0]!.text.includes(squeeze(w)));
        expect(missing).toEqual([]);
        expect(core[0]!.text).not.toContain("…");
        // ветви — только у 7 поколений (правнучка), лесенка — при ≥ 3 предках по отцу (7)
        expect(tree.branches.length).toBe(gens === 7 ? 1 : 0);
        expect(Boolean(tree.ladder)).toBe(gens === 7); // 5 поколений — по отцу известны 2 предка: лесенки нет
        if (gens === 7) {
          expect(pages.some((p) => p.text.includes(squeeze("Ветвь Ерлан Серікұлы")))).toBe(true);
          expect(core[0]!.text).toMatch(/семья—стр\.\d+/); // ссылка на страницу ветви с номером
          expect(tree.ladder!.names[0]).toBe("Есім Төлеуұлы");
        }
        expect(book.missingKorean).toEqual([]);
      }, 60_000);
    }
  }

  it("большая семья (40 человек): ядро — одна страница, ветвь, лесенка", async () => {
    const tree = treeForBook(model(bigFamily()), ["ru", "kk"])!;
    const book = await renderBook({ ...DEMO_BOOK, voiceUrl, langs: ["ru", "kk"], tree });
    const pages = treePages(book.pdf, "big-40-ru-kk");
    const core = pages.filter((p) => /Нашасемья/.test(p.text));
    expect(core).toHaveLength(1);
    // длинные ФИО — целиком (мельче), без обрезки
    for (const w of ["Ахметжанова", "Айгерим", "Серикбаевна", "Владиславович", "Александровна"]) expect(core[0]!.text).toContain(w);
    expect(pages.some((p) => p.text.includes(squeeze("Ветвь Цой Анастасия Валентиновна")))).toBe(true);
  }, 60_000);

  it.each(["grandfather", "brother"] as const)("Р1а: братья без родителей, книга «%s»: брат плашкой у рассказчика, ядро — одна страница", async (side) => {
    const src = brothersFamily("together", "family");
    const tree = treeForBook(model(src, BROTHERS_STORYTELLER_ID[side]), ["ru", "ko"], { source: src })!;
    const book = await renderBook({ ...DEMO_BOOK, voiceUrl, langs: ["ru", "ko"], tree });
    const pages = treePages(book.pdf, `brothers-${side}`);
    const core = pages.filter((p) => /Нашасемья/.test(p.text));
    expect(core).toHaveLength(1);
    const text = core[0]!.text;
    const own = { grandfather: ["Тян Платон", "Тян Виталий", "Тян Артём", "Ни Кирилл"], brother: ["Тян Герасим", "Огай Матвей", "Тян Станислав", "Цой Родион"] };
    for (const n of own[side]) expect(text, n).toContain(squeeze(n));
    // ветвь другого брата в книге не печатается — как сейчас
    for (const n of own[side === "brother" ? "grandfather" : "brother"].slice(1)) expect(text, n).not.toContain(squeeze(n));
    expect(tree.branches).toEqual([]);
    expect(tree.ladder).toBeNull();
  }, 60_000);

  it.runIf(OUT && process.env.TREE_PDF_IN)("готовые PDF (e2e) → PNG страниц древа", () => {
    for (const item of process.env.TREE_PDF_IN!.split(",").filter(Boolean)) {
      const [name, file] = item.split("=") as [string, string];
      expect(treePages(readFileSync(file), name).length, name).toBeGreaterThan(0);
    }
  });
});
