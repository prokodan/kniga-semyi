// ОТК: прогон одной книги на заглушке ИИ (без ключей и сети) — форма результата, наборы, «полная книга» симулятора.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { MemoryStore } from "@/lib/ai/store";
import { parseOtkResult } from "@/lib/otk/result";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { LIFE_BLOCKS } from "@/lib/types";
import { listPersonas, loadPersona } from "../sim/persona";
import { buildQualityReport } from "./report";
import { readerNames, runOtkPersona, type MultiTopicPieces } from "./run";
import { OTK_PERSONAS, memberOf, perBlockBank, personasOfSet, resolvePersonas } from "./sets";

const ai = () => createRouter({ store: new MemoryStore(), mode: () => "mock" });

describe("ОТК: наборы личностей", () => {
  it("«Полная книга» — 4–6 личностей, «Языки» — ru+ko, ru+kk и kk первым, «Трудные» — отдельно; все личности существуют", () => {
    const known = listPersonas();
    for (const m of OTK_PERSONAS) expect(known, m.persona).toContain(m.persona);
    const full = personasOfSet("full-book");
    expect(full.length).toBeGreaterThanOrEqual(4);
    expect(full.length).toBeLessThanOrEqual(6);
    const langs = personasOfSet("langs").map((p) => loadPersona(p).bookLangs?.join(","));
    expect(langs).toEqual(expect.arrayContaining(["ru,ko", "ru,kk", "kk,ru"]));
    // трудные в ворота не входят
    for (const p of personasOfSet("hard")) expect(full).not.toContain(p);
  });

  it("тестовые личности из таблиц — полные книги: в каждом разделе ≥ 3 историй", () => {
    for (const key of personasOfSet("full-book")) {
      const p = loadPersona(key);
      if (!p.script.length) continue;
      expect(memberOf(key).perBlock, key).toBeUndefined();
    }
  });

  it("--personas понимает наборы: @full-book, @langs, @hard, @all и ключи вперемешку", () => {
    const known = listPersonas();
    expect(resolvePersonas("@full-book", known)).toEqual(personasOfSet("full-book"));
    expect(resolvePersonas("@langs,tsoi,saule", known)).toEqual(["saule", "lyudmila", "kuljamal", "tsoi"]);
    expect(resolvePersonas("@all", known)).toHaveLength(OTK_PERSONAS.length);
    expect(() => resolvePersonas("@nope", known)).toThrow(/нет набора/);
    expect(() => resolvePersonas("nobody", known)).toThrow(/нет персонажа/);
  });

  it("банк «полная книга»: по три вопроса в каждом из восьми разделов, сначала обязательные пункты костяка", () => {
    for (const packs of [undefined, ["general", "kz"], ["general", "koryo"]]) {
      const bank = perBlockBank(packs, 3);
      for (const b of LIFE_BLOCKS) expect(bank.inBlock(b), `${packs?.join("+")} ${b}`).toHaveLength(3);
      expect(bank.all()).toHaveLength(24);
    }
    expect(perBlockBank(undefined, 1).all()).toHaveLength(8);
  });
});

