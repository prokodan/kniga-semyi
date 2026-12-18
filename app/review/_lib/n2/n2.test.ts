// Л2e (#1306): задания Н2 — ответы, вслепую, итоги, кейсы распознавания, заглушки сборки и диалога, приватность.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  N2AnswerError,
  asrCaseOf,
  blindOrder,
  chapterMetrics,
  cmpTag,
  compareTally,
  dialogTally,
  isN2Kind,
  lostNumbers,
  orderOfTag,
  parseN2Answer,
  readN2Answer,
  wordErrorShare,
} from "./core";
import { COMPARE_LANGS, asrPrompts, dialogScript } from "./fixtures";
import { N2_STRINGS } from "./strings";

const ID = "11111111-2222-4333-8444-555555555555";

describe("Н2: ответы", () => {
  it("сравнение: pick обязателен, отметки чистятся и ограничены", () => {
    const r = parseN2Answer("book_compare", { item_id: ID, pick: "a", marks: [{ side: "b", text: "  в зимний   период " }, { side: "a", text: "" }] });
    expect(r.answer).toEqual({ kind: "book_compare", pick: "a", marks: [{ side: "b", text: "в зимний период" }] });
    expect(() => parseN2Answer("book_compare", { item_id: ID, pick: "c" })).toThrow(N2AnswerError);
    expect(() => parseN2Answer("book_compare", { item_id: ID, pick: "a", marks: [{ side: "x", text: "y" }] })).toThrow(N2AnswerError);
  });

  it("«Нас понимают?»: без согласия ответа нет; сказанное обязательно", () => {
    expect(() => parseN2Answer("asr", { item_id: ID, heard: "a", said: "b" })).toThrow("consent");
    expect(() => parseN2Answer("asr", { item_id: ID, heard: "a", said: " ", consent: true })).toThrow("said");
    expect(parseN2Answer("asr", { item_id: ID, heard: "в Торнике", said: "в товарняке", consent: true }).answer).toEqual({
      kind: "asr",
      heard: "в Торнике",
      said: "в товарняке",
      consent: true,
    });
  });

  it("диалог: три оси да / нет обязательны", () => {
    expect(() => parseN2Answer("dialog", { item_id: ID, natural: true, clear: true })).toThrow(N2AnswerError);
    const a = parseN2Answer("dialog", { item_id: ID, natural: true, clear: false, respectful: true, better: "  проще " }).answer;
    expect(a).toEqual({ kind: "dialog", natural: true, clear: false, respectful: true, better: "проще" });
    expect(readN2Answer({ n2: a })).toEqual(a);
    expect(readN2Answer({ v2: { v: "ok" } })).toBeNull();
  });

  it("плохой item_id — ошибка", () => {
    expect(() => parseN2Answer("dialog", { item_id: "x" })).toThrow("item_id");
    expect(isN2Kind("asr")).toBe(true);
    expect(isN2Kind("phrases")).toBe(false);
  });
});

describe("Н2: сравнение вслепую", () => {
  it("порядок А / Б чередуется, тег читается обратно", () => {
    expect(blindOrder(0)).toEqual(["story", "via_ru"]);
    expect(blindOrder(1)).toEqual(["via_ru", "story"]);
    expect(orderOfTag(cmpTag(blindOrder(1)))).toEqual(["via_ru", "story"]);
    expect(orderOfTag("cmp:story|story")).toBeNull();
    expect(orderOfTag("review_v2")).toBeNull();
  });

  it("победа считается по пути, а не по букве", () => {
    const t = compareTally([
      { tag: cmpTag(["story", "via_ru"]), answer: { kind: "book_compare", pick: "a", marks: [{ side: "b", text: "x" }] } },
      { tag: cmpTag(["via_ru", "story"]), answer: { kind: "book_compare", pick: "b", marks: [] } },
      { tag: cmpTag(["via_ru", "story"]), answer: { kind: "book_compare", pick: "same", marks: [] } },
      { tag: null, answer: { kind: "book_compare", pick: "a", marks: [] } },
    ]);
    expect(t).toEqual({ total: 3, story: 2, via_ru: 0, ties: 1, marks: { story: 0, via_ru: 1 } });
  });
});

