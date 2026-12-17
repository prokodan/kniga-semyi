// Л2b-2 (#1305): набор eval «Языки двумя путями» — персонажи, два пути, итог по языкам, стабильный JSON. Без ИИ.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseLangReport } from "@/app/admin/languages/_lib/model";
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { ASSEMBLE_LANGS } from "@/lib/book/assemble/lang-rules";
import {
  LANG_MIXED_DIR,
  LANG_PATHS_SCHEMA,
  PAIRWISE_MIN_CHAPTERS,
  chapterSource,
  langGateReport,
  listLangPersonas,
  loadLangPersona,
  lostEtalon,
  nativeLoses,
  nativeSource,
  parseLangPathsReport,
  renderLangPaths,
  runLangPaths,
  summarizeLang,
  viaRuAvailable,
  winInterval,
  type LangChapterResult,
  type PathResult,
} from "./lang-paths";

type Run = AiRouter["run"];

/** Корейский рассказ в 해요체 / 합쇼체 → 한다체, как велит prompts/assemble.ko.md: меняется только окончание сказуемого. */
const koPlain = (text: string) =>
  text
    // слог с конечным ㅆ (прошедшее время: 갔, 잤, 있, 셨…) + вежливое окончание → «다»
    .replace(/([가-힣])(?:어요|습니다)/g, (m, syl: string) => ((syl.charCodeAt(0) - 0xac00) % 28 === 20 ? `${syl}다` : m))
    .replace(/(?:이에요|입니다)/g, "이다")
    .replace(/저는/g, "나는")
    .replace(/제가/g, "내가")
    .replace(/예요/g, "다");

/** Заглушка ИИ: сборка — рассказы слово в слово (корейские — в 한다체); редактор и перевод — пометки; судья — по подсказке. */
function fakeAi(o: { assemble?: (i: AiInput<"assemble">) => AiOutput<"assemble">; judge?: (a: string, b: string) => "A" | "B" | "tie"; edit?: (i: AiInput<"edit">) => AiOutput<"edit"> } = {}): { ai: Pick<AiRouter, "run">; calls: AiStep[] } {
  const calls: AiStep[] = [];
  const run = (async (step: AiStep, input: unknown) => {
    calls.push(step);
    if (step === "assemble") {
      const i = input as AiInput<"assemble">;
      return o.assemble?.(i) ?? { parts: i.stories.map((s) => ({ stories: [s.id], text: i.lang === "ko" ? koPlain(s.text) : s.text, ladder: false })), epigraph: "", subtitle: "" };
    }
    if (step === "edit") {
      const i = input as AiInput<"edit">;
      if (o.edit) return o.edit(i);
      return { text_ru: `Русский текст рассказа номер ${calls.filter((c) => c === "edit").length}: ${i.transcript.length} знаков оригинала.`, title: `Рассказ ${calls.length}`, quote: "", facts: [] };
    }
    if (step === "translate") return { text_ko: `BACK: ${(input as AiInput<"translate">).text_ru}`, title_ko: "", quote_ko: "" };
    if (step === "judge_pairwise") {
      const p = (input as AiInput<"judge">).pairwise!;
      const winner = o.judge?.(p.a, p.b) ?? "tie";
      return { pairwise: { winner, axes: { coherence: winner, order: "tie", voice: winner, repeats: "tie" }, reason: "A живее." } };
    }
    throw new Error(`fakeAi: шаг ${step}`);
  }) as Run;
  return { ai: { run }, calls };
}

const models = { main: "flash-lite", alt: "flash", judge: "gpt" };

