// #340 / #373: экран ожидания главы — докупленный третий язык называется рядом со вторым; два языка — как было.
// Шаг и сообщение теперь из lib/pipeline/langs (одно место и для сервера, и для экрана).
import { describe, expect, it } from "vitest";
import { translatingMessage, translatingStep, translatingTargetsPhrase } from "@/lib/pipeline/langs";

describe("экран ожидания: языки перевода (#340, #373)", () => {
  it("RU + KR, RU + KZ, только RU — прежние подписи", () => {
    expect(translatingStep(["ru", "ko"])).toBe("Переводим на корейский");
    expect(translatingStep(["ru", "kk"])).toBe("Переводим на казахский");
    expect(translatingStep(["ru"])).toBeNull();
    expect(translatingTargetsPhrase(["ru"])).toBeNull();
  });

  it("докупленный язык — оба языка перевода, в порядке книги", () => {
    expect(translatingStep(["ru", "ko", "kk"])).toBe("Переводим на корейский и казахский");
    expect(translatingStep(["ru", "kk", "ko"])).toBe("Переводим на казахский и корейский");
    expect(translatingMessage(["ru", "ko", "kk"])).toBe("Переводим главу на корейский и казахский…");
    expect(translatingStep(["ru", "ko", "ko"])).toBe("Переводим на корейский");
  });
});
