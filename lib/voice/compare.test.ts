// #632: подпись «через кого синтезирован дубль» и подбор фраз для сравнения на слух.
import { describe, expect, it } from "vitest";
import { clipProvider, comparePairs, isProbeClip, providerLabel, routeLabel } from "./compare";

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

describe("#762 уборка пробы: под признак подходят только пробные дубли", () => {
  it("номер дубля 900–902 и пометка варианта — да; дубли библиотеки, живые фразы и пробы голосов — нет", () => {
    expect(isProbeClip({ kind: "library", take: 900, audio: { provider: "vertex", variant: "v38" } })).toBe(true);
    expect(isProbeClip({ kind: "library", take: 902, audio: { provider: "vertex", variant: "v38-styled" } })).toBe(true);
    expect(isProbeClip({ kind: "library", take: 901, audio: { provider: "vertex", variant: "legacy" } })).toBe(true); // и упавший
    expect(isProbeClip({ kind: "library", take: 0, audio: { provider: "vertex" } })).toBe(false);
    expect(isProbeClip({ kind: "library", take: 2, audio: { provider: "vertex", variant: "v38" } })).toBe(false); // номер дубля библиотеки
    expect(isProbeClip({ kind: "library", take: 900, audio: { provider: "vertex" } })).toBe(false); // трёхсотый раунд без пометки — не проба
    expect(isProbeClip({ kind: "live", take: 900, audio: { variant: "v38" } })).toBe(false);
    expect(isProbeClip({ kind: "audition", take: 1000901, audio: null })).toBe(false);
    expect(isProbeClip(null)).toBe(false);
  });
});