describe("персонажи набора: по четыре на kk, ko, en, uk — восемь глав на язык (Л3c, #1335)", () => {
  const personas = listLangPersonas().map((k) => loadLangPersona(k));

  it("у каждого языка сборки четыре персонажа, у каждого — две главы по три рассказа с эталоном фактов", () => {
    for (const lang of ASSEMBLE_LANGS) {
      const own = personas.filter((p) => p.lang === lang);
      expect(own.map((p) => p.key), lang).toHaveLength(4);
      // восемь глав на язык: «Корни» и «Детство» (Л2b-2) и, с Л3c, юность, трудные времена, традиции, слова внукам
      expect(own.flatMap((p) => p.chapters), lang).toHaveLength(8);
      expect(new Set(own.flatMap((p) => p.chapters.map((c) => c.block))).size, lang).toBeGreaterThanOrEqual(5);
      // разные люди: оба пола, разброс по году рождения не меньше десяти лет
      expect(new Set(own.map((p) => p.gender)), lang).toEqual(new Set(["f", "m"]));
      const years = own.map((p) => p.birthYear!);
      expect(Math.max(...years) - Math.min(...years), lang).toBeGreaterThanOrEqual(10);
    }
    for (const p of personas) {
      expect(p.chapters, p.key).toHaveLength(2);
      for (const ch of p.chapters) {
        expect(ch.stories, `${p.key}:${ch.block}`).toHaveLength(3);
        expect(ch.facts.length, `${p.key}:${ch.block}`).toBeGreaterThanOrEqual(8);
        for (const s of ch.stories) expect(s.title && s.question && s.followups.length, `${p.key}:${s.questionId}`).toBeTruthy();
      }
    }
  });

  it("эталон честный: каждый факт есть в словах рассказчика своей главы", () => {
    for (const p of personas) for (const ch of p.chapters) expect(lostEtalon(ch.facts, chapterSource(p, ch).stories.map((s) => s.text).join("\n")), `${p.key}:${ch.block}`).toEqual([]);
  });

  it("ответы — на языке персонажа: ko — хангыль, en — латиница, kk и uk — свои буквы; русского черновика нет", () => {
    const script: Record<string, RegExp> = { ko: /[가-힣]/, en: /^[^Ѐ-ӿ]+$/, kk: /[әғқңөұүһі]/i, uk: /[іїєґ]/i };
    for (const p of personas) for (const ch of p.chapters) for (const s of ch.stories) expect(s.answer, `${p.key}:${s.questionId}`).toMatch(script[p.lang]!);
  });
});

