import { describe, expect, it } from "vitest";
import { bookHrefFromPath } from "./book-href";

const T = "a".repeat(32);

describe("bookHrefFromPath (#824)", () => {
  it("токен семьи в пути → /f/<токен>", () => {
    expect(bookHrefFromPath(`/f/${T}/chapter/nonexistent`)).toBe(`/f/${T}`);
    expect(bookHrefFromPath(`/record/${T}`)).toBe(`/f/${T}`);
    expect(bookHrefFromPath(`/extras/${T}/tale2`)).toBe(`/f/${T}`);
    expect(bookHrefFromPath(`/book/${T}?x=1`)).toBe(`/f/${T}`);
  });
  it("нет токена или чужой маршрут → null", () => {
    expect(bookHrefFromPath("/")).toBeNull();
    expect(bookHrefFromPath(null)).toBeNull();
    expect(bookHrefFromPath("/f/short")).toBeNull();
    expect(bookHrefFromPath(`/listen/${T}`)).toBeNull();
    expect(bookHrefFromPath(`/admin/${T}`)).toBeNull();
  });
});
