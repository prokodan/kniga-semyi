// Л2e (#1306): «Языки» — клетки матрицы, лестница, ворота, безопасные решения, сигналы, награда.
import { describe, expect, it } from "vitest";
import baselineReport from "@/eval/baseline/langs-two-ways.json";
import {
  LANG_RU,
  LANGS,
  LAYERS,
  agreeing,
  canMove,
  candidatesOf,
  cellOf,
  evalGate,
  isSafe,
  langOfFindingPair,
  layerApplies,
  layerOfComponent,
  nextStage,
  parseLangReport,
  pilotFrom,
  pilotGate,
  signalsFrom,
  pilotPublic,
  prevStage,
  rewardLabel,
  rewardSessions,
  reviewersGate,
  settleOf,
} from "./model";

const base = { applies: true, pending: 0, findings: 0, reviewed: 0, stage: null, gateOk: false } as const;

describe("клетка матрицы", () => {
  it("порядок: находки → на проверке → Включить → готово → не начато", () => {
    expect(cellOf({ ...base, findings: 3, pending: 12 }).label).toBe("находок 3");
    expect(cellOf({ ...base, pending: 12, reviewed: 4 }).label).toBe("на проверке 12");
    expect(cellOf({ ...base, stage: "pilot", gateOk: true }).label).toBe("Включить");
    expect(cellOf({ ...base, stage: "eval", gateOk: true }).label).toBe("можно: носители");
    expect(cellOf({ ...base, stage: "on" }).label).toBe("готово ✓");
    expect(cellOf({ ...base, stage: "eval" }).label).toBe("этап: проверки");
    expect(cellOf({ ...base, reviewed: 5 }).label).toBe("готово ✓");
    expect(cellOf(base).label).toBe("не начато");
    expect(cellOf({ ...base, applies: false, findings: 2 }).kind).toBe("na");
  });

  it("ТР4: шестой язык tr — в матрице, слои применимы, нет отчёта eval — «ждём», а не падение", () => {
    expect([...LANGS]).toEqual(["ru", "kk", "ko", "en", "uk", "tr"]);
    expect(LANG_RU.tr).toBe("Турецкий");
    for (const l of LAYERS) expect(layerApplies("tr", l)).toBe(true);
    const r = parseLangReport({ version: 1, at: "2026-12-19", langs: { kk: { wins: 4, ties: 0, losses: 0, factsRed: 0, chapters: 4 }, tr: { wins: "?" } } });
    expect(r?.langs.tr).toBeUndefined();
    expect(evalGate(r?.langs.tr, r?.overall)).toMatchObject({ state: "wait" });
    expect(langOfFindingPair("ru-tr")).toBe("tr");
  });

  it("книга ru → ru и «на языке рассказа» для ru — неприменимы", () => {
    expect(layerApplies("ru", "book")).toBe(false);
    expect(layerApplies("ru", "story_book")).toBe(false);
    expect(layerApplies("ru", "ui")).toBe(true);
    expect(layerApplies("ko", "story_book")).toBe(true);
  });
});

describe("лестница языка", () => {
  it("только следующая ступень или откат", () => {
    expect(nextStage("off")).toBe("eval");
    expect(nextStage("on")).toBeNull();
    expect(prevStage("off")).toBeNull();
    expect(prevStage("on")).toBe("pilot");
    expect(canMove("off", "eval")).toBe(true);
    expect(canMove("off", "pilot")).toBe(false);
    expect(canMove("pilot", "on")).toBe(true);
    expect(canMove("on", "off")).toBe(true);
    expect(canMove("eval", "eval")).toBe(false);
  });
});

