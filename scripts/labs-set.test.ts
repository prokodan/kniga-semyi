// П4: workflow labs-set — флаги одной семьи (families.labs): план «было → стало» и защиты. База — в scripts/labs-set.ts.
import { describe, expect, it } from "vitest";
import { familyPrefix, labsSummary, planLabs } from "./labs-set";

describe("labs-set · план", () => {
  it("add «имя» включает семье и снимает запрет «!имя»; remove — убирает запись", () => {
    const p = planLabs(["!audiobook_v1", "book_editions"], "audiobook_v1,family_recipe", "book_editions");
    expect(p).toMatchObject({ error: null, changed: true, after: ["audiobook_v1", "family_recipe"], added: ["audiobook_v1", "family_recipe"], removed: ["book_editions"] });
  });

  it("add «!имя» — выключить семье поверх окружения (и снять «имя»)", () => {
    expect(planLabs(["audiobook_v1"], "!audiobook_v1").after).toEqual(["!audiobook_v1"]);
  });

  it("уже так — без изменений; book_native_lang семье можно (это не FLAGS_ON)", () => {
    expect(planLabs(["jobs_v2"], "jobs_v2", "bot_v2")).toMatchObject({ changed: false, noop: ["jobs_v2", "bot_v2"] });
    expect(planLabs([], "book_native_lang")).toMatchObject({ error: null, after: ["book_native_lang"] });
  });

  it("отказ: пусто, неизвестное имя, одно имя в add и remove", () => {
    expect(planLabs([], "", "").error).toMatch(/ничего не выбрано/);
    expect(planLabs([], "audiobok_v1").error).toMatch(/нет такого флага/);
    expect(planLabs([], "!nope").error).toMatch(/нет такого флага/);
    expect(planLabs([], "jobs_v2", "jobs_v2").error).toMatch(/и в add, и в remove/);
  });

  it("короткий id семьи: 8+ hex, регистр не важен; иначе — null", () => {
    expect(familyPrefix("ABCDEF12")).toBe("abcdef12");
    expect(familyPrefix("abcdef12-3456-7890-abcd-ef1234567890")).toBe("abcdef12-3456-7890-abcd-ef1234567890");
    for (const bad of ["abc", "zzzzzzzz", "abcdef12'; drop", "", null]) expect(familyPrefix(bad)).toBeNull();
  });

  it("Summary — только короткий id и имена флагов", () => {
    const md = labsSummary(planLabs([], "audiobook_v1"), { target: "prod", family: "abcdef12", dryRun: true });
    expect(md).toContain("семья abcdef12");
    expect(md).toContain("labs стало | `audiobook_v1`");
    expect(md).toContain("dry run");
  });
});
