// Л4c (#1343 п. 4): находка «голос» → фраза студийной библиотеки для «Принять озвучку» в «Качестве».
import { describe, expect, it } from "vitest";
import { libraryTexts } from "@/lib/voice/library-texts";
import { quotedText, voicePhraseOf } from "./voice";

const finding = (src: string, text: string) => ({
  component: "voice" as const,
  fix: { kind: "none" as const, rule: "stress", src, wrong: "", right: "" },
  summary: `Голос: ударение — «${text}»`,
});

describe("Л4c: «Принять озвучку» у находки «голос»", () => {
  const en = libraryTexts().find((t) => t.lang === "en" && t.kind === "question")!;

  it("по адресу карточки библиотеки и по тексту фразы (карточка каталога / банка)", () => {
    expect(voicePhraseOf(finding(`phrase:library:${en.ref}`, en.text))).toMatchObject({ key: en.key, ref: en.ref, lang: "en" });
    expect(voicePhraseOf(finding("phrase:catalog:whatever", en.text))).toMatchObject({ key: en.key });
    expect(voicePhraseOf(finding("phrase:catalog:x", "Этой фразы нет в библиотеке, её говорит живой синтез"))).toBeNull();
    expect(voicePhraseOf({ ...finding(`phrase:library:${en.ref}`, en.text), component: "glossary" as never })).toBeNull();
  });

  it("текст из описания — последние «…»", () => {
    expect(quotedText("Голос: темп — «Где вы родились?»")).toBe("Где вы родились?");
    expect(quotedText("без кавычек")).toBeNull();
  });
});
