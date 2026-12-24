// Р2б: когда спрашиваем «Сейчас записываем: … Верно?» — запись из другой книги, о каждой книге один раз за сеанс.
import { describe, expect, it } from "vitest";
import { parseBookSession, recordVerdict, withOk, withSeen, type BookSession } from "./book-session";

const empty: BookSession = { seen: [], ok: [] };

describe("вопрос перед записью", () => {
  it("одна книга за сеанс — без вопроса", () => {
    expect(recordVerdict(empty, "a")).toBe("pass");
    expect(recordVerdict(withSeen(empty, "a"), "a")).toBe("pass");
  });
  it("из книги А перешли на запись в Б — спрашиваем; после «Да» — больше нет, и в А тоже", () => {
    let s = withOk(empty, "a"); // записывали в А
    expect(recordVerdict(s, "b")).toBe("ask");
    s = withOk(s, "b");
    expect(recordVerdict(s, "b")).toBe("pass");
    expect(recordVerdict(s, "a")).toBe("pass");
  });
  it("книгу А только открыли, записывать пришли после Б — спрашиваем и про А", () => {
    const s = withSeen(withSeen(empty, "a"), "b");
    expect(recordVerdict(s, "a")).toBe("ask");
    expect(recordVerdict(s, "b")).toBe("ask");
  });
  it("третья книга — свой вопрос", () => {
    const s = withOk(withOk(empty, "a"), "b");
    expect(recordVerdict(s, "c")).toBe("ask");
  });
  it("битое хранилище — пустой сеанс", () => {
    for (const raw of [null, undefined, "", "{", "5", '{"seen":"x"}', '{"seen":[1],"ok":null}']) expect(parseBookSession(raw)).toEqual(empty);
    expect(parseBookSession('{"seen":["a"],"ok":["a"]}')).toEqual({ seen: ["a"], ok: ["a"] });
  });
});
