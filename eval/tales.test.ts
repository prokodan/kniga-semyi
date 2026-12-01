// #466: eval порога и объёма сказок — метрики без ИИ и прогон в mock (бесплатно).
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { loadPersona } from "./sim/persona";
import { EvalStore } from "./store";
import { coverage, flagKind, patronymicLeaks, renderTaleReport, repeatPairs, runTaleVolumes } from "./tales";

describe("метрики сказки", () => {
  it("повторы — пары страниц с общей тройкой слов", () => {
    expect(repeatPairs(["Мальчик ловил рыбу руками в канале.", "Зимой мама варила кукси.", "Летом мальчик ловил рыбу руками снова."])).toBe(1);
    expect(repeatPairs(["Раз два три.", "Четыре пять шесть."])).toBe(0);
  });

  it("покрытие — доля глав, чьё отличительное слово есть в сказке", () => {
    const chapters = [{ text_ru: "Мы жили в Уштобе у канала." }, { text_ru: "Мама варила кукси зимой." }, { text_ru: "Отец работал шофёром на автобазе." }];
    expect(coverage(chapters, "В Уштобе у канала мальчик ждал, пока мама сварит кукси.")).toBeCloseTo(2 / 3);
  });

  it("виды флажков и утечки отчеств", () => {
    expect(flagKind("стр. 2: страшное / грустное «войн…»")).toBe("scary");
    expect(flagKind("стр. 1: нет в главах — Алиса")).toBe("strangers");
    expect(flagKind("страниц 5, нужно 4")).toBe("pages");
    expect(patronymicLeaks("Девочка Анна Петровна пошла в школу.", "Ким Анна Петровна")).toBe(1);
  });

  it("mock: тестовая личность — сказки по 3 / 5 / 8 главам и отчёт", async () => {
    const ai = createRouter({ store: new EvalStore({}) });
    const r = await runTaleVolumes({ persona: loadPersona("saule"), ai });
    expect(r.available).toBeGreaterThanOrEqual(8);
    expect(r.runs.map((x) => x.chapters)).toEqual([3, 5, 8]);
    const md = renderTaleReport({ startedAt: "2026-12-01T10:00:00Z", mode: "mock", label: "тест", models: ["mock"], personas: [{ key: "saule", ...r }] });
    expect(md).toContain("| 8 | 1 |");
    expect(md).toContain("Порог фиксирует Данил");
  }, 60_000);
});