describe("ворота «Книга · <язык>»", () => {
  it("отчёт Л2b-2: версия 1, чужое и битое — отбрасываем", () => {
    const r = parseLangReport({ version: 1, at: "2026-12-16", langs: { ko: { wins: 5, ties: 1, losses: 2, factsRed: 0, chapters: 8 }, xx: {}, en: { wins: "5" } } });
    expect(r?.langs).toEqual({ ko: { wins: 5, ties: 1, losses: 2, factsRed: 0, chapters: 8 } });
    expect(parseLangReport({ version: 2, at: "x", langs: {} })).toBeNull();
    expect(parseLangReport(null)).toBeNull();
  });

  // Л5b (#1372, решение Данила 17.12): то же правило, что в комментарии eval — по сумме: 0 потерь фактов на языке рассказа
  // и доля побед по всему набору с нижней границей 95 % интервала ≥ 50 %; отдельная проигранная глава — замечание
  it("eval: 🔴 по фактам или набор ниже паритета — красное; глава-поражение — замечание; нет отчёта — ждём", () => {
    const better = { n: 32, share: 0.73, lo: 0.64, hi: 0.83 };
    const worse = { n: 32, share: 0.45, lo: 0.36, hi: 0.55 };
    expect(evalGate(null).state).toBe("wait");
    expect(evalGate({ wins: 5, ties: 0, losses: 1, factsRed: 1, chapters: 6 }, better).state).toBe("red");
    expect(evalGate({ wins: 3, ties: 4, losses: 1, factsRed: 0, chapters: 8 }, better)).toEqual({ state: "ok", line: expect.stringMatching(/по набору 73 % \[64–83 %\] · ⚠️ судья выбрал путь через русский на 1 главе — замечание/) });
    expect(evalGate({ wins: 1, ties: 0, losses: 3, factsRed: 0, chapters: 4 }, better).state).toBe("ok");
    expect(evalGate({ wins: 3, ties: 1, losses: 3, factsRed: 0, chapters: 7 }, worse).state).toBe("red");
    // доли по набору в отчёте нет (отчёт до Л5b) или мало глав — «мало данных», не красное
    expect(evalGate({ wins: 3, ties: 1, losses: 3, factsRed: 0, chapters: 7 }).state).toBe("few");
    expect(evalGate({ wins: 3, ties: 1, losses: 3, factsRed: 0, chapters: 7 }, { n: 8, share: 0.8, lo: 0.6, hi: 0.95 }).state).toBe("few");
  });

  it("снимок в репозитории: доля побед по набору прочитана, все пять языков зелёные (ТР4: с tr)", () => {
    const r = parseLangReport(baselineReport);
    expect(r?.overall).toMatchObject({ n: 40 });
    for (const l of ["kk", "ko", "en", "uk", "tr"] as const) expect(evalGate(r?.langs[l], r?.overall).state).toBe("ok");
  });

  it("носители: меньше 3 сравнений — мало данных", () => {
    expect(reviewersGate({ wins: 0, total: 0 }).state).toBe("wait");
    expect(reviewersGate({ wins: 2, total: 2 }).state).toBe("few");
    expect(reviewersGate({ wins: 2, total: 3 }).state).toBe("ok");
    expect(reviewersGate({ wins: 1, total: 4 }).state).toBe("red");
  });

  it("пилот: меньше 5 семей — «мало данных» и никаких чисел наружу", () => {
    const few = { families: 3, chapters: 5, editedShare: 0.1, up: 3, down: 0 };
    expect(pilotGate(few)).toEqual({ state: "few", line: "мало данных (меньше 5 семей)" });
    expect(pilotPublic(few)).toBeNull();
    expect(pilotGate({ families: 6, chapters: 9, editedShare: 0.12, up: 5, down: 1 }).state).toBe("ok");
    expect(pilotGate({ families: 6, chapters: 9, editedShare: 0.5, up: 5, down: 1 }).state).toBe("red");
    expect(pilotGate({ families: 6, chapters: 9, editedShare: 0.1, up: 1, down: 4 }).state).toBe("red");
    expect(pilotGate(null).state).toBe("wait");
  });

  it("пилот на живых данных (Л4d, #1312): семьи по ключу, доля правок — среднее по главам; 👍 / 👎 не собираем", () => {
    expect(pilotFrom([])).toBeNull();
    const rows = [
      { family: "f1", paragraphs: 10, edited: 1 },
      { family: "f1", paragraphs: 4, edited: 2 },
      { family: "f2", paragraphs: 5, edited: 0 },
      { family: "f3", paragraphs: 0, edited: 0 },
    ];
    const p = pilotFrom(rows)!;
    expect(p).toEqual({ families: 2, chapters: 3, editedShare: 0.2, up: null, down: null });
    const g = pilotGate({ ...p, families: 5 });
    expect(g.state).toBe("ok");
    expect(g.line).toContain("оценок пока не собираем");
    // в строке ворот — только агрегаты, без ключей семей
    expect(g.line).not.toMatch(/f1|f2/);
  });

  it("сигналы прода по языку (Л4d, #1311): доли от 20 событий, топ пропусков по id вопроса, правки имён по языку семьи", () => {
    const many = (n: number, id: string) => Array.from({ length: n }, (_, i) => `${id}-${i}`);
    const rows = {
      sessions: [
        { family: "a", lang: "ko", skipped: ["roots-01", "roots-01", "roots-01", "roots-01", "roots-01"], answered: [...many(20, "x"), "roots-01"], reasks: 4 },
        { family: "b", lang: "en", skipped: [], answered: ["childhood-01"], reasks: 0 },
      ],
      familyLang: new Map([
        ["a", "ko"],
        ["b", "en"],
      ]),
      events: [...Array.from({ length: 15 }, () => ({ family: "a", outcome: "browser" })), ...Array.from({ length: 10 }, () => ({ family: "a", outcome: "synth" })), { family: "z", outcome: "browser" }],
      spellings: ["a", "a", "a", "b", "z"],
    };
    const [ko, en, ru] = signalsFrom(rows, ["ko", "en", "ru"]);
    expect(ko).toMatchObject({ lang: "ko", skipShare: 0.192, reaskShare: 0.19, browserShare: 0.6, nameEdits: 3 });
    expect(ko!.top).toEqual([{ ref: "roots-01", share: 0.83 }]);
    expect(en).toMatchObject({ skipShare: null, reaskShare: null, browserShare: null, nameEdits: 1 });
    // семья без сессии — ru; одна правка и одно событие — доли нет (меньше 20)
    expect(ru).toMatchObject({ skipShare: null, browserShare: null, nameEdits: 1 });
    const c = candidatesOf(ko!);
    expect(c.map((x) => x.task).sort()).toEqual(["asr", "book", "dialog", "phrases"]);
    expect(c.find((x) => x.task === "dialog")!.why).toContain("roots-01 83 %");
  });
});

