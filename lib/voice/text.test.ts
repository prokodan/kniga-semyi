import { describe, expect, it } from "vitest";
import { normalizeText, segmentText, splitSentences, spokenText, spokenTextOfInterview, textKey } from "./text";

describe("#572 разбиение текста на фразы", () => {
  it("по концу предложения, с кавычками и многоточием", () => {
    expect(splitSentences("Спасибо! Теперь давайте поговорим о вашем детстве. Где вы росли?")).toEqual([
      "Спасибо!",
      "Теперь давайте поговорим о вашем детстве.",
      "Где вы росли?",
    ]);
    expect(splitSentences("Давайте вернёмся к вопросу «Где вы родились?» — хочу уточнить.")).toEqual([
      "Давайте вернёмся к вопросу «Где вы родились?» — хочу уточнить.",
    ]);
    expect(splitSentences("  ")).toEqual([]);
  });

  it("нормализация: пробелы и неразрывные пробелы; ключ от нормализованного текста", () => {
    expect(normalizeText(" Где вы  родились? ")).toBe("Где вы родились?");
    expect(textKey("Где вы  родились?")).toBe(textKey("Где вы родились?"));
  });
});

describe("#572 куски: библиотека + живой синтез", () => {
  const lib = new Set([textKey("Спасибо, рассказ сохранён. Давайте дальше."), textKey("Где вы родились? Где тогда жила ваша семья?"), textKey("Если не хочется — можно пропустить.")]);
  const has = (k: string) => lib.has(k);

  it("мостик и вопрос из библиотеки — два куска, оба библиотечные (вопрос из двух фраз — целиком)", () => {
    const s = segmentText("Спасибо, рассказ сохранён. Давайте дальше. Где вы родились? Где тогда жила ваша семья?", has);
    expect(s.map((x) => x.kind)).toEqual(["library", "library"]);
    expect(s[1]!.text).toBe("Где вы родились? Где тогда жила ваша семья?");
  });

  it("мостик модели + вопрос с именем + бережная приписка: живое — одним куском, приписка — из библиотеки", () => {
    const s = segmentText("Как интересно. Вы говорили про Үштөбе. Каким был ваш дом? Если не хочется — можно пропустить.", has);
    expect(s).toEqual([
      { kind: "live", text: "Как интересно. Вы говорили про Үштөбе. Каким был ваш дом?" },
      { kind: "library", text: "Если не хочется — можно пропустить.", key: textKey("Если не хочется — можно пропустить.") },
    ]);
  });

  it("ничего нет в библиотеке — один живой кусок", () => {
    expect(segmentText("А кто был рядом с вами тогда?", has)).toEqual([{ kind: "live", text: "А кто был рядом с вами тогда?" }]);
  });
});

describe("#572 что озвучит экран после ответа API интервью", () => {
  const q = { ru: "Где вы родились?" };
  it("как RecordFlow / KioskSession: мостик + вопрос, уточнение — только текст", () => {
    expect(spokenTextOfInterview({ type: "followup", text: "А кто был рядом?", storyId: "s" })).toBe("А кто был рядом?");
    expect(spokenTextOfInterview({ type: "nextQuestion", question: q, bridge: "Спасибо.", pause: false })).toBe("Спасибо. Где вы родились?");
    expect(spokenTextOfInterview({ type: "blockDone", message: "Глава собрана", nextQuestion: q, bridge: "" })).toBe("Где вы родились?");
    expect(spokenTextOfInterview({ type: "blockDone", message: "Глава собрана", nextQuestion: null, bridge: "x" })).toBeNull();
    expect(spokenTextOfInterview({ type: "finished", message: "Спасибо" })).toBeNull();
  });

  it("старт сессии: уточнение или вопрос; предложение книги (paywall) не озвучивается", () => {
    expect(spokenTextOfInterview({ sessionId: "1", question: q, bridge: "Здравствуйте!" })).toBe("Здравствуйте! Где вы родились?");
    expect(spokenTextOfInterview({ sessionId: "1", question: q, followup: { text: "А когда?", storyId: "s" }, bridge: "Продолжим." })).toBe(
      "Продолжим. А когда?",
    );
    expect(spokenTextOfInterview({ sessionId: "1", question: q, paywall: { kind: "book", message: "…" } })).toBeNull();
    expect(spokenText(null, "  ")).toBeNull();
  });
});