describe("ОТК: прогон одной книги (mock)", () => {
  it("личность из таблиц: восемь разделов, результат проходит схему, отчёт собирается одной функцией", async () => {
    const router = ai();
    const r = await runOtkPersona({ persona: loadPersona("saule"), member: memberOf("saule"), ai: router, aiMode: "mock" });
    expect(() => parseOtkResult(JSON.parse(JSON.stringify(r)))).not.toThrow();
    expect(r.source).toBe("script");
    expect(r.sets).toEqual(["full-book", "langs"]);
    expect(r.chapters).toHaveLength(8);
    for (const b of LIFE_BLOCKS) expect(r.storiesPerBlock[b], b).toBeGreaterThanOrEqual(OTK_THRESHOLDS.fullBookMinStories);
    // заглушка-судья отвечает «равно»: где проверки кодом чистые — глава показана
    for (const c of r.chapters) {
      if (c.code.ok) expect(c.pairwise?.verdict, c.block).toBe("tie");
      expect(c.shown, c.block).toBe(c.code.ok ? "chapter" : "stories");
      // F2: «абзац-перечень имён» — только у показанной главы; рассказы — слова рассказчика, в счёт не идут
      if (c.shown !== "chapter") expect(c.reader.names, c.block).toEqual({ paragraphs: 0, flagged: 0 });
      if (c.texts) expect(c.texts.stories).toContain("## ");
    }
    expect(r.book).not.toBeNull();
    expect(r.book!.conflicts.seeded).toBeGreaterThanOrEqual(0);
    expect(r.facts).not.toBeNull();
    const report = buildQualityReport([r]);
    expect(report.gate.personas).toEqual(["saule"]);
    expect(report.markdown).toContain("mock — оценка не показательна");
  }, 60_000);

  it("симулятор в режиме «полная книга» проходит все восемь разделов, а не первые вопросы «Корней»", async () => {
    const router = ai();
    const r = await runOtkPersona({ persona: loadPersona("serik"), member: memberOf("serik"), ai: router, aiMode: "mock", rubric: false, bookJudge: false });
    expect(r.source).toBe("simulation");
    expect(Object.values(r.storiesPerBlock).filter((n) => n > 0).length).toBe(8);
    for (const b of LIFE_BLOCKS) expect(r.storiesPerBlock[b], b).toBe(3);
  }, 60_000);

  it("«одна история в главе» (набор «Трудные») в ворота не идёт: отчёт без голосования", async () => {
    const router = ai();
    const r = await runOtkPersona({ persona: loadPersona("kim"), member: memberOf("kim"), ai: router, aiMode: "mock", rubric: false, bookJudge: false });
    expect(r.sets).toEqual(["hard"]);
    expect(Math.max(...Object.values(r.storiesPerBlock))).toBe(1);
    const report = buildQualityReport([r]);
    expect(report.gate.personas).toEqual([]);
    expect(report.verdict).toBe("insufficient");
    expect(report.reports.find((s) => s.id === "hard")?.personas).toEqual(["kim"]);
  }, 60_000);

  it("#576: сбой ИИ на сборке («ответ не JSON») — раздел «не оценён», а не «рассказами»; в отчёте отдельно от отклонённых", async () => {
    const router = ai();
    // сборка первой главы падает как в прогоне 46811004635; остальное — заглушка
    let failed = 0;
    const assembleAi = {
      run: (async (step: string, input: never, opts?: never) => {
        if (step === "assemble" && failed++ < 3) throw new AiUnavailableError("assemble", [{ provider: "gemini", model: "gemini-3.5-flash-lite", reason: "error: ответ не JSON" }]);
        return router.run(step as never, input, opts);
      }) as typeof router.run,
    };
    const r = await runOtkPersona({ persona: loadPersona("saule"), member: memberOf("saule"), ai: router, assembleAi, aiMode: "mock" });
    const broken = r.chapters.filter((c) => c.aiFailure === "assemble");
    expect(broken.length).toBeGreaterThanOrEqual(1);
    for (const c of broken) {
      expect(c.shown).toBe("unrated");
      expect(c.reasons.join(" ")).toContain("сбой ИИ на сборке");
    }
    const report = buildQualityReport([r]);
    expect(report.gate.passport.shown.aiFailed.assemble).toBe(broken.length);
    expect(report.gate.passport.shown.stories).toBe(r.chapters.filter((c) => c.shown === "stories").length);
    expect(report.markdown).toContain("сбой ИИ, не оценено");
    expect(report.markdown).toContain("это не отклонённые главы");
  }, 60_000);
});

