import { describe, expect, it, vi } from "vitest";
import { SAULE_ROOTS } from "@/fixtures/assemble/saule-roots";
import { coherenceInput } from "@/lib/book/assemble/chapter";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES } from "./config";
import { createRouter } from "./router";
import { MemoryStore } from "./store";
import { AiUnavailableError, ProviderError, type AiProvider, type AiStep } from "./types";

const translateInput = { text_ru: "Я родился в Уштобе.", title: "Начало", quote: "Я родился" };
const okOutput = { text_ko: "나는 우슈토베에서 태어났다.", title_ko: "시작", quote_ko: "나는 태어났다" };
const prompt = async () => ({ text: "prompt", version: "v1" });

function fakeProvider(name: "gemini" | "openai", impl: (model: string) => unknown | Promise<unknown>): AiProvider {
  return {
    name,
    isConfigured: () => true,
    supports: (s: AiStep) => s !== "illustrate" || name === "openai",
    call: vi.fn(async ({ model }) => ({ output: await impl(model), usage: { inputTokens: 1000, outputTokens: 500 } })),
  };
}

function setup(opts: { gemini?: AiProvider; openai?: AiProvider; mode?: "auto" | "mock" | "gemini" | "openai" } = {}) {
  const store = new MemoryStore();
  const gemini = opts.gemini ?? fakeProvider("gemini", () => okOutput);
  const openai = opts.openai ?? fakeProvider("openai", () => okOutput);
  const router = createRouter({
    store,
    providers: { gemini, openai },
    mode: () => opts.mode ?? "auto",
    loadPrompt: prompt,
  });
  return { store, router, gemini, openai };
}

