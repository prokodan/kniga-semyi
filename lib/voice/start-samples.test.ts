// А2-доп (флаг start_v3, решение Данила 20.12): ▶ «послушать пример» на /start — образец первого вопроса для каждого языка со
// слоем голоса (реестр: hasVoice → voicedLangs), а не только ru / kk. Ссылки на клипы — подменные (без базы).
import { describe, expect, it } from "vitest";
import { questionVoiceLang, SPOKEN_CHOICES } from "@/lib/interview/start-choices";
import { hasVoice } from "@/lib/i18n/languages";
import { voicedLangs } from "./library-texts";
import { pickSamples, SAMPLE_TRY, sampleCandidates } from "./start-samples";

describe("образцы голоса /start по языкам", () => {
  const cands = sampleCandidates();

  it("кандидаты есть у ru и у каждого языка с голосом вопросов — до 5 текстов, без пустых", () => {
    const want = ["ru", ...voicedLangs()].sort();
    expect(Object.keys(cands).sort()).toEqual(want);
    for (const [lang, texts] of Object.entries(cands)) {
      expect(texts.length, lang).toBeGreaterThan(0);
      expect(texts.length, lang).toBeLessThanOrEqual(SAMPLE_TRY);
      for (const t of texts) expect(t.trim(), lang).not.toBe("");
    }
  });

  it("у каждого языка рассказа на /start с голосом вопросов есть кандидат образца (en, uk, ko, tr — тоже)", () => {
    for (const c of SPOKEN_CHOICES) {
      const lang = questionVoiceLang(c.id);
      if (hasVoice(lang)) expect(cands[lang as keyof typeof cands], c.id).toBeDefined();
    }
    for (const l of ["en", "uk", "ko", "tr"] as const) if (hasVoice(l)) expect(cands[l]?.length, l).toBeGreaterThan(0);
  });

  it("тексты на своём языке: ko — хангыль, en / tr — латиница, uk — кириллица (не русские вопросы)", () => {
    if (cands.ko) expect(cands.ko[0]).toMatch(/[\uAC00-\uD7A3]/);
    if (cands.en) expect(cands.en[0]).toMatch(/^[\x00-\x7F’“”—–…]+$/);
    if (cands.tr) expect(cands.tr[0]).not.toMatch(/[А-Яа-яЁё]/);
    if (cands.uk) expect(cands.uk[0]).not.toBe(cands.ru[0]);
  });

  it("образец — первый кандидат с готовым клипом; нет клипа — языка нет (экран покажет подпись)", () => {
    const links = [
      { text: cands.ru[1]!, url: "https://x/ru-2.mp3" },
      ...(cands.en ? [{ text: cands.en[0]!, url: "https://x/en-1.mp3" }] : []),
    ];
    const s = pickSamples(cands, links);
    expect(s.ru).toBe("https://x/ru-2.mp3");
    if (cands.en) expect(s.en).toBe("https://x/en-1.mp3");
    expect(s.ko).toBeUndefined();
    expect(pickSamples(cands, [])).toEqual({});
  });
});
