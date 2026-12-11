// А5-2 (#1108, флаг accounts_v1): читатель видит книгу без кнопок правки — права экрана.
import { describe, expect, it } from "vitest";
import { capabilitiesFor, pageCapabilities, readerCapabilities } from "./capabilities";

describe("права экрана читателя", () => {
  it("читатель: ни правки, ни ответов в «Решениях», ни плиток покупок; голоса и ссылки — как у семьи", () => {
    const r = readerCapabilities(capabilitiesFor("family"));
    expect(r).toEqual({ canEdit: false, canDecide: false, showVoices: true, showTokens: true, adminActions: false });
  });

  it("pageCapabilities: может писать — всё как у семьи; нет — читатель; исходная таблица не меняется", () => {
    expect(pageCapabilities(true)).toEqual(capabilitiesFor("family"));
    expect(pageCapabilities(false).canEdit).toBe(false);
    expect(pageCapabilities(false).canDecide).toBe(false);
    expect(capabilitiesFor("family").canEdit).toBe(true);
  });
});
