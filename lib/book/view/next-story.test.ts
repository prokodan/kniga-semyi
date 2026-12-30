import { describe, expect, it } from "vitest";
import { storyForward } from "./next-story";
import type { BookView, SectionView, StoryRef } from "./types";

const ref = (id: string, patch: Partial<StoryRef> = {}): StoryRef => ({ id, title: id, state: "ready", href: `/chapter/${id}`, ...patch });
const section = (key: string, stories: StoryRef[], patch: Partial<SectionView> = {}) =>
  ({ key, status: stories.length ? "stories" : "none", stories, later: [], fragments: [], ...patch }) as unknown as SectionView;
const view = (sections: SectionView[]) => ({ sections, hrefs: { section: (k: string) => `/f/T/chapter/${k}` } }) as unknown as Pick<BookView, "sections" | "hrefs">;

describe("вперёд от рассказа (steps_forward)", () => {
  it("следующий готовый рассказ того же раздела; ещё не готовый и без страницы — пропускаем", () => {
    const v = view([section("roots", [ref("a"), ref("b", { state: "pending" }), ref("c", { href: null }), ref("d")])]);
    expect(storyForward(v, { id: "a", block: "roots" })).toEqual({ kind: "story", href: "/chapter/d" });
  });

  it("«Ещё в рассказах» — продолжение того же списка", () => {
    const v = view([section("roots", [ref("a")], { later: [ref("z")] })]);
    expect(storyForward(v, { id: "a", block: "roots" })).toEqual({ kind: "story", href: "/chapter/z" });
    expect(storyForward(v, { id: "z", block: "roots" })).toBeNull();
  });

  it("последний рассказ раздела — следующая глава, пустые пропускаем; дальше ничего нет — null", () => {
    const v = view([section("roots", [ref("a")]), section("childhood", []), section("love", [ref("l")])]);
    expect(storyForward(v, { id: "a", block: "roots" })).toEqual({ kind: "section", href: "/f/T/chapter/love" });
    expect(storyForward(v, { id: "l", block: "love" })).toBeNull();
  });

  it("рассказа в списке нет — раздел по его теме; раздела нет — null", () => {
    const v = view([section("roots", [ref("a")]), section("love", [ref("l")])]);
    expect(storyForward(v, { id: "x", block: "roots" })).toEqual({ kind: "section", href: "/f/T/chapter/love" });
    expect(storyForward(v, { id: "x", block: null })).toBeNull();
  });
});
