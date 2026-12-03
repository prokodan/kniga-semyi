// #632: подпись «через кого синтезирован дубль» и подбор фраз для сравнения на слух.
import { describe, expect, it } from "vitest";
import { clipProvider, clipVariant, comparePairs, compareReport, groupMean, parseCompareSetting, pickComparePhrases, probeHash, providerLabel, routeLabel, type ComparePhrase } from "./compare";

const ready = (provider?: string) => ({ status: "ready", audio: { kbps: 64, ...(provider ? { provider } : {}) } });

describe("#632 сравнение дублей: прежний ключ ↔ Vertex", () => {
  it("провайдер — из audio.provider; у старых дублей поля нет", () => {
    expect(clipProvider(ready("vertex"))).toBe("vertex");
    expect(clipProvider(ready())).toBeNull();
    expect(clipProvider({ status: "ready", audio: null })).toBeNull();
    expect(clipProvider(null)).toBeNull();
    expect(providerLabel(ready("vertex"))).toBe("Vertex");
    expect(providerLabel(ready("gemini"))).toBe("ключ Gemini API");
    expect(providerLabel(ready("mock"))).toBe("заглушка");
    expect(providerLabel(ready())).toBe("прежний ключ, до Vertex");
  });

  it("в сравнение идут только фразы, где готовы дубли обоих путей; не больше трёх, в порядке библиотеки", () => {
    const items = [
      { key: "all-old", takes: [ready(), ready(), ready()] },
      { key: "one-old", takes: [ready(), ready("vertex"), ready("vertex")] },
      { key: "all-new", takes: [ready("vertex"), ready("vertex"), ready("vertex")] },
      { key: "two-old", takes: [ready(), ready(), ready("vertex")] },
      { key: "fallback", takes: [ready("gemini"), ready("vertex"), null] }, // Vertex упал — дубль сделан через ключ
      { key: "pending", takes: [ready(), { status: "pending", audio: { provider: "vertex" } }, { status: "failed", audio: null }] },
      { key: "extra", takes: [ready(), ready("vertex")] },
    ];
    const pairs = comparePairs(items);
    expect(pairs.map((p) => p.item.key)).toEqual(["one-old", "two-old", "fallback"]);
    expect(pairs[0]).toMatchObject({ before: [0], vertex: [1, 2] });
    expect(pairs[1]).toMatchObject({ before: [0, 1], vertex: [2] });
    expect(comparePairs(items, 10).map((p) => p.item.key)).toEqual(["one-old", "two-old", "fallback", "extra"]);
    expect(comparePairs([{ takes: [] }])).toEqual([]);
  });

  it("путь синтеза модели — подпись у кандидата: Vertex, ключ Gemini API или заглушка", () => {
    expect(routeLabel({ mock: false, vertex: true })).toEqual({ key: "vertex", text: "через Vertex" });
    expect(routeLabel({ mock: false, vertex: false })).toEqual({ key: "gemini", text: "ключ Gemini API" });
    expect(routeLabel({ mock: true, vertex: true }).key).toBe("mock"); // в заглушке настоящих путей нет
  });
});

const probe = (variant: string, status = "ready") => ({ status, audio: { provider: "vertex", variant } });

