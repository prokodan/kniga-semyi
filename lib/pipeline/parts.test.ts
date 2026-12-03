import { describe, expect, it } from "vitest";
import { audioPartsOf, joinTranscripts, partsDurationSec, toStoredParts } from "./parts";

describe("части длинной записи (#677 D)", () => {
  it("склейка: по порядку, через пробел, пустые части пропускаются", () => {
    expect(joinTranscripts(["Мы жили в Уштобе. ", "", "  Потом переехали.", null])).toBe("Мы жили в Уштобе. Потом переехали.");
    expect(joinTranscripts(["", "  "])).toBe("");
  });

  it("audio_parts: две и больше частей — список по порядку; пусто, одна часть или кривое — null (обычная запись)", () => {
    const sent = [
      { path: "f/s/story-1.m4a", durationSec: 300 },
      { path: "f/s/story-2.m4a", durationSec: 12.5 },
    ];
    const stored = toStoredParts(sent);
    expect(stored).toEqual([
      { index: 0, audio_url: "f/s/story-1.m4a", duration_sec: 300, transcript: null, status: "uploaded" },
      { index: 1, audio_url: "f/s/story-2.m4a", duration_sec: 12.5, transcript: null, status: "uploaded" },
    ]);
    expect(audioPartsOf({ audio_parts: [stored[1]!, stored[0]!] })).toEqual(stored);
    expect(audioPartsOf({})).toBeNull();
    expect(audioPartsOf({ audio_parts: null })).toBeNull();
    expect(audioPartsOf({ audio_parts: [stored[0]!] })).toBeNull();
    expect(audioPartsOf({ audio_parts: [{ index: 0, audio_url: "" }, stored[1]!] })).toBeNull();
    expect(audioPartsOf({ audio_parts: "нет" as never })).toBeNull();
  });

  it("длительность записи — сумма частей", () => {
    expect(partsDurationSec([{ durationSec: 300.04 }, { durationSec: 12.5 }])).toBe(312.54);
    expect(partsDurationSec([{ duration_sec: 300 }, { duration_sec: null }])).toBe(300);
  });
});
