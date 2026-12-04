import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { KK_TERM_CASES, renderKkTermCases, runKkTermCases, saveKkTerms } from "./kk-term-cases";
import { loadPersona } from "./sim/persona";
import {
  checkTranslateCase,
  loadTranslateCases,
  renderTranslateCases,
  runTranslateCases,
  saveTranslateCases,
  TRANSLATE_CASES,
  translateCaseLangs,
  translateCasesFile,
  translateCasesFor,
} from "./translate-cases";

const byId = (id: string) => TRANSLATE_CASES.find((c) => c.id === id)!;
const check = (id: string, text: string) => checkTranslateCase(byId(id), text);

describe("#318 / #319 / #393: кейсы правил перевода", () => {
  it("на каждую задачу есть кейс; id не повторяются", () => {
    expect(new Set(TRANSLATE_CASES.map((c) => c.issue))).toEqual(new Set([318, 319, 393, 823]));
    expect(new Set(TRANSLATE_CASES.map((c) => c.id)).size).toBe(TRANSLATE_CASES.length);
  });

  it("промпты держат правила: родство и 아버지 — translate.ko.md, оговорка с годом — translate.kk.md", () => {
    const ko = readFileSync("prompts/translate.ko.md", "utf8");
    expect(ko).toMatch(/남동생 \/ 여동생 \/ 동생, никогда не 오빠 \/ 형 \/ 누나 \/ 언니/);
    expect(ko).toMatch(/오빠 \(рассказывает женщина\) или 형 \(мужчина\)/);
    // #823: казахские слова родства — корейским словом родства, не транслитерацией
    expect(ko).toMatch(/көке, тато → 아버지/);
    expect(ko).toMatch(/не 에버지/);
    expect(ko).toMatch(/возраст, которого в оригинале нет, не добавляй/);
    const kk = readFileSync("prompts/translate.kk.md", "utf8");
    expect(kk).toMatch(/1948 жылы, жоқ, 1947 жылы/);
    expect(kk).toMatch(/1956 жылы — дұрысы, 1955 жылы/);
  });

  it("#318: младший брат — 남동생 🟢; 오빠 из eval 28.11 — 🔴; 형제 и 인형 — не «형»", () => {
    expect(check("ko-younger-brother", "우리는 남동생 게슈카와 둘이 자랐다. 어머니는 마지막 한 조각을 나와 남동생에게 주셨다.").ok).toBe(true);
    expect(check("ko-younger-brother", "어머니는 마지막 한 조각을 나와 오빠에게 주셨다.")).toMatchObject({ ok: false, wrong: ["오빠"], missing: ["동생"] });
    expect(check("ko-younger-brother", "우리 형제는 동생 게슈카의 인형을 아꼈다.").ok).toBe(true);
    expect(check("ko-brother-younger-by-context", "형은 어린 시절 내내 나를 따라다녔다.").wrong).toEqual(["형"]);
  });

  it("#318: старшие — по полу рассказчика", () => {
    expect(check("ko-older-siblings-she", "볼로댜 오빠는 나를 목말 태워 학교에 데려다주었고, 소냐 언니는 머리를 땋아 주었다.").ok).toBe(true);
    expect(check("ko-older-siblings-she", "볼로댜 형은 나를 데려다주었고, 소냐 누나는 머리를 땋아 주었다.")).toMatchObject({ ok: false, wrong: ["형", "누나"] });
    expect(check("ko-older-siblings-he", "큰형 볼로댜는 나를 낚시에 데려갔고, 소냐 누나는 먹을 것을 싸 주었다.").ok).toBe(true);
    expect(check("ko-older-siblings-he", "볼로댜 오빠는 나를 낚시에 데려갔다.").ok).toBe(false);
  });

  it("#318: «1954년에버지가» — 🔴, 아버들 — 🔴; добавленный возраст — 🔴, «3년 뒤», «세상» — нет", () => {
    expect(check("ko-father-year", "1954년에 아버지가 돌아가셨다.").ok).toBe(true);
    expect(check("ko-father-year", "1954년에버지가 돌아가셨다.")).toMatchObject({ ok: false, wrong: ["에버지"] });
    expect(check("ko-father-year", "1954년에 아버들이 돌아가셨다. 아버지는…").wrong).toEqual(["아버들"]);
    expect(check("ko-no-added-age", "어머니는 열세 살 처녀 때 우슈토베에 오셨다.").wrong).toEqual(["열세 살"]);
    expect(check("ko-no-added-age", "어머니는 13살에 우슈토베에 오셨다.").ok).toBe(false);
    expect(check("ko-no-added-age", "어머니는 아직 어린 소녀였을 때 우슈토베에 오셔서 3년 뒤 세상 물정을 아셨다.").ok).toBe(true);
  });

  it("#319: ㅂ-формы — правилом style:bieup", () => {
    expect(check("ko-bieup", "할머니는 참 곱게 노래하셨다. 여름에는 너무 더워서 마당에서 잤다. 고마워요.").ok).toBe(true);
    expect(check("ko-bieup", "할머니는 참 고와게 노래하셨다. 너무 더와서 마당에서 잤다.")).toMatchObject({ ok: false, wrong: ["고와게", "더와서"] });
  });

  it("#393: оговорка с годом — оба года цифрами; словами или без оговорки — 🔴", () => {
    expect(check("kk-year-slip", "Біз Қарағандыға 1948 жылы, жоқ, 1947 жылы көштік.").ok).toBe(true);
    expect(check("kk-year-slip", "Біз Қарағандыға қырық сегізінші, жоқ, қырық жетінші жылы көштік.").missing).toHaveLength(2);
    expect(check("kk-year-slip", "Біз Қарағандыға 1947 жылы көштік.").ok).toBe(false);
    expect(check("kk-year-slip-vernee", "Мектепті 1956 жылы — дұрысы, 1955 жылы бітірдім.").ok).toBe(true);
  });

  it("прогон: mock — не проверено и не красное; с ИИ — «до → после» в комментарии вместе с терминами", async () => {
    const ai = (text: string) => ({ run: async () => ({ text_ko: text, title: "", quote: "" }) }) as never;
    const mock = await runTranslateCases(ai(""), { real: false });
    expect(mock.every((r) => !r.checked && r.ok === null)).toBe(true);
    expect(renderTranslateCases(mock)).toMatch(/^#### 🟢/);

    const before = await runKkTermCases(ai("어머니는 나와 오빠에게 주셨다."), { real: true });
    const after = await runKkTermCases(ai("할머니와 어머니는 나와 남동생에게 주셨다."), { real: true });
    const block = renderKkTermCases(after, before);
    expect(block).toContain("Термины ru → kk");
    expect(block).toContain("Правила перевода — кейсы");
    expect(block).toMatch(/\| ko-younger-brother \| #318 · ko \| .* \| 🔴 есть «오빠»; нет `동생` \| 🟢 \|/);
    expect(block).toContain("Переводы красных кейсов");
  });

  it("ИИ упал — кейс не проверен, прогон не падает", async () => {
    const ai = { run: async () => Promise.reject(new Error("503")) } as never;
    const rs = await runTranslateCases(ai, { real: true, cases: [byId("ko-bieup")] });
    expect(rs).toEqual([{ id: "ko-bieup", issue: 319, to: "ko", checked: false, ok: null, missing: [], wrong: [] }]);
  });

  // #668: кейсы — на любом PR, по языкам книг личностей; результат «до» — своим файлом рядом с JSON прогона
  describe("#668: кейсы по языкам прогона и свой файл «до»", () => {
    const ai = (text: string) => ({ run: async () => ({ text_ko: text, title: "", quote: "" }) }) as never;

    it("языки прогона: kim / pak / tsoi → ko (обычный PR с translate.ko.md), serik → kk, вместе — оба", () => {
      const langsOf = (...keys: string[]) => translateCaseLangs(keys.map((k) => loadPersona(k)));
      expect(langsOf("kim", "pak", "tsoi")).toEqual(["ko"]);
      expect(langsOf("serik")).toEqual(["kk"]);
      expect(langsOf("kim", "serik")).toEqual(["ko", "kk"]);
      expect(translateCaseLangs([{}])).toEqual(["ko"]); // книга v1: RU + KR
      expect(translateCaseLangs([{ bookLangs: ["ru"] }])).toEqual([]);
      expect(translateCaseLangs([])).toEqual([]);
      const ko = translateCasesFor(["ko"]);
      expect(ko.length).toBeGreaterThan(0);
      expect(ko.every((c) => c.to === "ko")).toBe(true);
      expect(translateCasesFor(["ko", "kk"])).toHaveLength(TRANSLATE_CASES.length);
      expect(translateCasesFor([])).toEqual([]);
    });

    it("прогон без serik: корейские кейсы идут, термины kk — нет; «до → после» из своих файлов", async () => {
      const dir = mkdtempSync(path.join(tmpdir(), "tr-cases-"));
      const beforeJson = path.join(dir, "before.json");
      const before = await runTranslateCases(ai("어머니는 나와 오빠에게 주셨다."), { real: true, cases: translateCasesFor(["ko"]) });
      saveTranslateCases(beforeJson, before);
      expect(translateCasesFile(beforeJson)).toBe(path.join(dir, "before.translate-cases.json"));
      expect(loadTranslateCases(beforeJson)).toEqual(before);
      const after = await runTranslateCases(ai("할머니와 어머니는 나와 남동생에게 주셨다."), { real: true, cases: translateCasesFor(["ko"]) });
      const block = renderTranslateCases(after, loadTranslateCases(beforeJson));
      expect(block).toContain("Правила перевода — кейсы");
      expect(block).not.toContain("Термины ru → kk");
      expect(block).toMatch(/\| ko-younger-brother \| #318 · ko \| .* \| 🔴 есть «오빠»; нет `동생` \| 🟢 \|/);
      expect(block).not.toContain("kk-year-slip");
    });

    it("термины и кейсы — два файла: runKkTermCases с rules: false отдаёт только термины", async () => {
      const terms = await runKkTermCases(ai("Әкемді 1942 жылы еңбек әскеріне алды."), { real: true, rules: false });
      expect(terms).toHaveLength(KK_TERM_CASES.length);
      expect(terms.some((r) => "to" in r)).toBe(false);
      expect(renderKkTermCases(terms)).not.toContain("Правила перевода — кейсы");
    });

    it("прогон «до» шёл кодом до #668: кейсы берутся из прежнего общего файла .kk-terms.json; файлов нет — undefined", async () => {
      const dir = mkdtempSync(path.join(tmpdir(), "tr-cases-"));
      const json = path.join(dir, "before.json");
      expect(loadTranslateCases(json)).toBeUndefined();
      expect(loadTranslateCases(undefined)).toBeUndefined();
      const legacy = await runKkTermCases(ai("어머니는 나와 오빠에게 주셨다."), { real: true });
      saveKkTerms(json, legacy);
      const loaded = loadTranslateCases(json)!;
      expect(loaded).toHaveLength(TRANSLATE_CASES.length);
      expect(loaded.every((r) => "to" in r)).toBe(true);
      writeFileSync(translateCasesFile(json), "не json");
      expect(loadTranslateCases(json)).toHaveLength(TRANSLATE_CASES.length);
    });
  });
});