describe("Н2: итоги", () => {
  it("диалог: доли «да» по осям", () => {
    const t = dialogTally([
      { kind: "dialog", natural: true, clear: true, respectful: true },
      { kind: "dialog", natural: false, clear: true, respectful: true },
      null,
    ]);
    expect(t).toEqual({ turns: 2, share: { natural: 0.5, clear: 1, respectful: 1 } });
    expect(dialogTally([]).share.natural).toBeNull();
  });

  it("кейс распознавания — только с согласием и только если расшифровка ошиблась", () => {
    const base = { id: "a-0", lang: "ru" as const, question: "Где вы работали?" };
    expect(asrCaseOf({ ...base, answer: { kind: "asr", heard: "в Софросе", said: "в совхозе", consent: true } })).toEqual({
      ...base,
      heard: "в Софросе",
      said: "в совхозе",
    });
    expect(asrCaseOf({ ...base, answer: { kind: "asr", heard: "В совхозе.", said: "в совхозе", consent: true } })).toBeNull();
    expect(asrCaseOf({ ...base, answer: null })).toBeNull();
    expect(wordErrorShare("в Софросе работал", "в совхозе работал")).toBe(0.33);
  });

  it("метрики главы и потерянные числа", () => {
    const a = chapterMetrics("Я родилась в 1941 году. В 1958-м уехали!");
    expect(a).toMatchObject({ words: 8, sentences: 2, numbers: ["1941", "1958"] });
    expect(lostNumbers(a, chapterMetrics("Я родилась в 1941 году."))).toEqual({ inA: [], inB: ["1958"] });
  });
});

describe("Н2: каталог (ru-диалог, подсказки); сборка и симуляция — lib/review/n2 (Л4d)", () => {
  it("сравнение — для kk, ko, en, uk, tr; у ru нет", () => {
    expect([...COMPARE_LANGS]).toEqual(["kk", "ko", "en", "uk", "tr"]);
  });

  it("диалог и подсказки — реплики каталога на языке, без повторов", () => {
    for (const l of ["ru", "kk", "ko", "en", "uk", "tr"] as const) {
      const d = dialogScript(l);
      expect(d.length, l).toBeGreaterThanOrEqual(6);
      expect(new Set(d.map((x) => x.ref)).size).toBe(d.length);
      expect(asrPrompts(l)).toHaveLength(5);
    }
    expect(dialogScript("en", 1)[1]!.ref).not.toBe(dialogScript("en", 0)[1]!.ref);
  });

  it("подписи на 6 языках (ТР4: + tr) — все ключи заполнены", () => {
    expect(Object.keys(N2_STRINGS).sort()).toEqual(["en", "kk", "ko", "ru", "tr", "uk"]);
    const keys = Object.keys(N2_STRINGS.ru);
    for (const [l, s] of Object.entries(N2_STRINGS)) {
      expect(Object.keys(s), l).toEqual(keys);
      for (const [k, v] of Object.entries(s)) if (typeof v === "string") expect(v.trim(), `${l}.${k}`).not.toBe("");
    }
    // ТР4: tr — без кириллицы, на «Siz» (без sen / senin / sana)
    const tr = JSON.stringify(N2_STRINGS.tr);
    expect(tr).not.toMatch(/[\u0400-\u04FF]/);
    expect(tr).not.toMatch(/(?<![\p{L}])(sen|senin|sana)(?![\p{L}])/iu);
  });

  it("модули Н2 и экраны «Языков» не читают рассказы семей и не ходят в базу семей", () => {
    // Л4d: lib/review/n2/two-ways.ts — единственный, кто читает главу, и только демо-семьи (is_demo проверен до чтения;
    // живая семья — ошибка, тест two-ways.test.ts). Остальные модули Н2 и «Языков» базу семей не трогают.
    const dirs = [__dirname, path.join(__dirname, "../../../admin/languages/_lib"), path.join(__dirname, "../../../../lib/review/n2")];
    const DEMO_ONLY = new Set(["two-ways.ts"]);
    for (const dir of dirs)
      for (const f of readdirSync(dir).filter((x) => x.endsWith(".ts") && !x.endsWith(".test.ts") && !DEMO_ONLY.has(x))) {
        const src = readFileSync(path.join(dir, f), "utf8");
        expect(src, f).not.toMatch(/["'`]stories["'`]|story_texts|getDb\(|lib\/db\/(family|stories)|book_chapters/);
      }
  });
});
