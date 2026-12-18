import { describe, expect, it } from "vitest";
import { LIFE_BLOCKS } from "@/lib/types";
import { QUESTIONS } from "@/content/questions/bank";
import snapshot from "./bank-v0.snapshot.json";
import { GENERAL_QUESTIONS } from "./general/questions";
import { CULTURE_PACKS, applyPacks, resolveBank } from "./index";
import type { CulturePack, PackQuestion } from "./types";

const pick = (qs: { id: string; block: string; ru: string; ko: string; minimum: string[] }[]) =>
  qs.map(({ id, block, ru, ko, minimum }) => ({ id, block, ru, ko, minimum }));

describe("resolveBank: general + koryo = сегодняшний банк (#230)", () => {
  it("id, порядок, ru, ko, minimum — как в банке V0 до v2 (снимок)", () => {
    expect(pick(resolveBank(["general", "koryo"], "ru"))).toEqual(snapshot);
  });

  it("QUESTIONS (то, что слышат семьи) = снимок V0", () => {
    expect(pick(QUESTIONS)).toEqual(snapshot);
  });

  it("корё мар в рассказе ведёт себя как ru; general добавляется сам; повтор слоя не меняет банк", () => {
    const base = pick(resolveBank(["general", "koryo"], "ru"));
    expect(pick(resolveBank(["general", "koryo"], "koryo"))).toEqual(base);
    expect(pick(resolveBank(["koryo"], "ru"))).toEqual(base);
    expect(pick(resolveBank(["general", "koryo", "koryo"], "ru"))).toEqual(base);
  });

  it("неизвестный слой пропускается (семья с пакетом, которого ещё нет в коде)", () => {
    expect(pick(resolveBank(["general", "nope", "koryo"], "ru"))).toEqual(snapshot);
  });

  it("только general — 40 вопросов без реалий корё-сарам", () => {
    const g = resolveBank(["general"], "ru");
    expect(g.map((q) => q.id)).toEqual(snapshot.map((q) => q.id));
    expect(g.map((q) => q.ru).join(" ")).not.toMatch(/корё|корейск|чимчи|кукси|асянди|1937/i);
  });

  it("нет текста для языка рассказа → ошибка (слой без kk)", () => {
    // Л8d (A-19): у koryo тексты kk есть — механизм проверяем слоем-заглушкой без kk
    const noKk = { id: "nokk", title: "Без kk", ops: [{ op: "reword", id: "traditions-01", text: { ru: "Блюда?", ko: "음식요?" } }] } as unknown as CulturePack;
    expect(() => resolveBank(["general", "nokk"], "kk", { nokk: noKk })).toThrow(/нет текста «kk»/);
    expect(resolveBank(["general", "koryo"], "kk")).toHaveLength(40);
  });
});

describe("пакеты: целостность", () => {
  it("general: id уникальны, вида <block>-NN, все блоки, ru и ko у каждого", () => {
    const ids = GENERAL_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of GENERAL_QUESTIONS) {
      expect(q.id).toMatch(new RegExp(`^${q.block}-\\d{2}$`));
      expect(q.text.ru.length, q.id).toBeGreaterThan(10);
      expect(q.text.ko?.length ?? 0, q.id).toBeGreaterThan(5);
    }
    for (const b of LIFE_BLOCKS) expect(GENERAL_QUESTIONS.some((q) => q.block === b), b).toBe(true);
  });

  it("у каждого слоя операции ссылаются на существующие вопросы (applyPacks не бросает)", () => {
    for (const pack of Object.values(CULTURE_PACKS)) expect(() => applyPacks(GENERAL_QUESTIONS, [pack]), pack.id).not.toThrow();
  });

  it("трудные темы слоёв — только в hardship", () => {
    for (const pack of Object.values(CULTURE_PACKS))
      for (const s of pack.sensitive ?? []) for (const id of s.questionIds ?? []) expect(id, pack.id).toMatch(/^hardship-/);
  });
});