describe("два пути", () => {
  it("глава слово в слово из рассказов проходит проверки своего языка у всех 32 глав (нет ложных тревог)", async () => {
    const { ai } = fakeAi();
    const r = await runLangPaths({ main: ai, judge: ai, models }, {});
    expect(r.chapters).toHaveLength(32);
    for (const c of r.chapters) {
      expect(c.native.status, `${c.persona}:${c.block} — ${c.native.reason}`).toBe("ok");
      expect(c.native.factsLost, `${c.persona}:${c.block}`).toEqual([]);
      expect(c.native.voice, `${c.persona}:${c.block}`).toBeGreaterThanOrEqual(0.9);
    }
  });

  it("на языке рассказа: во вход сборки идёт lang; через русский: редактор → русская сборка без lang → перевод обратно", async () => {
    const seen: (string | undefined)[] = [];
    const { ai, calls } = fakeAi({ assemble: (i) => (seen.push(i.lang), { parts: i.stories.map((s) => ({ stories: [s.id], text: i.lang === "ko" ? koPlain(s.text) : s.text, ladder: false })), epigraph: "", subtitle: "" }) });
    const r = await runLangPaths({ main: ai, judge: ai, models }, { personas: ["sunja-ko"] });
    expect(seen).toEqual(["ko", undefined, "ko", undefined]);
    expect(calls.filter((c) => c === "edit")).toHaveLength(6);
    expect(calls.filter((c) => c === "translate")).toHaveLength(2);
    expect(r.chapters[0]!.viaRu.text.startsWith("BACK: ")).toBe(true);
    // через русский факты эталона не дошли — это и меряем
    expect(r.chapters[0]!.viaRu.factsLost.length).toBeGreaterThan(5);
  });

  it("текст рассказа для главы на языке рассказа — как у сервера: текст редактора, если он на языке рассказчика, иначе сами ответы", () => {
    const p = loadLangPersona("hanna-uk");
    const src = chapterSource(p, p.chapters[0]!);
    const kept = "Народилася я у 1938 році на Полтавщині, в селі Великі Сорочинці, а було нас у сім'ї четверо дітей, я найменша, і хата наша стояла край села.";
    const edit = (text_ru: string) => ({ text_ru, title: "", quote: "", facts: [] });
    const own = nativeSource(src, "uk", [edit(kept), edit("Мама была тихая, а руки у неё были золотые. Вышивала рушники, вставала до восхода солнца."), edit("")]);
    expect(own.stories[0]!.text).toBe(kept);
    // редактор перевёл на русский или не ответил текстом — слова рассказчика
    expect(own.stories[1]!.text).toBe(src.stories[1]!.text);
    expect(own.stories[2]!.text).toBe(src.stories[2]!.text);
    // слова рассказчика для «Голоса» не меняются; редактора нет — источник как есть
    expect(own.stories.map((s) => s.answers)).toEqual(src.stories.map((s) => s.answers));
    expect(nativeSource(src, "uk", null)).toBe(src);
  });

  it("путь через русский есть у всех четырёх языков (Л2b-1: перевод ru → en / uk); нет промпта перевода — пути нет, судью не зовём", async () => {
    for (const lang of ASSEMBLE_LANGS) expect(viaRuAvailable(lang), lang).toEqual({ ok: true, reason: "" });
    // дерево без prompts/translate.<lang>.md — как до Л2b-1
    expect(viaRuAvailable("en", "/nonexistent")).toMatchObject({ ok: false });
    const { ai, calls } = fakeAi();
    const r = await runLangPaths({ main: ai, judge: ai, models }, { personas: ["margaret-en"] });
    expect(calls.filter((c) => c === "edit")).toHaveLength(6);
    expect(calls.filter((c) => c === "judge_pairwise")).toHaveLength(4);
    // Л5b (#1372): ворота — по доле побед всего набора; у одного персонажа (2 главы) — «мало данных»
    expect(r.langs[0]).toMatchObject({ lang: "en", viaRu: { available: true }, pairwise: { wins: 0, ties: 2, losses: 0, unrated: 0 }, gate: "no-data" });
  });

  it("судья: два порядка; выбрал главу на языке рассказа — победа, главу через русский — поражение", async () => {
    const native = fakeAi({ judge: (a) => (a.startsWith("BACK: ") ? "B" : "A") });
    const won = await runLangPaths({ main: native.ai, judge: native.ai, models }, { personas: ["aigerim-kk"] });
    expect(won.langs[0]!.pairwise).toEqual({ wins: 2, ties: 0, losses: 0, unrated: 0 });
    expect(native.calls.filter((c) => c === "judge_pairwise")).toHaveLength(4);
    const via = fakeAi({ judge: (a) => (a.startsWith("BACK: ") ? "A" : "B") });
    const lost = await runLangPaths({ main: via.ai, judge: via.ai, models }, { personas: ["aigerim-kk"] });
    // Л5b (#1372): проигранные главы — замечание; ворота решает доля побед набора (тут 2 главы — «мало данных»)
    expect(lost.langs[0]).toMatchObject({ pairwise: { wins: 0, ties: 0, losses: 2 }, gate: "no-data", gateNote: expect.stringMatching(/через русский на 2 главах/) });
  });

  it("основная модель потеряла факт — ту же главу собирает запасная; исправила — языку рекомендуется она", async () => {
    const drop = (i: AiInput<"assemble">) => ({ parts: i.stories.map((s) => ({ stories: [s.id], text: i.lang ? s.text.replace(/1941/g, "that year") : s.text, ladder: false })), epigraph: "", subtitle: "" });
    const main = fakeAi({ assemble: drop });
    const alt = fakeAi();
    const r = await runLangPaths({ main: main.ai, alt: alt.ai, judge: main.ai, models }, { personas: ["margaret-en"] });
    const roots = r.chapters.find((c) => c.block === "roots")!;
    expect(roots.native.factsLost).toEqual(["1941"]);
    expect(roots.alt).toMatchObject({ status: "ok", factsLost: [] });
    expect(r.chapters.find((c) => c.block === "childhood")!.alt).toBeNull();
    expect(r.langs[0]).toMatchObject({ factsRed: false, model: { advice: "alt", name: "flash", mainLost: 1, altTried: 1, altFixed: 1 }, gate: "no-data" });
    expect(renderLangPaths(r)).toMatch(/🟢 0 потерь у flash \(у flash-lite — 1\)/);
  });

  it("ko: модель оставила окончания рассказчика (해요체) — глава отклонена проверкой стиля, а не принята молча", async () => {
    const keep = (i: AiInput<"assemble">) => ({ parts: i.stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })), epigraph: "", subtitle: "" });
    const { ai } = fakeAi({ assemble: keep });
    const r = await runLangPaths({ main: ai, models }, { personas: ["sunja-ko"] });
    expect(r.chapters.map((c) => c.native.status)).toEqual(["rejected", "rejected"]);
    expect(r.chapters[0]!.native.reason).toMatch(/стиль речи/);
    expect(r.langs[0]).toMatchObject({ native: { assembled: 0, rejected: 2 } });
  });

  it("основная проиграла судье — запасную главу судья смотрит заново", async () => {
    // судья выбирает главу со словом «ALT»; иначе — главу через русский
    const judge = (a: string, b: string) => (a.includes("ALT") ? "A" : b.includes("ALT") ? "B" : a.startsWith("BACK: ") ? "A" : "B");
    const main = fakeAi({ judge });
    const alt = fakeAi({ assemble: (i) => ({ parts: i.stories.map((s, n) => ({ stories: [s.id], text: n === 0 ? s.text.replace("Mum kept", "Mum kept") : s.text, ladder: false })), epigraph: "", subtitle: "" }) });
    const r = await runLangPaths({ main: main.ai, alt: alt.ai, judge: main.ai, models }, { personas: ["walter-en"] });
    for (const c of r.chapters) {
      expect(c.pairwise?.verdict).toBe("via-ru");
      expect(c.alt?.status).toBe("ok");
      expect(c.altPairwise?.verdict).toBe("via-ru");
    }
    expect(r.langs[0]).toMatchObject({ model: { advice: "none", mainLost: 2, altTried: 2, altFixed: 0 }, gate: "no-data", gateNote: expect.stringMatching(/замечание/) });
  });

  it("Л4a: главы считаются по нескольку сразу — результат в порядке набора, сколько бы ни шла каждая", async () => {
    const { ai } = fakeAi();
    const slow: Pick<AiRouter, "run"> = { run: (async (step: AiStep, input: unknown) => (await new Promise((r) => setTimeout(r, step === "edit" ? Math.random() * 3 : 0)), ai.run(step as "edit", input as AiInput<"edit">))) as Run };
    const one = await runLangPaths({ main: ai, models }, { langs: ["uk"], now: () => new Date("2026-12-17T00:00:00Z") });
    const four = await runLangPaths({ main: slow, models }, { langs: ["uk"], concurrency: 4, now: () => new Date("2026-12-17T00:00:00Z") });
    expect(four.chapters.map((c) => `${c.persona}:${c.block}`)).toEqual(one.chapters.map((c) => `${c.persona}:${c.block}`));
    expect(four.chapters).toHaveLength(8);
    expect(four.chapters.map((c) => c.native.factsLost)).toEqual(one.chapters.map((c) => c.native.factsLost));
    expect(four.langs[0]).toMatchObject({ lang: "uk", chapters: 8 });
  });

  it("Л4a: редактор исказил рассказ (год словами → цифры, ответ на уточнение по-русски) — сборка идёт из слов рассказчика, потерь нет", async () => {
    // редактор оставляет рассказ на языке рассказчика, но портит его, как в прогоне 17.12
    const damaging = (i: AiInput<"edit">): AiOutput<"edit"> => {
      const all = [i.transcript, ...(i.followups ?? []).map((f) => f.answer)].join(" ");
      return { text_ru: all.replace("жетпіс екінші жылы", "1972 жылы").replace("У п'ятдесят четвертому", "У 1954-му"), title: "", quote: "", facts: [] };
    };
    const seen: string[] = [];
    const { ai } = fakeAi({ edit: damaging, assemble: (i) => (i.lang && seen.push(i.stories.map((s) => s.text).join("\n")), { parts: i.stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })), epigraph: "", subtitle: "" }) });
    const r = await runLangPaths({ main: ai, models }, { personas: ["qalampyr-kk", "stefania-uk"] });
    const kk = r.chapters.find((c) => c.persona === "qalampyr-kk" && c.block === "hardship")!;
    const uk = r.chapters.find((c) => c.persona === "stefania-uk" && c.block === "hardship")!;
    for (const c of [kk, uk]) {
      expect(c.native.status, c.native.reason).toBe("ok");
      expect(c.native.factsLost).toEqual([]);
      expect(c.editor).toMatchObject({ stories: 3, damaged: 1 });
    }
    expect(kk.editor!.notes.join(" ")).toMatch(/hardship-05: числа появились.*1972/);
    expect(uk.editor!.notes.join(" ")).toMatch(/hardship-03: числа появились.*1954/);
    // модель видела слова рассказчика, а не «1972 жылы»
    expect(seen.join("\n")).toContain("жетпіс екінші жылы");
    expect(seen.join("\n")).not.toContain("1972");
    // рассказы, которые редактор не исказил, остались его текстом (ответ и уточнение одной строкой)
    expect(r.chapters.find((c) => c.persona === "qalampyr-kk" && c.block === "youth")!.editor).toMatchObject({ damaged: 0 });
    expect(r.langs.find((l) => l.lang === "kk")!.editor).toEqual({ stories: 6, damaged: 1 });
    expect(renderLangPaths(r)).toMatch(/Редактор \(шаг edit, общий для обоих путей\):\*\* исказил слова рассказчика — kk 1 из 6 рассказов, uk 1 из 6 рассказов/);
  });

  it("Л4a: потерянный факт помечен шагом — «сборка», если во входе сборки он был", async () => {
    const drop = (i: AiInput<"assemble">) => ({ parts: i.stories.map((s) => ({ stories: [s.id], text: i.lang ? s.text.replace(/1941/g, "that year") : s.text, ladder: false })), epigraph: "", subtitle: "" });
    const { ai } = fakeAi({ assemble: drop });
    const r = await runLangPaths({ main: ai, models }, { personas: ["margaret-en"] });
    expect(r.chapters.find((c) => c.block === "roots")!.lostAt).toEqual(["1941 — сборка"]);
    expect(renderLangPaths(r)).toContain("потеряно: 1941 — сборка");
  });

  it("время вышло — оставшиеся главы в skipped, отчёт об этом говорит", async () => {
    const { ai } = fakeAi();
    const r = await runLangPaths({ main: ai, models }, { personas: ["walter-en"], maxMinutes: -1 });
    expect(r.skipped).toEqual(["walter-en:roots", "walter-en:childhood"]);
    expect(renderLangPaths(r)).toMatch(/Не успели за отведённое время: walter-en:roots/);
  });
});

