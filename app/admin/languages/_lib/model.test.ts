// Л2e (#1306): «Языки» — клетки матрицы, лестница, ворота, безопасные решения, сигналы, награда.
import { describe, expect, it } from "vitest";
import {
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
  pilotGate,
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
    expect(cellOf({ ...base, stage: "eval" }).label).toBe("ступень: eval");
    expect(cellOf({ ...base, reviewed: 5 }).label).toBe("готово ✓");
    expect(cellOf(base).label).toBe("не начато");
    expect(cellOf({ ...base, applies: false, findings: 2 }).kind).toBe("na");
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

  it("eval: 🔴 по фактам или проигрыш — красное; нет отчёта — ждём", () => {
    expect(evalGate(null).state).toBe("wait");
    expect(evalGate({ wins: 5, ties: 0, losses: 1, factsRed: 1, chapters: 6 }).state).toBe("red");
    expect(evalGate({ wins: 1, ties: 0, losses: 3, factsRed: 0, chapters: 4 }).state).toBe("red");
    expect(evalGate({ wins: 3, ties: 1, losses: 3, factsRed: 0, chapters: 7 }).state).toBe("ok");
  });

  it("носители: меньше 3 сравнений — мало данных", () => {
    expect(reviewersGate({ wins: 0, total: 0 }).state).toBe("wait");
    expect(reviewersGate({ wins: 2, total: 2 }).state).toBe("few");
    expect(reviewersGate({ wins: 2, total: 3 }).state).toBe("ok");
    expect(reviewersGate({ wins: 1, total: 4 }).state).toBe("red");
  });

  it("пилот: меньше 5 семей — «мало данных» и никаких чисел наружу", () => {
    const few = { families: 3, editedShare: 0.1, up: 3, down: 0 };
    expect(pilotGate(few)).toEqual({ state: "few", line: "мало данных (меньше 5 семей)" });
    expect(pilotPublic(few)).toBeNull();
    expect(pilotGate({ families: 6, editedShare: 0.12, up: 5, down: 1 }).state).toBe("ok");
    expect(pilotGate({ families: 6, editedShare: 0.5, up: 5, down: 1 }).state).toBe("red");
    expect(pilotGate(null).state).toBe("wait");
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
