// 1Б (#1931): запись родного на любом языке книги правится на нём самом — редактор получает lang; русский — без lang, как у историй.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ALL_BOOK_LANGS } from "./langs";

const run = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@/lib/ai", () => ({ ai: { run } }));

import { transcribeFamilyVoice } from "./family-voice";

const voice = { familyId: "11111111-1111-4111-8111-111111111111", audio: new Uint8Array([1]), mime: "audio/webm", durationSec: 5, speaker: "Анна Т., внучка", question: "Расскажите" };

beforeEach(() => run.mockReset());

describe("transcribeFamilyVoice: язык правки", () => {
  it.each(ALL_BOOK_LANGS)("запись на %s", async (lang) => {
    run.mockResolvedValueOnce({ text: "слова", language: `${lang}-XX` }).mockResolvedValueOnce({ text_ru: "Слова." });
    expect(await transcribeFamilyVoice(voice)).toEqual({ transcript: "слова", text: "Слова.", lang });
    const [step, input] = run.mock.calls[1]!;
    expect(step).toBe("edit");
    expect((input as { lang?: string }).lang).toBe(lang === "ru" ? undefined : lang);
  });
});