describe("ОТК с флагом multi_topic (#689, #677 E)", () => {
  // «модель» размечает первый длинный ответ: его последнее предложение — о пункте из другого раздела (первый открытый в spineAll)
  // echoEdit: «редактор» возвращает слова рассказчика как есть (заглушка edit отдаёт один и тот же готовый текст — в нём куска нет)
  // #2012: dated — «редактор» ещё и называет время последнего предложения: без него кусок без соседей не понять, он остаётся
  const dated = (t: string) => t.replace(/(^|[.!?…]\s+)([^.!?…]+[.!?…]*\s*)$/u, (_m, before: string, last: string) => `${before}В семидесятом году у нас было так: ${last}`);
  const marking = (o: { echoEdit?: boolean; dated?: boolean } = {}) => {
    const router = ai();
    const seen: { spineAll: boolean }[] = [];
    let marked: { item: string; block: string } | null = null;
    const run = (async (step: string, input: never, opts?: never) => {
      const res = await router.run(step as never, input, opts);
      if (step === "edit" && o.echoEdit) return { ...(res as object), text_ru: o.dated ? dated((input as unknown as { transcript: string }).transcript) : (input as unknown as { transcript: string }).transcript } as never;
      if (step !== "completeness") return res;
      const inp = input as unknown as { answer: string; block: string; spineAll?: { id: string; questionId: string; block: string }[] };
      seen.push({ spineAll: Boolean(inp.spineAll) });
      const other = inp.spineAll?.find((i) => i.block !== inp.block);
      const last = inp.answer.split(/(?<=[.!?…])\s+/).filter((x) => x.trim().split(/\s+/).length >= 4).at(-1);
      if (!other || !last || marked) return res;
      marked = { item: other.id, block: other.block };
      const words = last.trim().split(/\s+/);
      return { ...(res as object), touched: [{ item: other.id, questionId: other.questionId, level: "partial", missing: [], cue: last.slice(0, 100), quote: { start: words.slice(0, 4).join(" "), end: words.slice(-4).join(" ") } }] } as never;
    }) as typeof router.run;
    return { ai: { run }, seen, marked: () => marked };
  };

  it("с флагом: интервью размечает ответ, кусок уходит в свою главу или остаётся на месте с причиной; результат проходит схему", async () => {
    const m = marking();
    const pieces: MultiTopicPieces[] = [];
    const r = await runOtkPersona({ persona: loadPersona("pak"), member: memberOf("pak"), ai: m.ai, aiMode: "mock", rubric: false, bookJudge: false, multiTopic: true, q1: false, onPieces: (x) => void pieces.push(x) });
    expect(() => parseOtkResult(JSON.parse(JSON.stringify(r)))).not.toThrow();
    expect(m.seen.some((x) => x.spineAll)).toBe(true);
    expect(m.marked()).not.toBeNull();
    expect(pieces).toHaveLength(1);
    const p = pieces[0]!;
    expect(p.persona).toBe("pak");
    expect(p.touched).toBeGreaterThanOrEqual(1);
    expect(p.marked).toBeGreaterThanOrEqual(1);
    // раскладка сервера: нашла кусок в тексте после редактора — перенесла в раздел пункта, нет — оставила с причиной
    expect(p.moved.length + p.kept.length).toBeGreaterThanOrEqual(1);
    for (const x of p.moved) expect(x).toContain(`→ ${m.marked()!.block}: ${m.marked()!.item}`);
  }, 60_000);

  it("#2012: кусок найден, но без соседей не видно, когда это было, — остаётся в своём рассказе с причиной, глава-получатель его не берёт", async () => {
    const m = marking({ echoEdit: true });
    const pieces: MultiTopicPieces[] = [];
    const r = await runOtkPersona({ persona: loadPersona("pak"), member: memberOf("pak"), ai: m.ai, aiMode: "mock", rubric: false, bookJudge: false, multiTopic: true, q1: false, onPieces: (x) => void pieces.push(x) });
    expect(pieces[0]!.moved).toEqual([]);
    expect(pieces[0]!.kept).toEqual([expect.stringMatching(/#2012/)]);
    expect(r.chapters.find((c) => c.block === m.marked()!.block)!.stories).toBe(3);
  }, 60_000);

  it("с флагом, кусок найден в тексте после редактора: уходит в раздел своего пункта, в исходной главе его нет", async () => {
    const m = marking({ echoEdit: true, dated: true });
    const pieces: MultiTopicPieces[] = [];
    const r = await runOtkPersona({ persona: loadPersona("pak"), member: memberOf("pak"), ai: m.ai, aiMode: "mock", rubric: false, bookJudge: false, multiTopic: true, q1: false, onPieces: (x) => void pieces.push(x) });
    expect(() => parseOtkResult(JSON.parse(JSON.stringify(r)))).not.toThrow();
    const mark = m.marked()!;
    expect(pieces[0]!.kept).toEqual([]);
    expect(pieces[0]!.moved).toHaveLength(1);
    expect(pieces[0]!.moved[0]).toMatch(new RegExp(`^\\w+ → ${mark.block}: ${mark.item}$`));
    // глава-получатель считает кусок своей историей: 3 вопроса на раздел + кусок
    expect(r.chapters.find((c) => c.block === mark.block)!.stories).toBe(4);
    // #727: «Полная книга» с флагом — по пунктам костяка: свои три пункта раздела (+ задетый, если он не из них)
    expect(r.spinePerBlock).toBeDefined();
    for (const b of LIFE_BLOCKS) expect(r.spinePerBlock![b], b).toBeGreaterThanOrEqual(OTK_THRESHOLDS.fullBookMinStories);
    expect(pieces[0]!.spinePerBlock).toEqual(r.spinePerBlock);
    expect(pieces[0]!.noChapter).toEqual([]);
    // #745: кусок — одно предложение (последняя фраза ответа); в главе-получателе он один чужой
    const f = pieces[0]!.foreign;
    expect(f.total).toBe(1);
    expect(f.chaptersWith).toBe(1);
    expect(f.oneSentence).toHaveLength(1);
    expect(f.oneSentence[0]).toMatchObject({ to: mark.block, items: [mark.item] });
    // открывает ли он главу — решает порядок рассказов главы; если да, то это он
    expect(f.openedBy.length).toBeLessThanOrEqual(1);
    for (const x of f.openedBy) expect(x).toMatchObject({ block: mark.block, sentences: 1 });
  }, 60_000);

  it("личность из таблиц: интервью нет — флаг ничего не меняет", async () => {
    const a = await runOtkPersona({ persona: loadPersona("saule"), member: memberOf("saule"), ai: ai(), aiMode: "mock", rubric: false, bookJudge: false, q1: false, now: () => 0 });
    const pieces: MultiTopicPieces[] = [];
    const b = await runOtkPersona({ persona: loadPersona("saule"), member: memberOf("saule"), ai: ai(), aiMode: "mock", rubric: false, bookJudge: false, multiTopic: true, q1: false, onPieces: (x) => void pieces.push(x), now: () => 0 });
    expect(pieces).toEqual([]);
    expect(b.chapters).toEqual(a.chapters);
  }, 60_000);
});


describe("F2: ОТК «абзац-перечень имён» (#782, #785)", () => {
  const people = [["Людмила"], ["Ерлан", "Ерланчик"], ["Анна", "Аннушка"], ["Марат"], ["Роза"], ["Тимур"], ["Айгуль"], ["Болат"]];
  const ch = (...texts: string[]) => ({ paragraphs: texts.map((text) => ({ text, ladder: false, stories: ["s1"] })) });

  it("раздел, показанный рассказами, — слова рассказчика: абзацев в счёте нет, даже с длинным перечнем", () => {
    expect(readerNames(null, people)).toEqual({ paragraphs: 0, flagged: 0 });
  });

  it("в главе — правило короткого перечисления: меньше пяти по имени, и с хвостом фразы, — не перечень", () => {
    // serik «Трудные времена» (#785)
    expect(readerNames(ch("Во-первых, семья моя: Людмила, дети, Ерланчик и Аннушка, на них глянешь — и жить хочется, түсінесің бе?"), people)).toEqual({ paragraphs: 1, flagged: 0 });
    // фраза-рассказ с тремя новыми людьми — перечень, как и прежде
    expect(readerNames(ch("Марат с Розой уехали к Тимуру в город, а мы остались."), people)).toEqual({ paragraphs: 1, flagged: 1 });
    // пять и больше названных по имени фразой — перечень
    expect(readerNames(ch("На свадьбе были Марат, Роза, Тимур, Айгуль и Болат."), people)).toEqual({ paragraphs: 1, flagged: 1 });
  });
});

describe("чат Q1 (флаг assembler_q1, #1083 #1084 #1085): вымышленная Вера", () => {
  it("с флагом рассказ о работе отца уходит из «Работы и дела» в «Корни»; метрики Q1 в результате и в отчёте", async () => {
    // «редактор» возвращает слова рассказчицы как есть (заглушка edit отдаёт один и тот же готовый текст)
    const router = ai();
    const echo = { run: (async (step: string, input: never, opts?: never) => {
      const res = await router.run(step as never, input, opts);
      return step === "edit" ? ({ ...(res as object), text_ru: (input as unknown as { transcript: string }).transcript, facts: [] } as never) : res;
    }) as typeof router.run };
    const run = (q1: boolean) => runOtkPersona({ persona: loadPersona("vera"), member: memberOf("vera"), ai: echo, aiMode: "mock", rubric: false, bookJudge: false, pairwise: false, q1, now: () => 0 });
    const [off, on] = [await run(false), await run(true)];
    const stories = (r: Awaited<ReturnType<typeof run>>, b: string) => r.chapters.find((c) => c.block === b)?.stories ?? 0;
    expect([stories(off, "work"), stories(off, "roots")]).toEqual([3, 2]);
    expect([stories(on, "work"), stories(on, "roots")]).toEqual([2, 3]);
    expect(() => parseOtkResult(JSON.parse(JSON.stringify(on)))).not.toThrow();
    const work = on.chapters.find((c) => c.block === "work")!;
    if (work.q1) expect(work.q1.kinInSelf).toEqual([]);
    expect(buildQualityReport([on]).markdown).toContain("Сборщик Q1");
  }, 60_000);
});
