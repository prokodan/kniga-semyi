// #587: кабинет центра у семьи со сборщиком книги — главы-разделы со статусами.
import { describe, expect, it } from "vitest";
import type { BookChapter } from "@/lib/types";
import { buildV2Family, v2CountsText, v2Totals, type V2Input } from "./v2";

const ST = "st-1";

function row(patch: Partial<BookChapter>): BookChapter {
  return {
    id: crypto.randomUUID(),
    family_id: "fam",
    storyteller_id: ST,
    block: "roots",
    lang: "ru",
    title: "Мы из Уштобе",
    text: "Отец привёз нас в Уштобе осенью тридцать седьмого.\n\nМама пекла хлеб в саманной печи.",
    story_order: ["s1"],
    captions: [],
    epigraph: "Корень у нас один",
    source_hash: "h1",
    scores: {},
    checks: [],
    gaps: [],
    status: "ready",
    error: null,
    attempts: 1,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...patch,
  } as BookChapter;
}

const story = (block: V2Input["stories"][number]["block"], status = "ready", parent: string | null = null) => ({ block, status, parent_story_id: parent, storyteller_id: ST });

const base: V2Input = {
  familyId: "fam",
  storytellerId: ST,
  tree: false,
  token: "tok en",
  stories: [],
  rows: [],
};

describe("книга 2.0 в кабинете центра", () => {
  it("разделы по карте жизни: готова / собирается / рассказами / ждёт сборки", () => {
    const v = buildV2Family({
      ...base,
      tree: true,
      stories: [story("childhood"), story("roots"), story("roots", "ready", "parent"), story("hardship"), story("work", "skipped"), story("love"), story("love", "editing")],
      rows: [
        row({ block: "roots" }),
        row({ block: "childhood", status: "assembling", text: null }),
        row({ block: "hardship", status: "rejected" }),
        row({ block: "roots", lang: "ko", title: "우슈토베에서", text: "아버지는..." }),
      ],
      listen: (st, b) => `/listen/chapter/${st}/${b}?s=x`,
    });
    expect(v.chapters.map((c) => [c.block, c.status])).toEqual([
      ["roots", "ready"],
      ["childhood", "assembling"],
      ["love", "waiting"],
      ["hardship", "stories"],
    ]);
    const roots = v.chapters[0]!;
    expect(roots).toMatchObject({ section: "Корни", title: "Мы из Уштобе", titleKo: "우슈토베에서", epigraph: "Корень у нас один", stories: 1 });
    expect(roots.excerpt).toBe("Отец привёз нас в Уштобе осенью тридцать седьмого.");
    expect(roots.href).toBe("/f/tok%20en#chapter-roots");
    expect(roots.listenHref).toBe(`/listen/chapter/${ST}/roots?s=x`);
    expect(v.chapters[1]!.listenHref).toBeNull(); // голоса главы — только у готовой
    expect(v.chapters[2]!.stories).toBe(1); // в работе не считается готовым
    expect(v.counts).toEqual({ ready: 1, assembling: 1, stories: 1, waiting: 1 });
    expect(v.treeHref).toBe("/f/tok%20en/tree");
  });

  it("без глав сборщика (память, сборка не дошла) — все разделы «ждёт сборки», древа нет без флага", () => {
    const v = buildV2Family({ ...base, stories: [story("roots"), story("youth")] });
    expect(v.chapters.map((c) => c.status)).toEqual(["waiting", "waiting"]);
    expect(v.treeHref).toBeNull();
    expect(v.recipes).toEqual([]);
  });

  it("длинное начало главы обрезается по слову", () => {
    const long = `${"слово ".repeat(80).trim()}.`;
    const v = buildV2Family({ ...base, stories: [story("roots")], rows: [row({ text: long })] });
    const e = v.chapters[0]!.excerpt!;
    expect(e.length).toBeLessThanOrEqual(241);
    expect(e.endsWith("…")).toBe(true);
    expect(e).not.toMatch(/\sсл…$/);
  });

  it("строки статусов и сводка", () => {
    expect(v2CountsText({ ready: 2, assembling: 1, stories: 0, waiting: 0 })).toBe("2 связные главы · 1 собирается");
    expect(v2CountsText({ ready: 1, assembling: 0, stories: 1, waiting: 3 })).toBe("1 связная глава · 1 рассказами · 3 ждёт сборки");
    expect(v2CountsText({ ready: 5, assembling: 0, stories: 0, waiting: 0 })).toBe("5 связных глав");
    expect(v2CountsText({ ready: 0, assembling: 0, stories: 0, waiting: 0 })).toBe("глав пока нет");
    const a = buildV2Family({ ...base, stories: [story("roots")], rows: [row({})] });
    const b = buildV2Family({ ...base, stories: [story("childhood")], rows: [row({ block: "childhood", status: "checking" })] });
    expect(v2Totals([a, b])).toEqual({ families: 2, ready: 1, assembling: 1 });
  });
});
