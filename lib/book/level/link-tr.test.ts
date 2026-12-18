// ТР3: связка между главами на турецком — латиница, как у английской; «İ» не делит имя на два слова.
import { describe, expect, it } from "vitest";
import { checkLink, type LinkContext } from "./link";

const sources = "Ben İzmir'de doğdum. Annem öğretmendi, İstanbul'a sonra taşındık.\n\nOkula İzmir'de başladım. Öğretmenim İlknur Hanım beni severdi.";
// tr в ChapterLang добавляет lang-rules (ТР3, другой файл) — до него строкой
const ctx: LinkContext = { sources, chapterText: "Okula İzmir'de başladım.", titles: ["Çocukluk", "Kökler"], gender: "f", lang: "tr" as string as LinkContext["lang"] };

describe("ТР3: связка на tr", () => {
  it("латиница — не ошибка; кириллица не из историй — ошибка", () => {
    expect(checkLink("Ben İzmir'de doğdum, annem öğretmendi.", ctx).reasons.join(" ")).not.toMatch(/латинские буквы/);
    expect(checkLink("Ben в İzmir'de doğdum.", ctx).reasons.join(" ")).toMatch(/кириллица/);
  });

  it("имя с «İ» из историй — не новое имя; связка показывается как написана", () => {
    const r = checkLink("Ben İzmir'de doğdum, İstanbul'a sonra taşındık.", ctx);
    expect(r.reasons.join(" ")).not.toMatch(/имя или место/);
    if (r.ok) expect(r.link).toBe("Ben İzmir'de doğdum, İstanbul'a sonra taşındık.");
    expect(checkLink("Ben İzmir'de doğdum, Ankara'ya sonra taşındık.", ctx).reasons.join(" ")).toMatch(/имя или место.*Ankara/);
  });
});
