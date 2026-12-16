// 1B (флаг record_loop, решение Данила 07.12): статусы глав и веха книги — чистые функции (lib/book/view/record-status.ts)
// и подпись в оглавлении (sectionStatusLabel). Сквозной инвариант на движке интервью — lib/book/milestone.test.ts.
import { describe, expect, it } from "vitest";
import { spineFor } from "@/content/questions/spine";
import { bookCompletion, type CompletionStory } from "@/lib/book/complete";
import { bankForPacks } from "@/lib/interview/bank";
import type { LifeBlock } from "@/lib/types";
import { buildBookView, sectionStatusLabel, STATUS_LABEL, type BuildBookViewInput } from "./build";
import { capabilitiesFor } from "./capabilities";
import {
  bookMilestoneText,
  chapterRecordLabel,
  chapterRecords,
  chapterSummaryText,
  skippedButtonText,
  type ChapterRecord,
  type ChapterRecordStatus,
  type ChapterRecordsInput,
} from "./record-status";

const PACKS = ["general", "koryo"];
const spine = { packs: PACKS };
const bank = bankForPacks(PACKS, "ru", { bookAssembler: true });
const qs = (block: LifeBlock) => bank.inBlock(block).map((q) => q.id);
const must = spineFor(PACKS).filter((i) => i.level === "must");
const told = (q: string, status: CompletionStory["status"] = "ready"): CompletionStory => ({ question_id: q, status, parent_story_id: null });
/** Все must-пункты, кроме разделов `except`, рассказаны своими рассказами. */
const mustTold = (...except: LifeBlock[]) => must.filter((i) => !except.includes(i.block)).map((i) => told(i.questions[0]!));

function records(input: Omit<ChapterRecordsInput, "complete" | "packs" | "spine">) {
  const full = { packs: PACKS, spine, ...input };
  const c = bookCompletion(full);
  const chapters = chapterRecords({ ...full, complete: c.complete });
  const of = (b: LifeBlock) => chapters.find((x) => x.block === b)!;
  return { c, chapters, of, milestone: bookMilestoneText(c.complete, chapters), summary: chapterSummaryText(c.complete, chapters) };
}

describe("1B статусы глав", () => {
  it("«записано» — все must-пункты главы рассказаны или закрыты монологом (covered)", () => {
    const youth = must.filter((i) => i.block === "youth").map((i) => i.questions[0]!);
    const r = records({ stories: mustTold("youth"), covered: youth });
    expect(r.c.complete).toBe(true);
    expect(r.chapters.every((x) => x.status === "recorded")).toBe(true);
    // глава, закрытая одним монологом другой главы (своих рассказов нет), — тоже «записано»
    expect(r.of("youth")).toMatchObject({ status: "recorded", told: youth.length, total: qs("youth").length });
    expect(chapterRecordLabel(r.of("youth"))).toBe("записано");
    expect(r.milestone).toBe("Книга записана");
    expect(r.summary).toBe("8 глав: 8 записано");
  });

  it("«пропущено рассказчиком» — ни одного рассказа, все вопросы главы пропущены", () => {
    const r = records({ stories: mustTold("hardship"), skipped: qs("hardship") });
    expect(r.c.complete).toBe(true);
    expect(r.of("hardship")).toMatchObject({ status: "skipped", told: 0 });
    expect(chapterRecordLabel(r.of("hardship"))).toBe("пропущено рассказчиком");
    expect(r.summary).toBe("8 глав: 7 записано · 1 пропущено");
    expect(r.milestone).toBe("Книга записана");
    // ответ-отказ (рассказ со статусом skipped) — тоже пропуск, не рассказ
    expect(records({ stories: [...mustTold("hardship"), told(qs("hardship")[0]!, "skipped")], skipped: qs("hardship").slice(1) }).of("hardship").status).toBe("skipped");
  });

  it("«дополняется (k из n)» — пропущенные вопросы остались, есть рассказ о вопросе, который раньше пропустили", () => {
    const h = qs("hardship");
    const r = records({ stories: [...mustTold("hardship"), told(h[0]!)], skipped: h });
    expect(r.c.complete).toBe(true);
    expect(r.of("hardship")).toMatchObject({ status: "adding", told: 1, total: h.length });
    expect(chapterRecordLabel(r.of("hardship"))).toBe(`дополняется (1 из ${h.length})`);
    expect(r.milestone).toBe("Книга записана · дополняется");
    expect(r.summary).toBe("8 глав: 7 записано · 1 дополняется");
    // все пропущенные вопросы рассказаны — снова «записано», шапка без «дополняется»
    const all = records({ stories: [...mustTold("hardship"), ...h.map((q) => told(q))], skipped: h });
    expect(all.of("hardship")).toMatchObject({ status: "recorded", told: h.length });
    expect(all.milestone).toBe("Книга записана");
  });

  it("глава, где при первой записи что-то рассказали, а что-то пропустили, — «записано» (её никто не дополняет)", () => {
    const h = qs("hardship");
    const hMust = must.find((i) => i.block === "hardship")!.questions[0]!;
    const r = records({ stories: [...mustTold(), told(hMust)], skipped: h.filter((q) => q !== hMust) });
    expect(r.of("hardship").status).toBe("recorded");
  });

  it("«ещё не начато» — только до вехи; до вехи начатая глава без статуса записи, шапки и сводки нет", () => {
    const r = records({ stories: [told("roots-01")] });
    expect(r.c.complete).toBe(false);
    expect(r.milestone).toBeNull();
    expect(r.summary).toBeNull();
    expect(r.of("childhood")).toMatchObject({ status: "not_started", told: 0 });
    expect(chapterRecordLabel(r.of("childhood"))).toBe("ещё не начато");
    expect(r.of("roots").status).toBeNull();
    // после вехи «ещё не начато» не бывает
    expect(records({ stories: mustTold() }).chapters.some((x) => x.status === "not_started")).toBe(false);
  });
});

