// #762 «Единый голос»: играющие дубли библиотеки — той же моделью, голосом, стилем и путём синтеза, что живые фразы.
import { describe, expect, it } from "vitest";
import { voiceUnity } from "./unity";

const SPEC = { model: "gemini-3.8-flash-tts", voice: "Gacrux", style: "тепло" };
const clip = (o: Record<string, unknown> = {}) => ({ status: "ready", voice: "Gacrux", style: "тепло", model: "gemini-3.8-flash-tts", used_model: "gemini-3.8-flash-tts", audio: { provider: "vertex" }, ...o });
const item = (key: string, takes: (ReturnType<typeof clip> | null)[], chosen: number | null = null) => ({ key, text: `фраза ${key}`, row: takes.length ? { chosen } : null, takes });
const OLD = clip({ audio: { kbps: 64 } }); // дубль до 03.12: провайдер не записан — ключ Gemini API

describe("#762 «Единый голос»", () => {
  it("✓ — все играющие дубли сделаны выбранным голосом через первый провайдер маршрута", () => {
    const u = voiceUnity([item("a", [clip(), clip(), clip()]), item("b", [OLD, clip(), clip()], 1)], SPEC, "vertex");
    expect(u).toMatchObject({ ok: true, checked: 2, missing: 0, mismatched: [], providerName: "Vertex" });
  });

  it("смотрим только играющий дубль: выбранный, а не выбран — лучший (отметок нет — первый)", () => {
    const u = voiceUnity([item("first-old", [OLD, clip(), clip()]), item("chosen-old", [clip(), clip(), OLD], 2), item("other-old", [clip(), OLD, OLD], 0)], SPEC, "vertex");
    expect(u.ok).toBe(false);
    expect(u.mismatched).toEqual([
      { key: "first-old", text: "фраза first-old", take: 1, reasons: ["сделан через ключ Gemini API"] },
      { key: "chosen-old", text: "фраза chosen-old", take: 3, reasons: ["сделан через ключ Gemini API"] },
    ]);
  });

  it("другая модель (запасная), голос или стиль — тоже не единый голос", () => {
    const u = voiceUnity(
      [
        item("fallback", [clip({ used_model: "gemini-3.8-flash-lite-tts" })]),
        item("voice", [clip({ voice: "Sulafat" })]),
        item("style", [clip({ style: "бодро" })]),
        item("via-key", [clip({ audio: { provider: "gemini" } })]),
      ],
      SPEC,
      "vertex",
    );
    expect(u.mismatched.map((m) => [m.key, m.reasons])).toEqual([
      ["fallback", ["модель gemini-3.8-flash-lite-tts"]],
      ["voice", ["голос Sulafat"]],
      ["style", ["другой стиль"]],
      ["via-key", ["сделан через ключ Gemini API"]],
    ]);
  });

  it("фразы без готового играющего дубля — не нарушение: они звучат живым синтезом тем же голосом", () => {
    const u = voiceUnity([item("none", []), item("pending", [clip({ status: "pending" }), clip(), clip()], 0), item("ok", [clip()])], SPEC, "vertex");
    expect(u).toMatchObject({ ok: true, checked: 1, missing: 2 });
  });

  it("маршрут идёт через ключ Gemini API — дубли Vertex не подходят, старые подходят; маршрут не прочитан — путь не проверяем", () => {
    expect(voiceUnity([item("a", [OLD]), item("b", [clip()])], SPEC, "gemini").mismatched.map((m) => [m.key, m.reasons])).toEqual([["b", ["сделан через Vertex"]]]);
    expect(voiceUnity([item("a", [OLD]), item("b", [clip()])], SPEC, null)).toMatchObject({ ok: true, provider: null, providerName: null });
  });

  it("заглушка ИИ: модель хэша «mock:<модель>», провайдер mock", () => {
    const mock = clip({ model: "mock:gemini-3.8-flash-tts", used_model: "mock", audio: { provider: "mock" } });
    expect(voiceUnity([item("a", [mock])], { ...SPEC, model: "mock:gemini-3.8-flash-tts" }, "mock").ok).toBe(true);
  });
});
