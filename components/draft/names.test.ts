// #412 (флаг family_review): правка в тексте главы → словарь; цитата и абзац — одно предложение.
import { describe, expect, it } from "vitest";
import type { FamilyEntity } from "@/lib/types";
import { findSpan, syncQuoteFromText, syncTextFromQuote } from "./draft";
import { applyRenames, renamesFromDraft } from "./names";

const ent = (id: string, name_ru: string, extra: Partial<FamilyEntity> = {}) => ({ id, kind: "person" as const, name_ru, source: "auto" as const, story_ids: ["s1"], ...extra });

describe("правка имени в тексте главы → словарь", () => {
  const before = { title: "Учительница", quote: "", text_ru: "Зейнеп кызы литература вела. Она так читала, что мальчишки затихали." };

  it("«Зейнеп кызы» → «Зейнеп Касымкызы» в тексте — переименовать запись словаря", () => {
    const after = { ...before, text_ru: "Зейнеп Касымкызы литература вела. Она так читала, что мальчишки затихали." };
    expect(renamesFromDraft(before, after, [ent("z", "Зейнеп кызы"), ent("o", "Ербол")])).toEqual([{ id: "z", from: "Зейнеп кызы", to: "Зейнеп Касымкызы" }]);
  });

  it("соседние правки слились в один кусок — пословно", () => {
    const after = { ...before, text_ru: "Зейнеп Касымкызы литературу вела. Она так читала, что мальчишки затихали." };
    expect(renamesFromDraft(before, after, [ent("z", "Зейнеп кызы")])).toEqual([{ id: "z", from: "Зейнеп кызы", to: "Зейнеп Касымкызы" }]);
  });

  it("правка не про имя, падежная форма или имя другой записи — словарь не трогаем", () => {
    const other = { ...before, text_ru: "Зейнеп кызы литературу преподавала. Она так читала, что мальчишки затихали." };
    expect(renamesFromDraft(before, other, [ent("z", "Зейнеп кызы")])).toEqual([]);
    const vova = { title: "", quote: "", text_ru: "У Вовы был ЗИЛ." };
    expect(renamesFromDraft(vova, { ...vova, text_ru: "У Володи был ЗИЛ." }, [ent("v", "Вова")])).toEqual([]);
    const after = { ...before, text_ru: "Ербол литература вела. Она так читала, что мальчишки затихали." };
    expect(renamesFromDraft(before, after, [ent("z", "Зейнеп кызы"), ent("e", "Ербол")])).toEqual([]);
  });

  it("оставшееся прежнее написание в этой же главе — тоже на новое", () => {
    const fields = { title: "Зейнеп кызы", quote: "", text_ru: "Зейнеп Касымкызы вела. Потом Зейнеп кызы ушла." };
    expect(applyRenames(fields, [{ id: "z", from: "Зейнеп кызы", to: "Зейнеп Касымкызы" }])).toEqual({
      title: "Зейнеп Касымкызы",
      quote: "",
      text_ru: "Зейнеп Касымкызы вела. Потом Зейнеп Касымкызы ушла.",
    });
  });
});

describe("цитата и абзац — одно предложение", () => {
  const text = "Айжан назвала әже Бибігүл — так положено, старшая имя даёт. А сына мы Ерлан назвали.";
  const quote = "«Айжан назвала әже Бибігүл — так положено, старшая имя даёт»";

  it("findSpan: по словам, без кавычек и знаков", () => {
    const s = findSpan(text, quote)!;
    expect(text.slice(s.start, s.end)).toBe("Айжан назвала әже Бибігүл — так положено, старшая имя даёт");
    expect(findSpan(text, "совсем другое")).toBeNull();
  });

  it("правка предложения в абзаце — цитата так же (кавычки цитаты остаются)", () => {
    const next = text.replace("әже Бибігүл", "әжем Бибігүл");
    expect(syncQuoteFromText(text, next, quote)).toBe("«Айжан назвала әжем Бибігүл — так положено, старшая имя даёт»");
  });

  it("правка вне цитаты или через её границу — цитата прежняя", () => {
    expect(syncQuoteFromText(text, text.replace("Ерлан", "Ерлен"), quote)).toBe(quote);
    expect(syncQuoteFromText(text, text.replace("даёт. А сына", "даёт, а сына"), quote)).toBe(quote);
  });

  it("правка цитаты — абзац так же; правка кавычек цитаты абзац не трогает", () => {
    const next = quote.replace("старшая", "старшая в роду");
    expect(syncTextFromQuote(quote, next, text)).toBe(text.replace("старшая имя", "старшая в роду имя"));
    expect(syncTextFromQuote(quote, quote.replace("»", "».»"), text)).toBe(text);
    expect(syncTextFromQuote(quote, "", text)).toBe(text);
  });

  it("в абзаце предложение написано иначе (другие знаки) — абзац не трогаем", () => {
    const t2 = text.replace(" — так", ", так");
    expect(syncTextFromQuote(quote, quote.replace("старшая", "старшая в роду"), t2)).toBe(t2);
  });
});

// Л5b (#1375, флаг book_any_lang): правка имени в оригинале истории на языке рассказа → словарь, формы — по правилам языка.
describe("правка имени в оригинале на языке рассказа → словарь", () => {
  it("kk: имя с аффиксом, прежнее написание в той же главе — тоже на новое", () => {
    const before = { title: "", quote: "", text_ru: "Асан келді. Асанға хат жаздым." };
    const after = { title: "", quote: "", text_ru: "Хасан келді. Асанға хат жаздым." };
    const r = renamesFromDraft(before, after, [ent("e1", "Асан")], "kk");
    expect(r).toEqual([{ id: "e1", from: "Асан", to: "Хасан", field: "name_ru" }]);
    expect(applyRenames(after, r, "kk").text_ru).toBe("Хасан келді. Хасанға хат жаздым.");
  });

  it("ko: корейское написание записи (name_ko), 조사 по 받침", () => {
    const before = { title: "", quote: "", text_ru: "영숙이 왔다. 영숙은 웃었다." };
    const after = { title: "", quote: "", text_ru: "영수가 왔다. 영숙은 웃었다." };
    const r = renamesFromDraft(before, after, [ent("e1", "Ёнсук", { name_ko: "영숙" })], "ko");
    expect(r).toEqual([{ id: "e1", from: "영숙", to: "영수", field: "name_ko" }]);
    expect(applyRenames(after, r, "ko").text_ru).toBe("영수가 왔다. 영수는 웃었다.");
  });

  it("ru — как было: поля field нет", () => {
    const r = renamesFromDraft({ title: "", quote: "", text_ru: "Вова пришёл." }, { title: "", quote: "", text_ru: "Володя пришёл." }, [ent("e1", "Вова")]);
    expect(r).toEqual([{ id: "e1", from: "Вова", to: "Володя" }]);
  });
});