describe("итог по языку и отчёт", () => {
  // Л5b (#1372): доля побед по всему набору (32 главы) — выше паритета и ниже
  const SET_BETTER = winInterval([...Array<"native">(17).fill("native"), ...Array<"tie">(15).fill("tie")]);
  const SET_WORSE = winInterval([...Array<"via-ru">(20).fill("via-ru"), ...Array<"tie">(12).fill("tie")]);
  const path = (o: Partial<PathResult> = {}): PathResult => ({ status: "ok", reason: "", text: "глава", voice: 0.9, lengthRatio: 1, factsLost: [], attempts: 1, costUsd: 0.01, calls: 1, ...o });
  const chapter = (o: Partial<LangChapterResult> = {}): LangChapterResult => ({ persona: "p", lang: "ko", block: "roots", title: "Корни", stories: 3, factsTotal: 10, native: path(), viaRu: path({ voice: 0.2, factsLost: ["영희"] }), pairwise: { verdict: "native", agreed: true, reason: "", judge: "gpt" }, pairwiseNote: "", alt: null, altPairwise: null, ...o });

  it("проигрыш главы: отклонена, потерян факт или судья выбрал путь через русский", () => {
    expect(nativeLoses(path(), null)).toBe(false);
    expect(nativeLoses(path({ status: "rejected" }), null)).toBe(true);
    expect(nativeLoses(path({ factsLost: ["1941"] }), null)).toBe(true);
    expect(nativeLoses(path(), { verdict: "via-ru", agreed: true, reason: "", judge: "" })).toBe(true);
    expect(nativeLoses(path(), { verdict: "tie", agreed: false, reason: "", judge: "" })).toBe(false);
  });

  it("🔴 по фактам — только у главы на языке рассказа; путь через русский — числом, без 🔴", () => {
    const clean = summarizeLang("ko", [chapter(), chapter({ block: "childhood" })], models, SET_BETTER);
    expect(clean).toMatchObject({ factsRed: false, gate: "pass", pairwise: { wins: 2 }, model: { advice: "main", name: "flash-lite" }, viaRu: { factsLost: 2 } });
    const red = summarizeLang("ko", [chapter({ native: path({ factsLost: ["1939"] }), alt: path({ factsLost: ["1939"] }) }), chapter()], models, SET_BETTER);
    expect(red).toMatchObject({ factsRed: true, gate: "fail", model: { advice: "none" } });
    const report = { schema: LANG_PATHS_SCHEMA, generatedAt: "2026-12-16T00:00:00.000Z", commit: null, mock: false, flag: "book_any_lang" as const, models, costNote: "", chapters: [], skipped: [] };
    expect(renderLangPaths({ ...report, langs: [clean] })).not.toContain("🔴");
    expect(renderLangPaths({ ...report, langs: [red] })).toMatch(/🔴 потеряно 1 из 20/);
  });

  it("основная проиграла судье: запасная «исправила» только если судья больше не выбирает путь через русский", () => {
    const lostToJudge = { verdict: "via-ru" as const, agreed: true, reason: "", judge: "gpt" };
    const stillLoses = summarizeLang("uk", [chapter({ lang: "uk", pairwise: lostToJudge, alt: path(), altPairwise: lostToJudge }), chapter({ lang: "uk" })], models, SET_BETTER);
    // Л5b (#1372, решение Данила 17.12): одна проигранная судье глава язык не закрывает — замечание; ворота — по сумме
    expect(stillLoses).toMatchObject({ model: { advice: "none", mainLost: 1, altTried: 1, altFixed: 0 }, pairwise: { wins: 1, losses: 1 }, gate: "pass", gateNote: expect.stringMatching(/на 1 главе — замечание/) });
    // та же глава, но набор целиком хуже паритета (нижняя граница < 50 %) — ворота закрыты
    expect(summarizeLang("uk", [chapter({ lang: "uk", pairwise: lostToJudge, alt: path(), altPairwise: lostToJudge }), chapter({ lang: "uk" })], models, SET_WORSE)).toMatchObject({ gate: "fail", gateReason: expect.stringMatching(/нижняя граница ниже 50 %/) });
    const wins = summarizeLang("uk", [chapter({ lang: "uk", pairwise: lostToJudge, alt: path(), altPairwise: { ...lostToJudge, verdict: "native" } }), chapter({ lang: "uk" })], models, SET_BETTER);
    expect(wins).toMatchObject({ model: { advice: "alt", name: "flash", altFixed: 1 }, pairwise: { wins: 2, losses: 0 }, gate: "pass" });
    // судья запасную главу не оценил — исправленной её не считаем
    expect(summarizeLang("uk", [chapter({ lang: "uk", pairwise: lostToJudge, alt: path() })], models).model).toMatchObject({ advice: "none", altFixed: 0 });
  });

  it("сбой ИИ на всех главах — «нет данных», а не отказ языку", () => {
    const failed = path({ status: "ai-failed", text: "", voice: null, calls: 0 });
    expect(summarizeLang("uk", [chapter({ lang: "uk", native: failed, viaRu: path({ status: "unavailable", text: "", calls: 0 }), pairwise: null })], models)).toMatchObject({ gate: "no-data", model: { advice: "no-data" }, factsRed: false });
  });

  it("Л4a (#1335): доля побед с 95 % интервалом, как у ОТК; меньше 12 глав — «мало данных»", () => {
    expect(PAIRWISE_MIN_CHAPTERS).toBe(12);
    const few = winInterval(["native", "native", "native", "native", "native", "tie", "tie", "tie"]);
    expect(few).toMatchObject({ n: 8, verdict: "insufficient" });
    expect(few.share).toBeCloseTo(0.8125, 4);
    expect(few.lo).toBeLessThan(few.share);
    expect(few.hi).toBeGreaterThan(few.share);
    // весь набор: 32 главы, 17 побед и 15 ничьих — интервал выше паритета 0,5 → «лучше»
    const all = winInterval([...Array<"native">(17).fill("native"), ...Array<"tie">(15).fill("tie")]);
    expect(all).toMatchObject({ n: 32, verdict: "better" });
    expect(all.lo).toBeGreaterThan(0.5);
    // поражений столько же, сколько побед — не «лучше»
    expect(winInterval([...Array<"native">(8).fill("native"), ...Array<"via-ru">(8).fill("via-ru")]).verdict).toBe("not_worse");
    expect(winInterval([...Array<"via-ru">(14).fill("via-ru"), "native", "native"]).verdict).toBe("worse");
    const s = summarizeLang("ko", [chapter(), chapter({ block: "childhood" })], models);
    expect(s.interval).toMatchObject({ n: 2, share: 1, verdict: "insufficient" });
    const report = { schema: LANG_PATHS_SCHEMA, generatedAt: "2026-12-17T00:00:00.000Z", commit: null, mock: false, flag: "book_any_lang" as const, models, costNote: "", chapters: [], skipped: [], langs: [s], overall: all };
    const md = renderLangPaths(report);
    expect(md).toMatch(/100 % \[100–100 %\] · мало данных \(2 < 12\)/);
    expect(md).toMatch(/Весь набор \(32 глав с ответом судьи\):\*\* доля побед главы на языке рассказа — 77 % \[\d+–\d+ %\] · лучше/);
  });

  it("JSON стабильной схемы: карточка ворот читает его без изменений", async () => {
    const { ai } = fakeAi();
    const r = await runLangPaths({ main: ai, judge: ai, models }, { personas: ["bolat-kk"], now: () => new Date("2026-12-16T12:00:00Z"), commit: "abc" });
    const back = parseLangPathsReport(JSON.parse(JSON.stringify(r)));
    expect(back).toEqual(r);
    // Л4a: поля только добавлены в конец (overall, mixed; interval, editor; editor, lostAt) — прежние на месте и в прежнем порядке
    expect(Object.keys(r)).toEqual(["schema", "generatedAt", "commit", "mock", "flag", "models", "costNote", "langs", "chapters", "skipped", "overall", "mixed"]);
    expect(Object.keys(r.langs[0]!)).toEqual(["lang", "chapters", "pairwise", "native", "viaRu", "factsRed", "model", "costUsd", "gate", "interval", "editor", "gateReason", "gateNote"]);
    expect(Object.keys(r.chapters[0]!)).toEqual(["persona", "lang", "block", "title", "stories", "factsTotal", "native", "viaRu", "pairwise", "pairwiseNote", "alt", "altPairwise", "editor", "lostAt"]);
    // отчёт до Л4a (без новых полей) читается, как раньше
    const old = JSON.parse(JSON.stringify(r)) as Record<string, unknown>;
    delete old.overall;
    delete old.mixed;
    expect(parseLangPathsReport(old)).toMatchObject({ schema: "lang-paths/v1", skipped: [] });
    expect(r).toMatchObject({ schema: "lang-paths/v1", flag: "book_any_lang", generatedAt: "2026-12-16T12:00:00.000Z", commit: "abc" });
    expect(parseLangPathsReport({ schema: "lang-paths/v0", langs: [], chapters: [] })).toBeNull();
  });

  it("отчёт для карточки ворот Л2e — её формат LangReport v1, и её же разбор его принимает", async () => {
    const { ai } = fakeAi({ judge: (a) => (a.startsWith("BACK: ") ? "B" : "A") });
    const r = await runLangPaths({ main: ai, judge: ai, models }, { personas: ["bolat-kk", "sunja-ko"], now: () => new Date("2026-12-16T12:00:00Z"), commit: "abc" });
    const gate = langGateReport(r);
    // Л5b (#1372): + доля побед по всему набору — по ней ворота карточки
    expect(gate).toEqual({ version: 1, at: "2026-12-16T12:00:00.000Z", sha: "abc", langs: { kk: { wins: 2, ties: 0, losses: 0, factsRed: 0, chapters: 2 }, ko: { wins: 2, ties: 0, losses: 0, factsRed: 0, chapters: 2 } }, overall: { n: 4, share: 1, lo: 1, hi: 1 } });
    expect(parseLangReport(JSON.parse(JSON.stringify(gate)))).toEqual(gate);
    // потерян факт у главы на языке рассказа — factsRed > 0
    const red = { ...r, langs: r.langs.map((l) => ({ ...l, factsRed: l.lang === "ko" })), chapters: r.chapters.map((c) => (c.lang === "ko" && c.block === "roots" ? { ...c, native: { ...c.native, factsLost: ["1939", "의성"] } } : c)) };
    expect(langGateReport(red).langs.ko).toMatchObject({ factsRed: 2 });
  });
});