describe("ai router", () => {
  it("в режиме mock отвечает заглушкой и не трогает провайдеров и кэш", async () => {
    const { router, gemini, store } = setup({ mode: "mock" });
    const res = await router.runWithMeta("translate", translateInput);
    expect(res.provider).toBe("mock");
    expect(res.output.text_ko.length).toBeGreaterThan(0);
    expect(gemini.call).not.toHaveBeenCalled();
    expect(store.cache.size).toBe(0);
  });

  it("#204: семья и история вызова пишутся в ai_usage (и при попадании в кэш)", async () => {
    const { router, store } = setup();
    const ids = { storyId: "s-1", familyId: "f-1" };
    await router.run("translate", translateInput, ids);
    await router.run("translate", translateInput, ids);
    expect(store.usage.map((r) => [r.status, r.story_id, r.family_id])).toEqual([
      ["ok", "s-1", "f-1"],
      ["cache_hit", "s-1", "f-1"],
    ]);
    await router.run("translate", { ...translateInput, title: "Без семьи" });
    expect(store.usage.at(-1)!.family_id).toBeUndefined();
  });

  it("берёт первого провайдера из маршрута (бесплатный Flash-Lite)", async () => {
    const { router } = setup();
    const res = await router.runWithMeta("translate", translateInput);
    expect(res.provider).toBe("gemini");
    expect(res.model).toBe(DEFAULT_ROUTES.translate.providers[0]!.model);
  });

  it("при 429 переходит к следующему и ставит модель на остывание", async () => {
    const gemini = fakeProvider("gemini", (model) => {
      if (model === "gemini-3.5-flash-lite") throw new ProviderError("429", "rate_limited", "gemini");
      return okOutput;
    });
    const { router, store } = setup({ gemini });
    const first = await router.runWithMeta("translate", translateInput);
    expect(first.model).toBe("gemini-3.6-flash");
    expect(store.usage.some((u) => u.status === "rate_limited")).toBe(true);

    // второй вызов: Flash-Lite остывает, даже не вызывается
    const callsBefore = (gemini.call as ReturnType<typeof vi.fn>).mock.calls.length;
    await router.runWithMeta("translate", { ...translateInput, text_ru: "Другой текст" });
    const models = (gemini.call as ReturnType<typeof vi.fn>).mock.calls.slice(callsBefore).map((c) => c[0].model);
    expect(models).toEqual(["gemini-3.6-flash"]);
  });

  it("переходит к следующему при пороге квоты (90% от daily_limit)", async () => {
    const { router, store } = setup();
    for (let i = 0; i < 450; i++) {
      await store.recordUsage({ step: "edit", provider: "gemini", model: "gemini-3.5-flash-lite", status: "ok", cost_usd: 0 });
    }
    const res = await router.runWithMeta("translate", translateInput);
    expect(res.model).toBe("gemini-3.6-flash");
    expect(res.attempts[0]?.reason).toContain("квота 450/500");
  });

  it("при таймауте переходит к платному OpenAI и считает стоимость", async () => {
    const gemini = fakeProvider("gemini", () => {
      throw new ProviderError("timeout", "timeout", "gemini");
    });
    const { router, store } = setup({ gemini });
    const res = await router.runWithMeta("translate", translateInput);
    expect(res.provider).toBe("openai");
    const paid = store.usage.find((u) => u.provider === "openai" && u.status === "ok");
    expect(paid?.cost_usd).toBeGreaterThan(0);
  });

  it("не вызывает платного провайдера при исчерпанном бюджете дня", async () => {
    const gemini = fakeProvider("gemini", () => {
      throw new ProviderError("429", "rate_limited", "gemini");
    });
    const { router, store, openai } = setup({ gemini });
    await store.recordUsage({ step: "edit", provider: "openai", model: "gpt-5.4-mini", status: "ok", cost_usd: 2.5 });
    await expect(router.run("translate", translateInput)).rejects.toBeInstanceOf(AiUnavailableError);
    expect(openai.call).not.toHaveBeenCalled();
  });

  it("неверный JSON от модели = ошибка провайдера, идём дальше", async () => {
    const gemini = fakeProvider("gemini", () => ({ wrong: true }));
    const { router } = setup({ gemini });
    const res = await router.runWithMeta("translate", translateInput);
    expect(res.provider).toBe("openai");
  });

  it("второй одинаковый вызов берётся из кэша без обращения к модели", async () => {
    const { router, gemini, store } = setup();
    await router.run("translate", translateInput);
    const again = await router.runWithMeta("translate", translateInput);
    expect(again.cached).toBe(true);
    expect(gemini.call).toHaveBeenCalledTimes(1);
    expect(store.usage.at(-1)?.status).toBe("cache_hit");
  });

  it("закреплённый провайдер и выключение провайдера из админки", async () => {
    const { router, store } = setup();
    store.routes.translate = { ...DEFAULT_ROUTES.translate, pinned_provider: "openai" };
    expect((await router.runWithMeta("translate", translateInput)).provider).toBe("openai");

    store.routes.translate = DEFAULT_ROUTES.translate;
    store.providers.gemini = { provider: "gemini", enabled: false, paid: false, daily_budget_usd: null, monthly_budget_usd: null, cooldown_minutes: 10 };
    const res = await router.runWithMeta("translate", { ...translateInput, quote: "x" });
    expect(res.provider).toBe("openai");
  });

  it("неверный вход отклоняется до вызова модели", async () => {
    const { router, gemini } = setup();
    // @ts-expect-error — проверяем рантайм-валидацию
    await expect(router.run("translate", { title: "x" })).rejects.toThrow();
    expect(gemini.call).not.toHaveBeenCalled();
  });
});

