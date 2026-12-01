// #439: подписи рядов древа — по базовой паре языков книги (первые два), докупленный язык их не меняет.
import { describe, expect, it } from "vitest";
import { uiLangs } from "@/lib/pipeline/langs";
import { rowLang, rowTitle } from "./rows";

describe("подписи древа по базовой паре (#439)", () => {
  it("книга из двух языков — как было", () => {
    expect(rowLang(["ru", "ko"])).toBe("ko");
    expect(rowLang(["ru", "kk"])).toBe("kk");
    expect(rowLang(["ru"])).toBeNull();
  });
  it("RU + KZ с докупленным корейским — казахские ряды, не корейские", () => {
    expect(rowLang(uiLangs(["ru", "kk", "ko"]))).toBe("kk");
    expect(rowLang(["ru", "kk", "ko"])).toBe("kk");
    expect(rowTitle(-1, rowLang(["ru", "kk", "ko"]))).toEqual({ ru: "Родители", second: "Ата-ана", lang: "kk" });
  });
  it("RU + KR с докупленным казахским — корейские, как RU + KR", () => {
    expect(rowLang(["ru", "ko", "kk"])).toBe("ko");
  });
});
