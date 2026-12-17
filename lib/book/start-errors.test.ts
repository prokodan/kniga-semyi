// Л5b (#1363): ошибки выбора языков — на языке интерфейса. Тексты берём у самого разбора анкеты: поменяется текст там —
// тест скажет, что правило здесь его больше не узнаёт.
import { describe, expect, it } from "vitest";
import { parseAnyBook, parseStartChoices, StartChoiceError } from "@/lib/interview/start-choices";
import { makeT } from "@/lib/i18n/translate";
import { sectionEyebrow, statusLabelOf } from "./view/build";
import { startChoiceMessage } from "./start-errors";

const errOf = (f: () => unknown): string => {
  try {
    f();
  } catch (e) {
    if (e instanceof StartChoiceError) return e.message;
    throw e;
  }
  throw new Error("ошибки нет");
};

describe("ошибки выбора языков книги", () => {
  const cases = [
    errOf(() => parseAnyBook("", true)),
    errOf(() => parseAnyBook("ru,ko,kk", true)),
    errOf(() => parseAnyBook("ru,ru", true)),
    errOf(() => parseAnyBook("ru,xx", true)),
  ];

  it("каждая ошибка разбора узнаётся и переводится на 5 языков", () => {
    for (const locale of ["en", "kk", "ko", "uk"] as const) {
      for (const msg of cases) expect(startChoiceMessage(msg, makeT(locale))).not.toBe(msg);
    }
  });

  it("по-русски — тот же текст, что был", () => {
    for (const msg of cases) expect(startChoiceMessage(msg, makeT("ru"))).toBe(msg);
  });

  it("неизвестный язык — название и список подставлены", () => {
    expect(startChoiceMessage(cases[3]!, makeT("en"))).toMatch(/^We don't make books in “xx” yet — please choose from the list \(.+\)$/);
  });

  it("«Кто ваша семья?» и язык рассказа", () => {
    const family = errOf(() => parseStartChoices({ packs: ["nope"], spoken: null, book: null } as never, true));
    expect(startChoiceMessage(family, makeT("ko"))).toBe(makeT("ko")("api.start.family"));
  });

  it("незнакомый текст — как есть", () => {
    expect(startChoiceMessage("Что-то другое", makeT("en"))).toBe("Что-то другое");
  });
});

describe("надзаголовок раздела на языке интерфейса", () => {
  it("по-русски — прежняя строка", () => {
    expect(sectionEyebrow({ number: 2, status: "stories" })).toBe("Глава 2 · рассказами");
    expect(sectionEyebrow({ number: null, status: "chapter" } as never)).toBe("Раздел книги");
  });

  it("на других языках — ключи словаря", () => {
    expect(sectionEyebrow({ number: 3, status: "assembling" }, "en")).toBe(`Chapter 3 · ${statusLabelOf("assembling", "en")}`);
    expect(statusLabelOf("stories", "kk")).not.toBe(statusLabelOf("stories", "ru"));
  });
});