describe("ai router: avoidModels — оценщик не та модель, что собирала главу (#498)", () => {
  const judgeInput = coherenceInput(SAULE_ROOTS, "Родилась я в Үштөбе, весной, в сорок девятом году.");
  const judged = { scores: [], coherence: [{ id: "roots", seams: 4, flow: 4, order: 4, consistency: 4, repeats: 4, comment: "" }] };
  const flash = DEFAULT_ROUTES.judge.providers[1]!.model;
  const gpt = DEFAULT_ROUTES.judge.providers[0]!.model;

  it("маршруты (#524): сборка — Flash-Lite → Flash → платный резерв; оценщик — gpt-5.4-mini → Flash → Flash-Lite; первые модели разные", () => {
    const assemble = DEFAULT_ROUTES.assemble.providers;
    expect(assemble.map((p) => p.provider)).toEqual(["gemini", "gemini", "openai"]);
    expect(assemble[0]!.model).toMatch(/lite/);
    expect(assemble[1]!.model).toBe(flash);
    expect(DEFAULT_ROUTES.judge.providers.map((p) => p.provider)).toEqual(["openai", "gemini", "gemini"]);
    expect(gpt).toBe("gpt-5.4-mini");
    expect(flash).not.toMatch(/lite/);
    expect(assemble[0]!.model).not.toBe(gpt);
  });

  it("без avoidModels — первая модель маршрута; с ней — следующая; ключ кэша от avoidModels не зависит", async () => {
    const { router, store } = setup({ gemini: fakeProvider("gemini", () => judged), openai: fakeProvider("openai", () => judged) });
    const first = await router.runWithMeta("judge", judgeInput, { noCache: true });
    expect(first.model).toBe(gpt);
    // главу собрал платный резерв (gpt-5.4-mini) → оценщик идёт дальше по маршруту, на Flash
    const other = await router.runWithMeta("judge", judgeInput, { noCache: true, avoidModels: [gpt] });
    expect(other.model).toBe(flash);
    expect(other.attempts).toEqual([{ provider: "openai", model: gpt, reason: expect.stringContaining("исключена") }]);
    expect(store.cache.size).toBe(1); // тот же шаг, промпт и вход — тот же ключ
    expect((await router.runWithMeta("judge", judgeInput, { avoidModels: [gpt, flash] })).cached).toBe(true);
  });

  it("исключены все модели маршрута — ИИ недоступен (сборщик повторит позже), а не оценка той же моделью", async () => {
    const { router } = setup({ gemini: fakeProvider("gemini", () => judged), openai: fakeProvider("openai", () => judged) });
    const all = DEFAULT_ROUTES.judge.providers.map((p) => p.model);
    await expect(router.run("judge", judgeInput, { noCache: true, avoidModels: all })).rejects.toBeInstanceOf(AiUnavailableError);
  });
});

describe("ai router: дедлайн шага (пункт 1)", () => {
  it("урезает таймаут попытки до остатка и не начинает новую, если осталось < 4 с", async () => {
    let t = 1_000_000;
    const store = new MemoryStore();
    const gemini = fakeProvider("gemini", async () => {
      t += 41_000; // модель «думала» 41 с
      throw new ProviderError("HTTP 503: high demand", "error", "gemini");
    });
    const openai = fakeProvider("openai", () => okOutput);
    const router = createRouter({ store, providers: { gemini, openai }, mode: () => "auto", loadPrompt: prompt, now: () => new Date(t) });
    await expect(router.runWithMeta("translate", translateInput, { deadline: t + 45_000 })).rejects.toBeInstanceOf(AiUnavailableError);
    expect(gemini.call).toHaveBeenCalledTimes(1);
    expect(openai.call).not.toHaveBeenCalled();
  });

  it("503 не ставит модель на 10-минутное остывание", async () => {
    let n = 0;
    const { router, store } = setup({
      gemini: fakeProvider("gemini", () => {
        if (n++ === 0) throw new ProviderError("HTTP 503: high demand", "error", "gemini");
        return okOutput;
      }),
    });
    await router.runWithMeta("translate", translateInput);
    const second = await router.runWithMeta("translate", { ...translateInput, title: "Другое" });
    expect(second.provider).toBe("gemini");
    expect(second.model).toBe(DEFAULT_ROUTES.translate.providers[0]!.model);
    expect(store.usage.some((u) => u.status === "rate_limited")).toBe(false);
  });
});