describe("Л4a (#1335): смешанная речь ru + kk — куда уходит глава и что с «Голосом»", () => {
  const p = loadLangPersona("dana-mix", LANG_MIXED_DIR);
  /** Редактор-эхо: рассказ как сказан — ответ и ответы на уточнения одним текстом */
  const echo = (i: AiInput<"edit">): AiOutput<"edit"> => ({ text_ru: [i.transcript, ...(i.followups ?? []).map((f) => f.answer)].join(" "), title: "", quote: "", facts: [] });

  it("персонаж лежит отдельно: в 32 главы набора и в ворота языков не входит; эталон честный", () => {
    expect(listLangPersonas(LANG_MIXED_DIR)).toEqual(["dana-mix"]);
    expect(listLangPersonas()).not.toContain("dana-mix");
    expect(p.chapters.map((c) => c.block)).toEqual(["childhood", "youth"]);
    for (const ch of p.chapters) {
      expect(ch.stories).toHaveLength(3);
      expect(lostEtalon(ch.facts, chapterSource(p, ch).stories.map((s) => s.text).join("\n")), ch.block).toEqual([]);
    }
    // в обеих главах есть и казахские, и русские слова
    for (const ch of p.chapters) expect(ch.stories.map((s) => s.answer).join(" "), ch.block).toMatch(/[әғқңөұүһі]/i);
    expect(p.chapters[0]!.stories.map((s) => `${s.answer} ${s.followups.map((f) => f.answer).join(" ")}`).join(" ")).toMatch(/короче|честное слово|вообще/);
  });

  it("«Детство» (в основном казахское) — глава на казахском из слов рассказчицы; «Юность» (в основном русская) — русская глава", async () => {
    const { ai, calls } = fakeAi({ edit: echo });
    const r = await runLangPaths({ main: ai, models }, { personas: ["aigerim-kk"], mixed: ["dana-mix"] });
    expect(r.mixed).toHaveLength(2);
    const [child, youth] = r.mixed!;
    expect(child).toMatchObject({ persona: "dana-mix", block: "childhood", origin: "kk", status: "ok", factsLost: [], factsTotal: 14 });
    expect(child!.share.kk).toBeGreaterThanOrEqual(0.4);
    expect(youth).toMatchObject({ block: "youth", origin: "ru", status: "ok", factsLost: [] });
    expect(youth!.share.kk).toBeLessThan(0.4);
    expect(youth!.share.ru).toBeGreaterThan(youth!.share.kk);
    for (const m of r.mixed!) expect(m.voice, m.block).toBeGreaterThanOrEqual(0.9);
    // у смешанных глав пути через русский и судьи нет: редактор и сборка
    expect(calls.filter((c) => c === "judge_pairwise")).toHaveLength(0);
    // в ворота языков не входит
    expect(r.chapters.every((c) => c.persona !== "dana-mix")).toBe(true);
    expect(r.langs.map((l) => [l.lang, l.chapters])).toEqual([["kk", 2]]);
    const md = renderLangPaths({ ...r, mock: false });
    expect(md).toMatch(/\*\*Смешанная речь \(ru \+ kk\)\*\*/);
    expect(md).toMatch(/dana-mix · Детство \| \d+ % \/ \d+ % \| на языке рассказа \(kk\) \| собрана/);
    expect(md).toMatch(/dana-mix · Юность и учёба \| \d+ % \/ \d+ % \| русская глава \(через редактора\) \| собрана/);
  });

  it("потеря у смешанной речи помечена шагом: русская глава — «редактор» или «сборка», ⚠️ (не ворота); глава на языке рассказа — 🔴", async () => {
    // редактор русской главы пишет год цифрами — как в живом прогоне 17.12
    const digits = (i: AiInput<"edit">): AiOutput<"edit"> => ({ ...echo(i), text_ru: echo(i).text_ru.replace("В семьдесят пятом", "В 1975 году") });
    const { ai } = fakeAi({ edit: digits });
    const r = await runLangPaths({ main: ai, models }, { personas: ["aigerim-kk"], mixed: ["dana-mix"] });
    const youth = r.mixed!.find((m) => m.block === "youth")!;
    expect(youth).toMatchObject({ origin: "ru", factsLost: ["семьдесят пятом"], lostAt: ["семьдесят пятом — редактор"] });
    expect(renderLangPaths({ ...r, mock: false })).toContain("⚠️ русский путь, потеряно: семьдесят пятом — редактор");
    // глава на языке рассказа теряет факт при сборке — красным, как у ворот
    const drop = (i: AiInput<"assemble">) => ({ parts: i.stories.map((s) => ({ stories: [s.id], text: i.lang ? s.text.replace("Сәуле", "құрбым") : s.text, ladder: false })), epigraph: "", subtitle: "" });
    const lossy = await runLangPaths({ main: fakeAi({ edit: echo, assemble: drop }).ai, models }, { personas: ["aigerim-kk"], mixed: ["dana-mix"] });
    expect(lossy.mixed!.find((m) => m.block === "childhood")).toMatchObject({ origin: "kk", factsLost: ["Сәуле"], lostAt: ["Сәуле — сборка"] });
    expect(renderLangPaths({ ...lossy, mock: false })).toContain("🔴 потеряно: Сәуле — сборка");
  });

  it("набор целиком гоняет смешанную речь сам; по одному языку или персонажу — нет", async () => {
    const { ai } = fakeAi({ edit: echo });
    expect((await runLangPaths({ main: ai, models }, { personas: ["aigerim-kk"] })).mixed).toEqual([]);
    expect((await runLangPaths({ main: ai, models }, { langs: ["en"] })).mixed).toEqual([]);
    expect((await runLangPaths({ main: ai, models }, { langs: ["en"], mixed: ["dana-mix"] })).mixed).toHaveLength(2);
  });
});

