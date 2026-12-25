import { describe, expect, it, vi } from "vitest";
import { REGION_IDS } from "@/lib/regions";
import { DEFAULT_ROUTES } from "./config";
import { mockProvider } from "./providers/mock";
import { geminiProvider } from "./providers/gemini";
import { openaiProvider } from "./providers/openai";
import { vertexProvider } from "./providers/vertex";
import { aiPolicyFor, aiPolicyState, familyConsentBar, needsCrossBorder, REGION_AI_POLICY } from "./region-policy";
import { createRouter } from "./router";
import { MemoryStore } from "./store";
import { AiUnavailableError, type AiProvider } from "./types";

const real = [geminiProvider, openaiProvider, vertexProvider];
const OPEN = { KZ1_AI_CROSS_BORDER: "consent-v3" };

describe("С2: REGION_AI_POLICY", () => {
  it("у каждого региона реестра есть своя строка политики", () => {
    expect(Object.keys(REGION_AI_POLICY).sort()).toEqual([...REGION_IDS].sort());
  });

  it("eu — без ограничений: правила нет вовсе, что бы ни стояло в окружении", () => {
    expect(aiPolicyFor(["eu", "eu"], {})).toBeNull();
    expect(aiPolicyFor(["eu"], { AI_CROSS_BORDER: "no", ...OPEN })).toBeNull();
    expect(aiPolicyState("eu", {})).toBe("any");
  });

  it("kz1 по умолчанию закрыт для всех зарубежных; заглушка разрешена", () => {
    const check = aiPolicyFor(["kz1"], {})!;
    for (const p of real) expect(check(p)).toMatch(/передача за рубеж закрыта/);
    expect(check(mockProvider)).toBeNull();
    for (const v of ["1", "true", "consent-v2", ""]) expect(aiPolicyFor(["kz1"], { KZ1_AI_CROSS_BORDER: v })!(geminiProvider)).not.toBeNull();
    expect(aiPolicyFor(["kz1"], { AI_CROSS_BORDER: "consent-v3" })!(geminiProvider)).not.toBeNull(); // без префикса — не ключ региона
  });

  it("kz1 с согласием v3: сегодняшние провайдеры по своим адресам; чужой адрес — нет", () => {
    const check = aiPolicyFor(["kz1"], OPEN)!;
    for (const p of real) expect(check(p)).toBeNull();
    expect(check({ name: "vertex", hosts: () => ["europe-west4-aiplatform.googleapis.com"] })).toBeNull();
    for (const h of ["evil.com", "aiplatform.googleapis.com.evil.com", "-aiplatform.googleapis.com"])
      expect(check({ name: "vertex", hosts: () => [h] })).toMatch(/адрес/);
    expect(check({ name: "openai" })).toMatch(/адрес/); // не назвал адрес — нельзя
    expect(aiPolicyState("kz1", OPEN)).toBe("consent-v3");
  });

  it("ru1 закрыт всегда", () => {
    for (const p of real) expect(aiPolicyFor(["ru1"], { RU1_AI_CROSS_BORDER: "consent-v3" })!(p)).toMatch(/не разрешён/);
    expect(aiPolicyState("ru1", { RU1_AI_CROSS_BORDER: "consent-v3" })).toBe("closed");
  });

  it("действуют оба региона: семья eu на выкладке kz1 и семья kz1 на выкладке eu", () => {
    expect(aiPolicyFor(["eu", "kz1"], {})!(geminiProvider)).not.toBeNull();
    expect(aiPolicyFor(["kz1", "eu"], {})!(geminiProvider)).not.toBeNull();
    expect(aiPolicyFor(["kz1", "ru1"], OPEN)!(geminiProvider)).toMatch(/ru1/);
  });
});