describe("ai router: все модели остывают (#161 #162)", () => {
  function failOnce(name: "gemini" | "openai") {
    const failed = new Set<string>();
    return fakeProvider(name, (model) => {
      if (!failed.has(model)) {
        failed.add(model);
        throw new ProviderError("429", "rate_limited", name);
      }
      return okOutput;
    });
  }

  it("если остыли все модели шага, всё же пробует их по порядку маршрута, а не сдаётся без вызова", async () => {
    const gemini = failOnce("gemini");
    const openai = failOnce("openai");
    const { router } = setup({ gemini, openai });
    await expect(router.runWithMeta("translate", translateInput)).rejects.toBeInstanceOf(AiUnavailableError);
    // все три модели получили 429 и «остывают» — раньше следующий вызов падал сразу, без единой попытки
    const res = await router.runWithMeta("translate", { ...translateInput, title: "Другое" });
    expect(res.provider).toBe("gemini");
    expect(res.model).toBe(DEFAULT_ROUTES.translate.providers[0]!.model);
  });

  it("пока есть не остывшая модель, остывшие не трогает", async () => {
    const gemini = failOnce("gemini");
    const { router } = setup({ gemini });
    await router.runWithMeta("translate", translateInput); // Flash-Lite и Flash — 429, ответил OpenAI
    const geminiCalls = (gemini.call as ReturnType<typeof vi.fn>).mock.calls.length;
    const res = await router.runWithMeta("translate", { ...translateInput, title: "Другое" });
    expect(res.provider).toBe("openai");
    expect((gemini.call as ReturnType<typeof vi.fn>).mock.calls.length).toBe(geminiCalls);
  });

  it("бюджет платного провайдера остаётся жёстким и в последнем шансе", async () => {
    const gemini = failOnce("gemini");
    const openai = failOnce("openai");
    const { router, store } = setup({ gemini, openai });
    await expect(router.runWithMeta("translate", translateInput)).rejects.toBeInstanceOf(AiUnavailableError);
    store.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 0 };
    const res = await router.runWithMeta("translate", { ...translateInput, title: "Другое" });
    expect(res.provider).toBe("gemini");
    expect((openai.call as ReturnType<typeof vi.fn>).mock.calls.length).toBe(1); // только первая попытка с 429, в последнем шансе OpenAI не вызывался
  });
});

describe("ai router: остывание по виду ошибки (#166)", () => {
  it("после 429 модель пропускается только минуту, после таймаута — 10 минут", async () => {
    const t = Date.parse("2026-11-25T16:00:00Z");
    const [first, second] = DEFAULT_ROUTES.translate.providers;
    const store = new MemoryStore();
    await store.recordUsage({ step: "transcribe", provider: first!.provider, model: first!.model, status: "rate_limited", cost_usd: 0, created_at: new Date(t - 2 * 60_000).toISOString() });
    await store.recordUsage({ step: "translate", provider: second!.provider, model: second!.model, status: "timeout", cost_usd: 0, created_at: new Date(t - 2 * 60_000).toISOString() });
    const router = createRouter({ store, providers: { gemini: fakeProvider("gemini", () => okOutput) }, mode: () => "auto", loadPrompt: prompt, now: () => new Date(t) });
    // 429 был 2 мин назад — первая модель снова в деле
    expect((await router.runWithMeta("translate", translateInput)).model).toBe(first!.model);

    const fresh = new MemoryStore();
    await fresh.recordUsage({ step: "transcribe", provider: first!.provider, model: first!.model, status: "rate_limited", cost_usd: 0, created_at: new Date(t - 30_000).toISOString() });
    const router2 = createRouter({ store: fresh, providers: { gemini: fakeProvider("gemini", () => okOutput) }, mode: () => "auto", loadPrompt: prompt, now: () => new Date(t) });
    // 429 полминуты назад — пропускаем, берём следующую
    expect((await router2.runWithMeta("translate", translateInput)).model).toBe(second!.model);
  });
});


