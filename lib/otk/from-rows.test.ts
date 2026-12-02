import { describe, expect, it } from "vitest";
import type { BookChapter } from "@/lib/types";
import { resultFromRows } from "./from-rows";
import { criterionRows, passport } from "./passport";

const ST = "st-1";
const row = (block: string, lang: string, o: Partial<BookChapter> = {}): BookChapter =>
  ({
    id: `${block}-${lang}`,
    family_id: "fam",
    storyteller_id: ST,
    block,
    lang,
    title: null,
    text: "Текст главы. Ещё одна фраза.",
    story_order: ["a", "b", "c"],
    captions: [],
    epigraph: null,
    source_hash: `h-${block}`,
    scores: { voice: { share: 0.8, sentences: 10, verbatim: 8 }, lengthRatio: 1, names: { paragraphs: 4, flagged: 0 }, facts: { lost: [] } },
    checks: [],
    gaps: [],
    status: "ready",
    error: null,
    attempts: 1,
    created_at: "2026-12-02T10:00:00Z",
    updated_at: "2026-12-02T10:00:00Z",
    ...o,
  }) as BookChapter;

const tie = { coherence: "tie", order: "tie", voice: "tie", repeats: "tie" };
const pair = (verdict: string) => ({ verdict, agreed: true, orders: [], axes: tie, reason: "причина", judge: "gpt" });

describe("ОТК: «Паспорт книги» семьи из строк book_chapters — теми же функциями, что отчёт eval", () => {
  const rows = [
    row("roots", "ru", { scores: { ...row("roots", "ru").scores, pairwise: pair("chapter") }, link: null }),
    row("roots", "kk"),
    row("childhood", "ru", { scores: { ...row("childhood", "ru").scores, pairwise: pair("tie") }, link: "Так и жили." }),
    row("childhood", "kk", { status: "failed", checks: [{ check: "years", severity: "fail", detail: "год не цифрами" }] }),
    // перевод готов, но обратный перевод его не принял (#494): на этом языке — переводы рассказов, «проверить перевод»
    row("traditions", "ru", { scores: { ...row("traditions", "ru").scores, pairwise: pair("chapter") } }),
    row("traditions", "kk", { scores: { back: { meaning: 3, major: [{ issue: "потерян год" }], minor: 0, review: true, model: "gpt" } }, checks: [{ check: "name:dict", severity: "info", detail: "Анна" }] }),
    row("youth", "ru", { status: "rejected", scores: { ...row("youth", "ru").scores, pairwise: pair("stories") }, checks: [{ check: "pairwise", severity: "fail", detail: "ОТК: лучше — рассказы" }] }),
    row("work", "ru", { status: "rejected", checks: [{ check: "facts", severity: "fail", detail: "потеряно при сборке: 1949" }] }),
    row("love", "ru", { status: "checking" }),
    row("hardship", "ru", { status: "rejected", text: null, attempts: 0, checks: [{ check: "structure", severity: "fail", detail: "рассказчик отвечает очень коротко" }] }),
    row("roots", "ru", { id: "other", storyteller_id: "st-2" }),
  ];
  const r = resultFromRows({ storytellerId: ST, name: "Сәуле", langs: ["ru", "kk"], rows, level: { conflicts: [], words: { words: [], missing: ["қымыз"] }, behest: [] } });

  it("что видит читатель: глава / рассказы / ждёт оценщика; чужой рассказчик не считается", () => {
    expect(r.chapters.map((c) => `${c.block}:${c.shown}`)).toEqual(["roots:chapter", "childhood:chapter", "youth:stories", "work:stories", "love:unrated", "hardship:stories", "traditions:chapter"]);
    // перевод: показан главой / не прошёл правила / задержан обратным переводом — как на странице семьи
    expect(r.chapters.find((c) => c.block === "roots")!.langs).toMatchObject([{ lang: "kk", shown: "chapter" }]);
    expect(r.chapters.find((c) => c.block === "childhood")!.langs).toMatchObject([{ lang: "kk", shown: "stories" }]);
    expect(r.chapters.find((c) => c.block === "traditions")!.langs).toMatchObject([{ lang: "kk", shown: "stories", meaning: 3, major: 1, namesWrong: 1 }]);
    expect(r.chapters.find((c) => c.block === "hardship")!.thin).toBe(true);
    expect(r.chapters.find((c) => c.block === "youth")!.code.ok).toBe(true); // отказ — мнение судьи, проверки кодом чистые
    expect(r.chapters.find((c) => c.block === "work")!.code).toMatchObject({ ok: false, failed: ["facts"] });
  });

  it("паспорт: доля глав главой по языкам, предпочтение судьи, связки", () => {
    const p = passport([r]);
    expect(p.shown).toMatchObject({ chapter: 3, stories: 3, unrated: 1 });
    expect(p.byLang.map((l) => `${l.kind}:${l.lang}:${l.chapter}/${l.total}`)).toEqual(["story:ru:3/7", "translation:kk:1/7"]);
    expect(p.byLang[1]).toMatchObject({ meaning: 3, namesWrong: 1 });
    expect(p.preference).toMatchObject({ n: 4, wins: 2, ties: 1, losses: 1, verdict: "insufficient" });
    expect(p.book?.links).toMatchObject({ total: 2, made: 1 });
    expect(p.book?.inserts.missingWords).toBe(1);
    expect(p.facts).toBeNull();
    const rows2 = criterionRows(p);
    expect(rows2.find((x) => x.criterion.id === "chapter.voice")!.status).toBe("pass");
    expect(rows2.find((x) => x.criterion.id === "story.key_facts")!.status).toBe("nodata");
  });
});