describe("1B сводка, шапка, кнопки", () => {
  const ch = (...s: ChapterRecord["status"][]) => s.map((status, i) => ({ block: "roots" as LifeBlock, status, told: i, total: 6 }));

  it("сводка: нулевые категории не показываем; «1 глава / 2 главы / 8 глав»", () => {
    expect(chapterSummaryText(true, ch("recorded", "recorded", "recorded", "recorded", "recorded", "recorded", "skipped", "adding"))).toBe("8 глав: 6 записано · 1 пропущено · 1 дополняется");
    expect(chapterSummaryText(true, ch("recorded", "adding"))).toBe("2 главы: 1 записано · 1 дополняется");
    expect(chapterSummaryText(true, ch("recorded"))).toBe("1 глава: 1 записано");
    expect(chapterSummaryText(false, ch("recorded"))).toBeNull();
  });

  it("кнопка хаба: после вехи с пропущенной главой — «Записать пропущенную главу», иначе «Ответить на пропущенное»", () => {
    expect(skippedButtonText({ complete: true, chapters: ch("recorded", "skipped"), skippedBlocks: ["hardship"] })).toBe("Записать пропущенную главу");
    expect(skippedButtonText({ complete: true, chapters: ch("recorded", "adding"), skippedBlocks: [] })).toBe("Ответить на пропущенное");
    expect(skippedButtonText({ complete: false, chapters: ch("skipped"), skippedBlocks: ["hardship"] })).toBe("Ответить на пропущенное");
  });
});