describe("Л3b (#1332): маршрут по языку — assemble:ko", () => {
  const assembleInput = (lang?: "ko" | "en") => ({
    storytellerName: "Вымышленная рассказчица",
    gender: "f" as const,
    block: "childhood" as const,
    chapterTitle: "Детство",
    stories: [{ id: "s1", question: "Где вы родились?", title: "Начало", text: "Я родилась в Уштобе." }],
    ...(lang ? { lang } : {}),
  });
  // провайдер всегда падает — смотрим порядок попыток, ответ модели не нужен
  const failing = (name: "gemini" | "openai") =>
    ({ ...fakeProvider(name, () => null), call: vi.fn(async () => Promise.reject(new ProviderError("x", "error", name))) }) as AiProvider;
  const LITE = { provider: "gemini" as const, model: "lite-x" };
  const FLASH = { provider: "gemini" as const, model: "flash-x" };
  const GPT = { provider: "openai" as const, model: "gpt-x" };

  function langSetup() {
    const s = setup({ gemini: failing("gemini"), openai: failing("openai") });
    s.store.routes.assemble = { ...DEFAULT_ROUTES.assemble, providers: [LITE, FLASH, GPT] };
    s.store.langRoutes["assemble:ko"] = { ...DEFAULT_ROUTES.assemble, providers: [FLASH, LITE] };
    return s;
  }
  it("ko — строка языка первой (Flash), потом недостающие модели общего маршрута", async () => {
    const { router, gemini, openai } = langSetup();
    const err = await router.runWithMeta("assemble", assembleInput("ko"), { noCache: true }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AiUnavailableError);
    expect((gemini.call as ReturnType<typeof vi.fn>).mock.calls.map((c) => (c[0] as { model: string }).model)).toEqual(["flash-x", "lite-x"]);
    expect((openai.call as ReturnType<typeof vi.fn>).mock.calls.map((c) => (c[0] as { model: string }).model)).toEqual(["gpt-x"]);
  });

  it("en (строки нет) и без lang — общий маршрут, Flash-Lite первым", async () => {
    const { router, gemini } = langSetup();
    await router.runWithMeta("assemble", assembleInput("en"), { noCache: true }).catch(() => null);
    await router.runWithMeta("assemble", assembleInput(), { noCache: true }).catch(() => null);
    const models = (gemini.call as ReturnType<typeof vi.fn>).mock.calls.map((c) => (c[0] as { model: string }).model);
    expect(models).toEqual(["lite-x", "flash-x", "lite-x", "flash-x"]);
  });

  it("выключенная или пустая строка языка — общий маршрут", async () => {
    const { router, store, gemini } = langSetup();
    store.langRoutes["assemble:ko"] = { ...store.langRoutes["assemble:ko"]!, enabled: false };
    await router.runWithMeta("assemble", assembleInput("ko"), { noCache: true }).catch(() => null);
    expect((gemini.call as ReturnType<typeof vi.fn>).mock.calls[0]![0]).toMatchObject({ model: "lite-x" });
  });

  it("mergeLangEntries: модели общего маршрута после модели языка, без повторов; inputLang — только код языка", async () => {
    const { mergeLangEntries, inputLang } = await import("./router");
    expect(mergeLangEntries([FLASH], [LITE, FLASH, GPT]).map((e) => e.model)).toEqual(["flash-x", "lite-x", "gpt-x"]);
    expect(inputLang({ lang: "ko" })).toBe("ko");
    expect(inputLang({ lang: 1 })).toBeNull();
    expect(inputLang(null)).toBeNull();
  });
});

describe("ai router: onlyProviders — аудиокнига только через свой провайдер (А2, #1553)", () => {
  it("берёт только записи маршрута с этим провайдером; остальные — пропуск с причиной", async () => {
    const { router, gemini, openai } = setup();
    const res = await router.runWithMeta("translate", translateInput, { noCache: true, onlyProviders: ["openai"] });
    expect(res.provider).toBe("openai");
    expect(gemini.call).not.toHaveBeenCalled();
    expect(openai.call).toHaveBeenCalled();
    expect(res.attempts.filter((a) => a.provider === "gemini").every((a) => a.reason.includes("только свои провайдеры"))).toBe(true);
  });

  it("свой провайдер отказал — ИИ недоступен (пауза), а не переход на чужой ключ", async () => {
    const openai = fakeProvider("openai", () => {
      throw new ProviderError("503", "error", "openai");
    });
    const { router, gemini } = setup({ openai });
    await expect(router.run("translate", translateInput, { noCache: true, onlyProviders: ["openai"] })).rejects.toBeInstanceOf(AiUnavailableError);
    expect(gemini.call).not.toHaveBeenCalled();
  });

  it("в режиме заглушки фильтр не применяется — тесты и локальный запуск без ключей работают", async () => {
    const { router } = setup({ mode: "mock" });
    const res = await router.runWithMeta("translate", translateInput, { onlyProviders: ["vertex"] });
    expect(res.provider).toBe("mock");
  });
});