describe("applyPacks: операции и правило конфликта", () => {
  const q = (id: string, ru: string): PackQuestion => ({ id, block: "roots", text: { ru, ko: `${ru}-ko` }, minimum: ["кто"] });
  const base = [q("roots-01", "A"), q("roots-02", "B"), q("roots-03", "C")];
  const layer = (id: string, ops: CulturePack["ops"]): CulturePack => ({ id, title: id, ops });

  it("add — сразу после якоря, несколько add к одному якорю — по порядку", () => {
    const out = applyPacks(base, [
      layer("x", [{ op: "add", after: "roots-01", question: q("roots-11", "X1") }]),
      layer("y", [{ op: "add", after: "roots-01", question: q("roots-12", "Y1") }]),
    ]);
    expect(out.map((x) => x.id)).toEqual(["roots-01", "roots-11", "roots-12", "roots-02", "roots-03"]);
  });

  it("reword, minimum+, hide", () => {
    const out = applyPacks(base, [
      layer("x", [
        { op: "reword", id: "roots-02", text: { ru: "B2" } },
        { op: "minimum+", id: "roots-02", add: ["род", "кто"] },
        { op: "hide", id: "roots-03" },
      ]),
    ]);
    expect(out.map((x) => x.id)).toEqual(["roots-01", "roots-02"]);
    // #233: reword заменяет тексты целиком — ko без нового текста пропадает (не остаётся старый общий вопрос)
    expect(out[1]).toEqual({ id: "roots-02", block: "roots", text: { ru: "B2" }, minimum: ["кто", "род"] });
  });

  it("два слоя переформулируют один вопрос → первый слой, второй — вопрос сразу после (оба прозвучат)", () => {
    const out = applyPacks(base, [
      layer("kz", [{ op: "reword", id: "roots-02", text: { ru: "Наурыз" } }]),
      layer("ua", [{ op: "reword", id: "roots-02", text: { ru: "Коляда" } }]),
    ]);
    expect(out.map((x) => [x.id, x.text.ru])).toEqual([
      ["roots-01", "A"],
      ["roots-02", "Наурыз"],
      ["roots-02-ua", "Коляда"],
      ["roots-03", "C"],
    ]);
  });

  it("битый якорь / id / повтор id — ошибка", () => {
    expect(() => applyPacks(base, [layer("x", [{ op: "add", after: "nope", question: q("roots-09", "Z") }])])).toThrow(/нет вопроса nope/);
    expect(() => applyPacks(base, [layer("x", [{ op: "hide", id: "nope" }])])).toThrow();
    expect(() => applyPacks(base, [layer("x", [{ op: "add", after: "roots-01", question: q("roots-02", "Z") }])])).toThrow(/повтор/);
  });

  it("костяк не мутируется", () => {
    applyPacks(base, [layer("x", [{ op: "reword", id: "roots-01", text: { ru: "Z" } }, { op: "minimum+", id: "roots-01", add: ["m"] }])]);
    expect(base[0]).toEqual(q("roots-01", "A"));
  });
});

describe("Л2d (#1309): тексты en / uk банка и слой ua", () => {
  const UK_TY = /(?<![\p{L}’'])(ти|тебе|тобі|тобою|твій|твоя|твоє|твої|твого|твоєї|твоїм|твоїх)(?![\p{L}’'])/iu;
  const CYR = /[Ѐ-ӿ]/u;

  it("у всех 45 вопросов костяка v2 есть en (без кириллицы) и uk (на «ви», без «ти / твій»)", async () => {
    const { GENERAL_QUESTIONS_V2 } = await import("./general/questions");
    expect(GENERAL_QUESTIONS_V2).toHaveLength(45);
    for (const q of GENERAL_QUESTIONS_V2) {
      expect(q.text.en?.length ?? 0, `${q.id} en`).toBeGreaterThan(10);
      expect(q.text.en, q.id).not.toMatch(CYR);
      expect(q.text.uk?.length ?? 0, `${q.id} uk`).toBeGreaterThan(10);
      expect(q.text.uk, q.id).not.toMatch(UK_TY);
      expect(q.text.uk, q.id).not.toMatch(/[ыэъё]/iu); // русские буквы в украинском тексте
    }
  });

  it("слой ua: у каждого вопроса слоя (add / reword) есть ru, uk и en; uk — на «ви»", () => {
    for (const op of CULTURE_PACKS.ua!.ops) {
      const text = op.op === "add" ? op.question.text : op.op === "reword" ? op.text : null;
      if (!text) continue;
      for (const l of ["ru", "uk", "en"] as const) expect(text[l]?.trim().length ?? 0, `${l}`).toBeGreaterThan(10);
      expect(text.uk).not.toMatch(UK_TY);
    }
  });

  it("слой ua: Голодомор — в hardship, не первым, с разрешением не отвечать; на /start — только с флагом spoken_uk", async () => {
    const { packOnStart } = await import("./index");
    const ids = applyPacks(GENERAL_QUESTIONS, [CULTURE_PACKS.ua!]).filter((q) => q.block === "hardship").map((q) => q.id);
    expect(ids.indexOf("hardship-ua-01")).toBeGreaterThan(0);
    expect(CULTURE_PACKS.ua!.sensitive?.[0]?.questionIds).toEqual(["hardship-ua-01"]);
    expect(packOnStart("ua")).toBe(false);
    expect(packOnStart("ua", (f) => f === "spoken_uk")).toBe(true);
    expect(packOnStart("kz")).toBe(true);
    expect(packOnStart("nope", () => true)).toBe(false);
  });

  it("packQuestionText: текст вопроса семьи на языке — костяк v2 и слои; нет — null", async () => {
    const { packQuestionText } = await import("./index");
    expect(packQuestionText(["general"], "roots-01", "en")).toBe("Where were you born? Where was your family living then?");
    expect(packQuestionText(["general", "ua"], "traditions-03", "uk")).toMatch(/Святвечір/);
    expect(packQuestionText(["general", "ua"], "hardship-ua-01", "en")).toMatch(/Holodomor/);
    expect(packQuestionText(["general"], "hardship-ua-01", "en")).toBeNull();
    // Л4c (#1343): у слоя kz есть en / uk (казахская семья с рассказом по-английски / по-украински)
    expect(packQuestionText(["general", "kz"], "roots-kz-01", "uk")).toMatch(/жеті ата/);
    expect(packQuestionText(["general", "kz"], "love-03", "en")).toMatch(/toi/);
    expect(packQuestionText(["general", "koryo"], "roots-kz-01", "uk")).toBeNull();
  });

  it("банк семьи ua строится для рассказа по-украински и по-английски (обязателен ru)", () => {
    expect(() => resolveBank(["general", "ua"], "uk")).not.toThrow();
    expect(() => resolveBank(["general", "koryo", "ua"], "en")).not.toThrow();
  });
});