describe("Л4a: примеры в промптах не подсказывают эталон набора", () => {
  // Эталон «0 потерь» — факты персонажей. Если пример в prompts/edit*.md или assemble*.md дословно повторяет факт
  // персонажа, eval меряет подсказку, а не правило. Ниже — совпадения, которые уже были в промптах до Л4a (примеры
  // Л2b-2 писались по первым персонажам; заменить — отдельной задачей): список можно только сокращать.
  const KNOWN = [
    "assemble.en.md: Harold Whitaker (margaret-en)",
    "assemble.en.md: forty-one (elena-en)",
    "assemble.kk.md: Тоғыз жас (bolat-kk)",
    "assemble.kk.md: Қырық бірінші (aigerim-kk)",
    "assemble.kk.md: қырық бірінші жылы (qalampyr-kk)",
    "assemble.ko.md: 열두 살 (sunja-ko)",
    "assemble.uk.md: Полтавщин (hanna-uk)",
    "assemble.uk.md: Четверо (hanna-uk)",
    "assemble.uk.md: сорок першому (hanna-uk)",
    "assemble.uk.md: тридцять третьому (petro-uk)",
    "assemble.uk.md: четверо (hanna-uk)",
    "assemble.uk.md: четверо (petro-uk)",
  ];

  it("новых совпадений «пример промпта = факт эталона» нет (факт из двух слов или от семи букв)", () => {
    const prompts = readdirSync("prompts").filter((f) => /^(edit|assemble)/.test(f)).map((f) => [f, readFileSync(`prompts/${f}`, "utf8").toLowerCase()] as const);
    const personas = [...listLangPersonas().map((k) => loadLangPersona(k)), ...listLangPersonas(LANG_MIXED_DIR).map((k) => loadLangPersona(k, LANG_MIXED_DIR))];
    const found = new Set<string>();
    for (const p of personas) for (const ch of p.chapters) for (const f of ch.facts) if (f.includes(" ") || f.length >= 7) for (const [name, text] of prompts) if (text.includes(f.toLowerCase())) found.add(`${name}: ${f} (${p.key})`);
    expect([...found].sort()).toEqual([...KNOWN].sort());
  });
});
