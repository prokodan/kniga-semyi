// Л4d (#1342): песочница и «Книга: сравнение» — настоящая сборка двумя путями по персонажам eval и демо-семьям; живые семьи —
// никогда (ошибка до чтения рассказов и до ИИ). Персонажи в бандле совпадают с eval/personas/langs.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { MemoryLangsStore } from "@/lib/db/langs/types";
import { GEN_PATH, renderPersonas } from "./gen-personas";
import { langPersonas, personasOf } from "./personas";
import { TwoWaysError, demoSubjects, parseSubject, personaSubjects, runTwoWays, subjectSource } from "./two-ways";

vi.mock("server-only", () => ({}));

const FAM = "aaaaaaaa-1111-4111-8111-111111111111";
const ST = "bbbbbbbb-2222-4222-8222-222222222222";

describe("персонажи eval в бандле", () => {
  it("personas.gen.ts = eval/personas/langs (иначе: npx tsx lib/review/n2/gen-personas.ts)", () => {
    expect(readFileSync(GEN_PATH, "utf8") === renderPersonas(), "personas.gen.ts устарел").toBe(true);
  });
  it("по два персонажа на kk, ko, en, uk, у каждого — главы с ответами", () => {
    for (const l of ["kk", "ko", "en", "uk", "tr"] as const) expect(personasOf(l).length, l).toBeGreaterThanOrEqual(2);
    for (const p of langPersonas()) expect(p.chapters.length, p.key).toBeGreaterThan(0);
    expect(personaSubjects().every((s) => s.key.startsWith("p:") && s.langs.length === 1)).toBe(true);
  });
});

describe("сборка двумя путями — только вымышленные и демо", () => {
  it("ключи: персонаж, демо «d:<uuid>:<uuid>»; остальное — null", () => {
    expect(parseSubject("p:sunja-ko")).toEqual({ kind: "persona", persona: "sunja-ko" });
    expect(parseSubject("p:нет-такого")).toBeNull();
    expect(parseSubject(`d:${FAM}:${ST}`)).toEqual({ kind: "demo", familyId: FAM, storytellerId: ST });
    expect(parseSubject(FAM)).toBeNull();
    expect(parseSubject("fic-ushtobe-1941")).toBeNull();
  });

  it("живая семья — ошибка ДО чтения рассказов (loadDemo не зовётся)", async () => {
    const store = new MemoryLangsStore();
    store.demoFamilies.set(FAM, false);
    const loadDemo = vi.fn();
    await expect(subjectSource(`d:${FAM}:${ST}`, "roots", { store, loadDemo })).rejects.toThrow(TwoWaysError);
    // нет хранилища — тоже нельзя: is_demo не проверить
    await expect(subjectSource(`d:${FAM}:${ST}`, "roots", { store: null, loadDemo })).rejects.toThrow(/живые семьи/);
    expect(loadDemo).not.toHaveBeenCalled();
  });

  it("демо-семья — читает главу; список демо — из хранилища", async () => {
    const store = new MemoryLangsStore();
    store.demoFamilies.set(FAM, true);
    store.demos = [{ family_id: FAM, storyteller_id: ST, block: "childhood", spoken: ["ru", "ko"] }];
    const subs = await demoSubjects(store);
    expect(subs).toEqual([expect.objectContaining({ key: `d:${FAM}:${ST}`, kind: "demo", langs: ["ko"], blocks: ["childhood"] })]);
    const loadDemo = vi.fn(async () => ({ block: "childhood" as const, storytellerName: "Демо", gender: null, packs: ["general"], stories: [], entities: [] }));
    await expect(subjectSource(`d:${FAM}:${ST}`, "childhood", { store, loadDemo })).rejects.toThrow(/нет готовых рассказов/);
    expect(loadDemo).toHaveBeenCalledTimes(1);
  });

  it("персонаж ko — две главы заглушкой ИИ, бесплатно; на ступени off собирает как eval; ru — нечего сравнивать", async () => {
    const r = await runTwoWays({ subject: "p:sunja-ko", lang: "ko", block: "roots" }, { store: null, real: false, stage: "eval" });
    expect(r.mode).toBe("mock");
    expect(r.chapters.story.trim()).not.toBe("");
    expect(r.chapters.via_ru.trim()).not.toBe("");
    expect(r.calls).toBeGreaterThanOrEqual(3);
    expect(r.usd).toBeGreaterThan(0);
    const off = await runTwoWays({ subject: "p:sunja-ko", lang: "ko", block: "roots" }, { store: null, real: false, stage: "off" });
    expect(off.stage).toBe("off");
    expect(off.chapters.story).toBe(r.chapters.story);
    await expect(runTwoWays({ subject: "p:sunja-ko", lang: "ru", block: "roots" }, { store: null, real: false, stage: "eval" })).rejects.toThrow(TwoWaysError);
  }, 30_000);
});
