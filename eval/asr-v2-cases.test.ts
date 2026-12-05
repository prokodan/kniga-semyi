// asr_v2: кейсы «до / после» на ошибки расшифровки staging 05.12 (Торнике, веке, Софрос, Тэнг).
import { describe, expect, it } from "vitest";
import { ASR_V2_CASES, checkAsrV2Case, renderAsrV2Cases, runAsrV2Cases } from "./asr-v2-cases";

describe("asr_v2 кейсы eval", () => {
  it("до (флаг выключен) — ни одного правила; книжная закрывает все 4; живая с контекстом — все, кроме фамилии", () => {
    const r = runAsrV2Cases();
    expect(r.before.filter((x) => x.ok)).toHaveLength(0);
    expect(r.book.every((x) => x.ok)).toBe(true);
    expect(r.live.filter((x) => !x.ok).map((x) => x.id)).toEqual(["ten"]);
  });

  it("строка комментария — 🟢 и до / после, без 🔴", () => {
    const text = renderAsrV2Cases();
    expect(text).toMatch(/^🟢 .*до 0 из 4 → живая с контекстом 3 из 4, книжная 4 из 4/);
    expect(text).not.toContain("🔴");
    expect(text.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Кейс") && !l.startsWith("| ---"))).toHaveLength(ASR_V2_CASES.length);
  });

  it("кейс без правила в промпте — ❌ с причиной", () => {
    const r = checkAsrV2Case({ id: "x", said: "а", heard: "б", question: "?", prev: "…", rule: "нет такого правила" }, "book");
    expect(r.ok).toBe(false);
    expect(r.missing[0]).toContain("нет такого правила");
  });
});
