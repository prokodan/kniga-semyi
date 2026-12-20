// Л1d (флаг lang_live): чистые функции языка вопросов на экране записи.
import { describe, expect, it } from "vitest";
import { voicedSpokenLangs } from "@/lib/i18n/languages";
import { spokenChoicesV3, spokenOnFrom } from "@/lib/interview/start-choices";
import { askLangOf, chipNote, chipVoicedLangs, spokenIdOf, spokenLangsOf, startVoicedLangs } from "./question-lang";

describe("question-lang", () => {
  it("рассказ семьи → вариант листа", () => {
    expect(spokenIdOf(["ru", "koryo"])).toBe("ru,koryo");
    expect(spokenIdOf(["koryo", "ru"])).toBe("ru,koryo");
    expect(spokenIdOf(["ru"])).toBe("ru");
    expect(spokenIdOf(["ru", "kk"])).toBe("ru,kk");
    expect(spokenIdOf(["kk"])).toBe("kk");
    expect(spokenIdOf(["kk", "koryo"])).toBe("ru,kk"); // нет такого варианта — ближайший
    expect(spokenIdOf(undefined)).toBe("ru");
    expect(spokenIdOf([])).toBe("ru");
  });

  it("вариант листа → языки рассказа; казахский — только с флагом spoken_kk; чужой id — null", () => {
    expect(spokenLangsOf("ru", false)).toEqual(["ru"]);
    expect(spokenLangsOf("ru,koryo", false)).toEqual(["ru", "koryo"]);
    expect(spokenLangsOf("kk", false)).toBeNull();
    expect(spokenLangsOf("kk", true)).toEqual(["kk"]);
    expect(spokenLangsOf("ko", true)).toBeNull();
    expect(spokenLangsOf("", true)).toBeNull();
    expect(spokenLangsOf("ru; drop table", true)).toBeNull();
  });

  it("язык вопросов: по-казахски — только «По-казахски», остальное по-русски", () => {
    expect(askLangOf("kk")).toBe("kk");
    for (const id of ["ru", "ru,kk", "ru,koryo"]) expect(askLangOf(id)).toBe("ru");
  });
});

describe("З1 (#5): ▶ и пометка «текстом» — из реестра языков, а не жёстким списком", () => {
  const allOn = () => true;
  const choices = spokenChoicesV3(spokenOnFrom(allOn));

  it("каждый язык реестра с голосом и включённым флагом есть в листе с голосом (и ko тоже)", () => {
    const voiced = chipVoicedLangs(allOn, choices);
    const expected = voicedSpokenLangs(allOn).filter((l) => l !== "kk" && choices.some((c) => askLangOf(c.id) === l));
    expect(voiced).toEqual(expected);
    expect(voiced).toContain("ko");
    for (const l of ["en", "uk", "tr"]) expect(voiced).toContain(l);
  });

  it("у каждого такого языка — ▶ (клип готов) и нет пометки «вопросы будут текстом»", () => {
    const voiced = chipVoicedLangs(allOn, choices);
    const samples = Object.fromEntries(voiced.map((l) => [l, `https://clips.example/${l}.mp3`]));
    for (const l of voiced) {
      expect(chipNote(l, samples, voiced)).toEqual({ sample: `https://clips.example/${l}.mp3`, textOnly: false });
      // клипа ещё нет — образца нет, но и пометки «текстом» нет: голос звучит на экране записи
      expect(chipNote(l, {}, voiced)).toEqual({ textOnly: false });
    }
  });

  it("флаг языка выключен — языка нет среди голосовых", () => {
    const noKo = (f: string) => f !== "spoken_ko";
    expect(chipVoicedLangs(noKo, choices)).not.toContain("ko");
    expect(startVoicedLangs(noKo)).not.toContain("ko");
    expect(startVoicedLangs(allOn)).toEqual(expect.arrayContaining(["ko", "en", "uk", "tr"]));
  });

  it("язык без голоса — пометка «текстом»", () => {
    expect(chipNote("xx", {}, chipVoicedLangs(allOn, choices))).toEqual({ textOnly: true });
  });
});
