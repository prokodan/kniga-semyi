// Л1d (флаг lang_live): чистые функции языка вопросов на экране записи.
import { describe, expect, it } from "vitest";
import { askLangOf, spokenIdOf, spokenLangsOf } from "./question-lang";

describe("question-lang", () => {
  it("рассказ семьи → вариант листа", () => {
    expect(spokenIdOf(["ru", "koryo"])).toBe("ru,koryo");
    expect(spokenIdOf(["koryo", "ru"])).toBe("ru,koryo");
    expect(spokenIdOf(["ru"])).toBe("ru");
    expect(spokenIdOf(["ru", "kk"])).toBe("ru,kk");
    expect(spokenIdOf(["kk"])).toBe("kk");
    expect(spokenIdOf(["kk", "koryo"])).toBe("ru,kk"); // нет такого варианта — ближайший
    expect(spokenIdOf(undefined)).toBe("ru");
    expect(spokenIdOf([])).toBe("ru");
  });

  it("вариант листа → языки рассказа; казахский — только с флагом spoken_kk; чужой id — null", () => {
    expect(spokenLangsOf("ru", false)).toEqual(["ru"]);
    expect(spokenLangsOf("ru,koryo", false)).toEqual(["ru", "koryo"]);
    expect(spokenLangsOf("kk", false)).toBeNull();
    expect(spokenLangsOf("kk", true)).toEqual(["kk"]);
    expect(spokenLangsOf("ko", true)).toBeNull();
    expect(spokenLangsOf("", true)).toBeNull();
    expect(spokenLangsOf("ru; drop table", true)).toBeNull();
  });

  it("язык вопросов: по-казахски — только «По-казахски», остальное по-русски", () => {
    expect(askLangOf("kk")).toBe("kk");
    for (const id of ["ru", "ru,kk", "ru,koryo"]) expect(askLangOf(id)).toBe("ru");
  });
});