describe("чат V: пробные дубли трёх видов запроса к Vertex", () => {
  it("подпись пробного дубля называет вариант; обычный дубль Vertex — как раньше", () => {
    expect(clipVariant(probe("legacy"))).toBe("legacy");
    expect(clipVariant(ready("vertex"))).toBeNull();
    expect(clipVariant({ status: "ready", audio: { provider: "vertex", variant: "чужое" } })).toBeNull();
    expect(providerLabel(probe("v38"))).toBe("Vertex · проба: v38 — как сейчас");
    expect(providerLabel(probe("legacy"))).toBe("Vertex · проба: legacy — стиль словами");
    expect(providerLabel(probe("v38-styled"))).toBe("Vertex · проба: v38 + стиль словами");
    expect(clipProvider(probe("legacy"))).toBe("vertex");
  });

  it("хэш пробного дубля: свой у каждого варианта, голоса и текста; повтор — тот же", () => {
    const spec = { voice: "Sulafat", style: "тепло", model: "gemini-3.8-flash-tts" };
    const h = probeHash("v38", "Здравствуйте!", spec);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(probeHash("v38", "Здравствуйте!", spec)).toBe(h);
    expect(new Set([h, probeHash("legacy", "Здравствуйте!", spec), probeHash("v38-styled", "Здравствуйте!", spec), probeHash("v38", "Спасибо.", spec), probeHash("v38", "Здравствуйте!", { ...spec, voice: "Gacrux" })]).size).toBe(5);
  });

  it("в сравнение фразы с пробными дублями идут первыми и все — даже без прежнего дубля и сверх лимита", () => {
    const items = [
      { key: "a", takes: [ready(), ready("vertex"), ready("vertex")] },
      { key: "b", takes: [ready(), ready("vertex"), ready("vertex")] },
      { key: "c", takes: [ready(), ready("vertex"), ready("vertex")] },
      { key: "d", takes: [ready(), ready("vertex"), ready("vertex")] },
      { key: "probed", takes: [ready(), ready(), ready("vertex"), probe("v38"), probe("legacy", "failed"), probe("v38-styled")] },
      { key: "only-vertex", takes: [ready("vertex"), ready("vertex"), ready("vertex"), probe("v38"), probe("legacy"), probe("v38-styled")] },
    ];
    const pairs = comparePairs(items);
    expect(pairs.map((p) => p.item.key)).toEqual(["probed", "only-vertex", "a", "b", "c"]);
    expect(pairs[0]).toMatchObject({ before: [0, 1], vertex: [2, 3, 5] }); // упавший вариант не показываем
    expect(pairs[1]).toMatchObject({ before: [], vertex: [0, 1, 2, 3, 4, 5] });
  });

  it("пять фраз — по одной на роль; в роли первой идёт фраза с прежним дублем (есть с чем сравнить)", () => {
    const it_ = (key: string, kind: string, ref: string, text: string, takes: unknown[] = []) => ({ key, kind, ref, text, takes: takes as { status: string }[] });
    const items = [
      it_("q1", "question", "roots-01", "Где вы родились?", [ready()]),
      it_("q2", "question", "love-01", "Как вы познакомились с мужем?", [ready("vertex")]),
      it_("q3", "question", "hardship-03", "Приходилось ли вашей семье переезжать далеко и начинать жизнь заново?", [ready()]),
      it_("q4", "question", "legacy-05", "Что самое важное вы хотите сказать внукам? Скажите так, как сказали бы им сами — своими словами.", [ready("vertex")]),
      it_("q5", "question", "work-02", "Расскажите о вашей первой работе: кем вы были и кто вас учил ремеслу?", [ready()]),
      it_("g", "bridge", "greeting", "Здравствуйте!", [ready()]),
      it_("p", "bridge", "pause", "Давайте немного передохнём.", [ready("vertex")]),
      it_("s", "bridge", "saved", "Спасибо, рассказ сохранён.", [ready()]),
      it_("r1", "bridge", "resume:roots", "Спасибо! Продолжим разговор о корнях вашей семьи."),
      it_("r2", "bridge", "resume:childhood", "Спасибо! Продолжим разговор о вашем детстве.", [ready("vertex")]),
    ];
    const picked = pickComparePhrases(items, ["love-01", "hardship-03"]);
    expect(picked.map((p) => [p.role, p.item.key])).toEqual([
      ["приветствие", "g"],
      ["мостик", "s"], // у «pause» прежнего дубля нет — берём мостик, у которого есть
      ["бережный вопрос", "q3"], // love-01 — только Vertex, hardship-03 — с прежним дублём
      ["возврат «Продолжим разговор о …»", "r2"], // прежних нет ни у кого — с готовыми дублями
      ["длинный вопрос", "q5"], // самые длинные q4 (только Vertex) и q3 (уже взят) — следующий с прежним дублем
    ]);
    expect(pickComparePhrases([], [])).toEqual([]);
  });

  it("настройка пробы: мусор — null, фраз не больше пяти", () => {
    expect(parseCompareSetting(null)).toBeNull();
    expect(parseCompareSetting({ spec_key: "k", phrases: [] })).toBeNull();
    const many = Array.from({ length: 9 }, (_, i) => ({ key: `k${i}`, role: "r" }));
    expect(parseCompareSetting({ spec_key: "k", phrases: [...many, { key: 1 }] })?.phrases).toHaveLength(5);
  });

  it("отчёт: средние по вариантам (сначала по дублям фразы, потом по фразам) и строки по фразам", () => {
    const pr = (speechSec: number, pitchSdSt: number) => ({ totalSec: speechSec + 0.5, speechSec, pauses: 1, pauseSec: 0.3, longestPauseSec: 0.3, pauseShare: 0.1, loudnessSdDb: 5, pitchHz: 200, pitchSdSt, pitchRangeSt: 4 });
    const phrases: ComparePhrase[] = [
      {
        key: "a",
        role: "приветствие",
        text: "Здравствуйте! Мы будем просто разговаривать — отвечайте, как вам удобно. Любой вопрос можно пропустить.",
        takes: [
          { group: "before", label: "прежний ключ, до Vertex", status: "ready", n: 1, playing: true, prosody: pr(6, 3) },
          { group: "before", label: "прежний ключ, до Vertex", status: "ready", n: 2, prosody: pr(8, 3) },
          { group: "v38", label: "Vertex · проба: v38 — как сейчас", status: "ready", n: 4, prosody: pr(5, 1) },
          { group: "legacy", label: "Vertex · проба: legacy — стиль словами", status: "failed", n: 5, prosody: null, error: "HTTP 400 | INVALID_ARGUMENT" },
          { group: "v38-styled", label: "Vertex · проба: v38 + стиль словами", status: "ready", n: 6, prosody: pr(6, 2) },
        ],
      },
      { key: "b", role: "мостик", text: "Спасибо.", takes: [{ group: "before", label: "прежний ключ, до Vertex", status: "ready", n: 1, prosody: pr(1, 3) }, { group: "v38", label: "Vertex · проба: v38 — как сейчас", status: "ready", n: 4, prosody: pr(1, 1) }] },
    ];
    expect(groupMean(phrases, "before")).toMatchObject({ phrases: 2, takes: 3, prosody: { speechSec: 4 } }); // (6 + 8) / 2 = 7; (7 + 1) / 2 = 4
    expect(groupMean(phrases, "legacy")).toMatchObject({ phrases: 0, takes: 0, prosody: null });
    const md = compareReport({ voice: "Sulafat", model: "gemini-3.8-flash-tts", env: "staging", phrases });
    expect(md).toContain("| Прежний ключ AI Studio (дубли библиотеки) | 2 / 3 | 4,00 |");
    expect(md).toContain("| (а) Vertex v38 — как сейчас, новый дубль | 2 / 2 | 3,00 |");
    expect(md).toContain("| (б) Vertex legacy — стиль словами | 0 / 0 | — |");
    expect(md).not.toContain("Vertex — дубли библиотеки"); // таких дублей нет — строки нет
    expect(md).toContain("1 · прежний ключ, до Vertex · играет");
    expect(md).toContain("не вышло: HTTP 400 / INVALID_ARGUMENT");
    expect(md).toContain("приветствие: «Здравствуйте! Мы будем просто разговаривать — отвечайте, …»");
  });
});

