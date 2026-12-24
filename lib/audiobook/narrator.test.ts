// [А4]: диктор аудиокниги — мужской или женский (/admin/voice). Сохранённые до 24.12 настройки звучат как раньше.
import { describe, expect, it } from "vitest";
import { DEFAULT_MALE_VOICE, FEMALE_VOICE, narratorVoiceFor, parseAudiobookSetting, withNarrator } from "./narrator";

describe("[А4] диктор аудиокниги", () => {
  it("не выбран (как лежит в базе сейчас) — по полу рассказчика", () => {
    for (const saved of [null, {}, { male_voice: "Iapetus", daily_usd: 5 }, { narrator: "кто-то" }]) {
      const s = parseAudiobookSetting(saved);
      expect(s).not.toHaveProperty("narrator");
      expect(narratorVoiceFor("f", s)).toBe(FEMALE_VOICE);
      expect(narratorVoiceFor(null, s)).toBe(FEMALE_VOICE);
      expect(narratorVoiceFor("m", s)).toBe(s.maleVoice);
    }
  });

  it("выбран — один на все книги", () => {
    const f = parseAudiobookSetting(withNarrator({}, "f"));
    const m = parseAudiobookSetting(withNarrator({ male_voice: "Algieba" }, "m"));
    for (const g of ["f", "m", null] as const) {
      expect(narratorVoiceFor(g, f)).toBe(FEMALE_VOICE);
      expect(narratorVoiceFor(g, m)).toBe("Algieba");
    }
    expect(narratorVoiceFor("f", parseAudiobookSetting({ narrator: "m" }))).toBe(DEFAULT_MALE_VOICE);
  });

  it("смена диктора не трогает мужской голос, бюджет и темп; «по рассказчику» убирает выбор", () => {
    const saved = { male_voice: "Iapetus", daily_usd: 5, per_min: 12 };
    expect(withNarrator(saved, "m")).toEqual({ ...saved, narrator: "m" });
    expect(withNarrator({ ...saved, narrator: "m" }, "auto")).toEqual(saved);
    expect(withNarrator(null, "f")).toEqual({ narrator: "f" });
  });
});