describe("С2: роутер с политикой региона", () => {
  const input = { text_ru: "Мы жили у реки.", title: "Дом", quote: "у реки" };
  const output = { text_ko: "우리는 강가에 살았다.", title_ko: "집", quote_ko: "강가" };
  const fake = (name: "gemini" | "openai", host: string): AiProvider => ({
    name,
    isConfigured: () => true,
    supports: () => true,
    hosts: () => [host],
    call: vi.fn(async () => ({ output, usage: {} })),
  });
  const build = (policy: ReturnType<typeof aiPolicyFor>, familyPolicy?: ReturnType<typeof familyConsentBar>) => {
    const providers = { gemini: fake("gemini", "generativelanguage.googleapis.com"), openai: fake("openai", "api.openai.com") };
    const router = createRouter({ store: new MemoryStore(), providers, mode: () => "auto", loadPrompt: async () => ({ text: "p", version: "v1" }), policy, familyPolicy });
    return { providers, router };
  };

  it("закрыто — ни одного вызова, шаг недоступен, причина в попытках без текста семьи", async () => {
    const { providers, router } = build(aiPolicyFor(["kz1"], {}));
    const e = await router.run("translate", input).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(AiUnavailableError);
    expect(providers.gemini.call).not.toHaveBeenCalled();
    expect(providers.openai.call).not.toHaveBeenCalled();
    const why = (e as AiUnavailableError).attempts.map((a) => a.reason).join();
    expect(why).toContain("передача за рубеж закрыта");
    expect(why).not.toContain("реки");
  });

  it("eu и открытый kz1 идут по маршруту как раньше", async () => {
    for (const policy of [aiPolicyFor(["eu"], {}), aiPolicyFor(["kz1"], OPEN), undefined]) {
      const { router } = build(policy ?? null);
      const r = await router.runWithMeta("translate", input);
      expect(r.model).toBe(DEFAULT_ROUTES.translate.providers[0]!.model);
      expect(r.attempts).toEqual([]);
    }
  });

  // #1715: переменная региона открывает регион, а не семью
  describe("согласие семьи", () => {
    const F = "11111111-1111-4111-8111-111111111111";
    const ask = (s: "none" | "given" | "withdrawn") => vi.fn(async () => s);
    const refusedWith = async (consent: ReturnType<typeof ask>, opts: { familyId?: string } = { familyId: F }) => {
      const { providers, router } = build(aiPolicyFor(["kz1"], OPEN), familyConsentBar(consent));
      const e = await router.run("translate", input, opts).catch((x: unknown) => x);
      expect(e).toBeInstanceOf(AiUnavailableError);
      expect(providers.gemini.call).not.toHaveBeenCalled();
      expect(providers.openai.call).not.toHaveBeenCalled();
      return (e as AiUnavailableError).attempts.map((a) => a.reason).join();
    };

    it("kz1 открыт, но семья не дала согласие, отозвала его или вызов без семьи — ни одного вызова", async () => {
      expect(await refusedWith(ask("none"))).toContain("нет согласия семьи");
      expect(await refusedWith(ask("withdrawn"))).toContain("отозвала");
      expect(await refusedWith(ask("given"), {})).toContain("без семьи");
    });

    it("согласие есть — идём по маршруту; спросили один раз про эту семью", async () => {
      const consent = ask("given");
      const { router } = build(aiPolicyFor(["kz1"], OPEN), familyConsentBar(consent));
      expect((await router.runWithMeta("translate", input, { familyId: F })).attempts).toEqual([]);
      expect(consent.mock.calls).toEqual([[F]]);
    });

    it("фраза сайта (не семьи) согласия не ждёт; закрытый регион его и не спрашивает; eu — тоже", async () => {
      const consent = ask("none");
      const bar = familyConsentBar(consent);
      await expect(build(aiPolicyFor(["kz1"], OPEN), bar).router.run("translate", input, { publicText: true })).resolves.toBeTruthy();
      await expect(build(null, bar).router.run("translate", input, { familyId: F })).resolves.toBeTruthy();
      await expect(build(aiPolicyFor(["kz1"], {}), bar).router.run("translate", input, { familyId: F })).rejects.toBeInstanceOf(AiUnavailableError);
      expect(consent).not.toHaveBeenCalled();
    });

    it("второе согласие нужно только там, где ИИ зарубежный", () => {
      expect(REGION_IDS.filter(needsCrossBorder)).toEqual(["kz1"]);
      expect(needsCrossBorder("нет-такого")).toBe(false);
    });
  });
});