describe("«Решения»", () => {
  const ev = (link: string, after: string) => ({ link_id: link, after, kind: "edit" });
  it("согласные носители — разные ссылки с одной правкой", () => {
    expect(agreeing({ component: "phrase_text", evidence: [ev("a", "Привет"), ev("b", " привет "), ev("a", "Привет")] })).toBe(2);
    expect(agreeing({ component: "phrase_text", evidence: [ev("a", "x"), ev("b", "y")] })).toBe(1);
    expect(agreeing({ component: "voice", evidence: [ev("a", ""), ev("b", "")] })).toBe(2);
  });

  it("безопасная: текст / голос, ≥ 2 согласных и зелёный eval; промпт — никогда", () => {
    const two = [ev("a", "x"), ev("b", "x")];
    expect(isSafe({ component: "ui_string", evidence: two }, true)).toBe(true);
    expect(isSafe({ component: "ui_string", evidence: two }, false)).toBe(false);
    expect(isSafe({ component: "prompt", evidence: two }, true)).toBe(false);
    expect(isSafe({ component: "phrase_text", evidence: [ev("a", "x")] }, true)).toBe(false);
  });

  it("язык и слой находки", () => {
    expect(langOfFindingPair("ru-en")).toBe("en");
    expect(langOfFindingPair("kk-ru")).toBe("kk");
    expect(langOfFindingPair("ru-ru")).toBe("ru");
    expect(langOfFindingPair("x")).toBeNull();
    expect(layerOfComponent("voice")).toBe("voice");
    expect(layerOfComponent("prompt")).toBe("book");
    expect(layerOfComponent("bank")).toBeNull();
  });

  it("PR правки промпта: зелёное — слить, красное — вернуть, идёт — ждать", () => {
    expect(settleOf({ ok: true })).toEqual({ kind: "merge" });
    expect(settleOf({ ok: false, reason: "Проверка ci не зелёная (failure)." }).kind).toBe("return");
    expect(settleOf({ ok: false, reason: "eval 🔴: факты" }).kind).toBe("return");
    expect(settleOf({ ok: false, reason: "Проверка e2e ещё идёт." }).kind).toBe("wait");
    expect(settleOf({ ok: false, reason: "PR ещё не открыт." }).kind).toBe("wait");
  });
});

describe("сигналы прода и награда", () => {
  it("выше порога — кандидат; нет данных — ничего", () => {
    expect(candidatesOf({ lang: "ko", skipShare: 0.2, reaskShare: 0.05, browserShare: null, nameEdits: 4 }).map((c) => c.task)).toEqual(["dialog", "book"]);
    expect(candidatesOf({ lang: "en", skipShare: null, reaskShare: null, browserShare: null, nameEdits: null })).toEqual([]);
  });

  it("за 3 принятые сессии с прошлой полной — 100 %", () => {
    expect(rewardSessions(0)).toBe(1);
    expect(rewardSessions(2)).toBe(3);
    expect(rewardLabel(1)).toMatch(/−50/);
    expect(rewardLabel(3)).toMatch(/100/);
  });
});
