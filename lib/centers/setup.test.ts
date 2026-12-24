// Ц3: мастер — порядок шагов, «сделано» по данным, пропуск логотипа и сотрудников.
import { describe, expect, it } from "vitest";
import { SETUP_SKIP } from "@/lib/db/centers/apply/types";
import { currentStep, setupSteps, type SetupFacts } from "./setup";

const NONE: SetupFacts = { setupStep: 0, logo: false, langs: 0, members: 1, invites: 0, tablets: 0, books: 0, left: 5 };
const at = (f: Partial<SetupFacts>) => currentStep(setupSteps({ ...NONE, ...f }))?.id ?? null;

describe("первые шаги", () => {
  it("порядок: название и логотип → языки → сотрудники → планшет → первая книга", () => {
    expect(setupSteps(NONE).map((s) => s.id)).toEqual(["look", "langs", "people", "tablet", "book"]);
    expect(setupSteps(NONE).every((s) => s.href.includes("setup=1"))).toBe(true);
  });
  it("идём к первому несделанному; пропущенный не держит, но и не «сделан»", () => {
    expect(at({})).toBe("look");
    expect(at({ setupStep: SETUP_SKIP.logo })).toBe("langs");
    expect(at({ logo: true, langs: 2 })).toBe("people");
    expect(at({ logo: true, langs: 2, invites: 1 })).toBe("tablet");
    expect(at({ logo: true, langs: 2, setupStep: SETUP_SKIP.people })).toBe("tablet");
    expect(setupSteps({ ...NONE, setupStep: SETUP_SKIP.people }).find((s) => s.id === "people")).toMatchObject({ done: false, skipped: true });
  });
  it("на балансе пусто: пятый шаг ведёт к покупке книг, а не к планшету, который откажет", () => {
    const book = (f: Partial<SetupFacts>) => setupSteps({ ...NONE, ...f })[4];
    expect(book({ left: 0 })).toMatchObject({ id: "book", href: "/center/balance", need: "org_money", empty: true, done: false });
    for (const f of [{ left: 1 }, { left: null }, { left: 0, books: 1 }]) expect(book(f), JSON.stringify(f)).toMatchObject({ href: "/center/books?setup=1", need: "org_books", empty: false });
  });
  it("планшет и книгу пропустить нельзя; всё сделано — мастер пройден", () => {
    expect(setupSteps(NONE).filter((s) => s.skip).map((s) => s.id)).toEqual(["look", "people"]);
    expect(at({ logo: true, langs: 1, members: 2, tablets: 1 })).toBe("book");
    expect(at({ logo: true, langs: 1, members: 2, tablets: 1, books: 1 })).toBeNull();
  });
});
