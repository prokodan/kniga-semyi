// Л5b (#1373): лёгкая чистка запасного текста «словами рассказчика» — паразиты и повторы, только отдельно стоящие.
import { describe, expect, it } from "vitest";
import { cleanSpeech, speakerText } from "./speech";

describe("cleanSpeech — паразиты отдельным кусочком", () => {
  it("ru: «ну», «вот», «как бы», «это самое» между запятыми и в начале", () => {
    expect(cleanSpeech("Ну, мы пошли в лес. Там, вот, было темно.", "ru")).toBe("Мы пошли в лес. Там было темно.");
    expect(cleanSpeech("Отец, это самое, работал на заводе, как бы, мастером.", "ru")).toBe("Отец работал на заводе мастером.");
    expect(cleanSpeech("Пошли в лес, ну, а там было темно.", "ru")).toBe("Пошли в лес, а там было темно.");
  });

  it("ru: внутри смысла — не трогаем", () => {
    for (const t of ["Ну и что, что поздно.", "Вот дом, где я родился.", "Он как бы не слышал.", "Ну вот и всё."]) expect(cleanSpeech(t, "ru")).toBe(t);
  });

  it("kk: «енді», «яғни»; «ана» — только в середине со строчной (иначе это «мама»)", () => {
    expect(cleanSpeech("Енді, біз ауылға көштік.", "kk")).toBe("Біз ауылға көштік.");
    expect(cleanSpeech("Біз, яғни, ауылға көштік.", "kk")).toBe("Біз ауылға көштік.");
    expect(cleanSpeech("Әкем, ана, тракторшы болды.", "kk")).toBe("Әкем тракторшы болды.");
    expect(cleanSpeech("Ана, мен келдім.", "kk")).toBe("Ана, мен келдім.");
    expect(cleanSpeech("Ана келді.", "kk")).toBe("Ана келді.");
  });

  it("uk: «ну», «от», «значить»", () => {
    expect(cleanSpeech("Значить, ми переїхали. Батько, от, працював.", "uk")).toBe("Ми переїхали. Батько працював.");
    expect(cleanSpeech("От і все.", "uk")).toBe("От і все.");
  });

  it("en: «um», «uh» везде; «you know», «like» — только отдельно", () => {
    expect(cleanSpeech("Um, we moved. I uh went to school, you know, in town.", "en")).toBe("We moved. I went to school in town.");
    expect(cleanSpeech("She sang like a bird. I like it.", "en")).toBe("She sang like a bird. I like it.");
    expect(cleanSpeech("It was, like, cold.", "en")).toBe("It was cold.");
    expect(cleanSpeech("Do you know him?", "en")).toBe("Do you know him?");
  });

  it("ko: «그», «음», «뭐» отдельно; внутри слова — нет", () => {
    expect(cleanSpeech("음, 우리는 이사했어요. 그, 학교에 다녔어요.", "ko")).toBe("우리는 이사했어요. 학교에 다녔어요.");
    expect(cleanSpeech("그는 음식을 좋아했어요. 뭐 하세요?", "ko")).toBe("그는 음식을 좋아했어요. 뭐 하세요?");
  });

  it("tr (ТР3): «şey», «işte», «yani» отдельно — «İşte» с заглавной тоже; «bir şey» и «ıı» — по правилам", () => {
    expect(cleanSpeech("İşte, köye taşındık. Babam, şey, madende çalıştı.", "tr")).toBe("Köye taşındık. Babam madende çalıştı.");
    expect(cleanSpeech("Bir şey söyleyeyim. Ben ıı okula gittim.", "tr")).toBe("Bir şey söyleyeyim. Ben okula gittim.");
    expect(cleanSpeech("Evet evet, öyleydi.", "tr")).toBe("Evet evet, öyleydi.");
  });
});

describe("cleanSpeech — повторы", () => {
  it("заикание короткого слова — один раз; «да да», «нет нет» — как сказаны", () => {
    expect(cleanSpeech("Я я пошёл, и и вернулся.", "ru")).toBe("Я пошёл, и вернулся.");
    expect(cleanSpeech("Да да, так и было. Нет нет, не так.", "ru")).toBe("Да да, так и было. Нет нет, не так.");
    expect(cleanSpeech("I I went to the the shop.", "en")).toBe("I went to the shop.");
  });

  it("длинное слово повтором — интонация, не трогаем", () => {
    expect(cleanSpeech("Это было давно давно.", "ru")).toBe("Это было давно давно.");
    expect(cleanSpeech("Очень очень холодно.", "ru")).toBe("Очень очень холодно.");
  });
});

describe("speakerText", () => {
  it("каждый ответ своим абзацем, после чистки; язык без правил — как есть", () => {
    expect(speakerText(["Ну, мы жили в селе.", "  ", "Вот, отец, ну, работал."], "ru")).toBe("Мы жили в селе.\n\nОтец работал.");
    expect(speakerText(["Ну, a b"], "xx")).toBe("Ну, a b");
  });
});