describe("1B оглавление: подпись главы", () => {
  const base = (patch: Partial<BuildBookViewInput> = {}): BuildBookViewInput => ({
    familyId: "fam",
    familyName: "Семья Тест",
    langs: ["ru", "ko"],
    ko: true,
    storyteller: { id: "st", name: "Тест Тестович", name_ko: null, birth_year: 1940, death_year: null, birth_place: null, gender: "m" },
    stories: [{ id: "s1", storyteller_id: "st", block: "roots", status: "ready", parent_story_id: null, created_at: "2026-12-01T10:00:00Z", title: "Дом" }],
    rows: [],
    decisions: null,
    caps: capabilitiesFor("family"),
    hrefs: { hub: null, section: () => null, decisions: null, names: null, tree: null, book: null, record: null, extras: null, tales: null, checkout: null },
    storyHref: () => null,
    listenHref: () => null,
    ...patch,
  });

  it("без флага (статусов записи нет) — модель и подписи как раньше: «рассказами», «пока нет»", () => {
    const v = buildBookView(base());
    expect(v.sections.every((s) => s.record === undefined)).toBe(true);
    expect(v.sections.map(sectionStatusLabel)).toEqual(v.sections.map((s) => STATUS_LABEL[s.status]));
    // и вход с пустым списком статусов не меняет модель
    expect(JSON.stringify(buildBookView(base({ records: [] })))).toBe(JSON.stringify(v));
  });

  it("с флагом — подпись записи главы вместо статуса сборки; пропущенная глава — skipped (как в 1A)", () => {
    const recs: ChapterRecord[] = [
      { block: "roots", status: "adding", told: 1, total: 6 },
      { block: "hardship", status: "skipped", told: 0, total: 6 },
      { block: "love", status: "recorded", told: 2, total: 6 },
    ];
    const v = buildBookView(base({ records: recs }));
    const by = (k: string) => v.sections.find((s) => s.key === k)!;
    expect(sectionStatusLabel(by("roots"))).toBe("дополняется (1 из 6)");
    expect(by("roots").status).toBe("stories");
    expect(by("hardship")).toMatchObject({ status: "none", skipped: true, record: { status: "skipped", label: "пропущено рассказчиком" } });
    expect(sectionStatusLabel(by("love"))).toBe("записано");
    expect(sectionStatusLabel(by("work"))).toBe("пока нет");
  });
});

// Л2f (#1177): подписи статусов и вехи — по ключам словаря; без языка — по-русски, как было
describe("статусы глав на других языках", () => {
  const ch = (...s: ChapterRecordStatus[]) => s.map((status) => ({ status }));
  it("подпись главы и веха", () => {
    expect(chapterRecordLabel({ status: "recorded", told: 3, total: 3 }, "en")).toBe("recorded");
    expect(chapterRecordLabel({ status: "adding", told: 1, total: 6 }, "uk")).toBe("доповнюється (1 із 6)");
    expect(chapterRecordLabel({ status: "adding", told: 1, total: 6 }, "kk")).toBe("толықтырылуда (6 сұрақтың 1-і)");
    expect(chapterRecordLabel({ status: "not_started", told: 0, total: 6 }, "ko")).toBe("아직 시작하지 않았어요");
    expect(chapterRecordLabel({ status: null, told: 0, total: 6 }, "en")).toBeNull();
    expect(bookMilestoneText(true, ch("recorded"), "en")).toBe("The book is recorded");
    expect(bookMilestoneText(true, ch("recorded", "adding"), "uk")).toBe("Книгу записано · доповнюється");
    expect(bookMilestoneText(false, ch("recorded"), "en")).toBeNull();
  });
  it("сводка: формы числа по языку", () => {
    expect(chapterSummaryText(true, ch("recorded", "adding"), "en")).toBe("2 chapters — 1 recorded · 1 being added to");
    expect(chapterSummaryText(true, ch("recorded"), "en")).toBe("1 chapter — 1 recorded");
    expect(chapterSummaryText(true, ch("recorded", "recorded", "recorded", "recorded", "recorded", "skipped"), "uk")).toBe("6 розділів: 5 записано · 1 пропущено");
    expect(chapterSummaryText(true, ch("recorded", "recorded"), "uk")).toBe("2 розділи: 2 записано");
    expect(chapterSummaryText(true, ch("recorded", "recorded"))).toBe("2 главы: 2 записано");
  });
  it("кнопка хаба", () => {
    const loop = { complete: true, chapters: ch("skipped"), skippedBlocks: ["hardship"] as LifeBlock[] };
    expect(skippedButtonText(loop, "en")).toBe("Record the skipped chapter");
    expect(skippedButtonText({ ...loop, complete: false }, "uk")).toBe("Відповісти на пропущене");
  });
});
