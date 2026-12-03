// #632: подпись «через кого синтезирован дубль» и подбор фраз для сравнения на слух.
import { describe, expect, it } from "vitest";
import { clipProvider, comparePairs, providerLabel, routeLabel } from "./compare";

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
