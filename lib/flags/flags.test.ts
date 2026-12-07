// #223: флаги функций — окружение (Production / Preview / локально), FLAGS_ON, выкатка по семьям (labs).
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanLabs, envFlags, FLAGS_NONE, FLAGS_V1, flagsOnEnv, isOn, offLab, toggleLab, valuesFor } from "./core";
import { FLAG_NAMES, FLAGS, isFlagName, type FlagName } from "./registry";
import { isFlagOn } from "./shared";

vi.mock("server-only", () => ({}));

describe("реестр", () => {
  it("demo_flag есть, у каждого флага описание, владелец и issue", () => {
    expect(FLAG_NAMES).toContain("demo_flag");
    for (const n of FLAG_NAMES) {
      const f = FLAGS[n];
      expect(f.description.length).toBeGreaterThan(10);
      expect(["Данил", "Влад"]).toContain(f.owner);
      expect(f.issue).toBeGreaterThan(0);
      expect(n).toMatch(/^[a-z][a-z0-9_]*$/);
    }
    expect(isFlagName("demo_flag")).toBe(true);
    expect(isFlagName("toString")).toBe(false);
    expect(isFlagName("нет_такого")).toBe(false);
  });
});

describe("окружение", () => {
  /** Чат 2A: флаги версии v2+ — включены всем по умолчанию. */
  const V2PLUS = FLAG_NAMES.filter((n) => FLAGS[n].v2plus);
  /** Чат 2C-1: плюс флаги `everyone` (start_v2) — они включены всегда, и при откате FLAGS_ON=v1 тоже. */
  const EVERYONE = FLAG_NAMES.filter((n) => FLAGS[n].everyone);
  const ALWAYS = FLAG_NAMES.filter((n) => FLAGS[n].v2plus || FLAGS[n].everyone);

  it("Production без FLAGS_ON — выключен (кроме флагов v2+, чат 2A)", () => {
    const e = envFlags("production", undefined);
    expect(isOn("demo_flag", e)).toBe(false);
    expect(flagsOnEnv(e)).toEqual(ALWAYS);
    expect(isOn("demo_flag", envFlags("production", "  "))).toBe(false);
  });

  it("Preview: FLAGS_ON=* и без переменной — включён", () => {
    expect(isOn("demo_flag", envFlags("preview", "*"))).toBe(true);
    expect(isOn("demo_flag", envFlags("preview", undefined))).toBe(true);
  });

  it("локально / в тестах без переменной — включены все", () => {
    expect(flagsOnEnv(envFlags("development", undefined))).toEqual(FLAG_NAMES);
  });

  it("#518: FLAGS_ON=none — ничего, в любом окружении (e2e «как в проде»); labs семьи работают", () => {
    for (const env of ["development", "preview", "production"] as const) {
      const e = envFlags(env, " none ");
      expect(e).toMatchObject({ all: false, source: "FLAGS_ON" });
      expect(e.names.size).toBe(0);
      expect(flagsOnEnv(e)).toEqual(ALWAYS); // чат 2A: «как в проде» — это v2+
    }
    const e = envFlags("development", FLAGS_NONE);
    expect(isOn("demo_flag", e, { labs: ["demo_flag"] })).toBe(true);
    expect(isOn("demo_flag", e, { labs: [] })).toBe(false);
    expect(flagsOnEnv(envFlags("development", "none,*"))).toEqual(FLAG_NAMES);
    expect(flagsOnEnv(envFlags("development", "none,demo_flag"))).toEqual(FLAG_NAMES.filter((n) => n === "demo_flag" || FLAGS[n].v2plus || FLAGS[n].everyone));
    expect(isFlagName(FLAGS_NONE)).toBe(false); // имя занято: флаг «none» в реестре сломал бы выключатель
  });

  it("чат 2A: флаги v2+ включены всем — и в Production без labs, и при FLAGS_ON=none; «!имя» в labs выключает семье", () => {
    expect(V2PLUS.length).toBeGreaterThan(20);
    for (const e of [envFlags("production", undefined), envFlags("production", "bot_v2"), envFlags("preview", "none"), envFlags("preview", "*")]) {
      for (const n of V2PLUS) {
        expect(isOn(n, e)).toBe(true);
        expect(isOn(n, e, { labs: [] })).toBe(true);
        expect(isOn(n, e, { labs: null })).toBe(true);
        expect(isOn(n, e, { labs: [offLab(n)] })).toBe(false);
        expect(isOn(n, e, { labs: [n, offLab(n)] })).toBe(false);
      }
    }
    for (const n of FLAG_NAMES.filter((x) => !FLAGS[x].v2plus && !FLAGS[x].everyone)) expect(isOn(n, envFlags("production", undefined))).toBe(false);
  });

  it("чат 2A: FLAGS_ON=v1 — откат: флаги v2+ не по умолчанию, как Production до 07.12; сочетается со списком и labs", () => {
    for (const env of ["development", "preview", "production"] as const) {
      const e = envFlags(env, FLAGS_V1);
      expect(e).toMatchObject({ all: false, source: "FLAGS_ON", v1: true });
      expect(flagsOnEnv(e)).toEqual(EVERYONE); // everyone (start_v2) откат не выключает
    }
    const e = envFlags("production", "v1, asr_v2");
    expect(flagsOnEnv(e)).toEqual(FLAG_NAMES.filter((n) => FLAGS[n].everyone || n === "asr_v2"));
    expect(isOn("record_loop", e, { labs: ["record_loop"] })).toBe(true); // снимок labs v2+ — по-прежнему v2+
    expect(isOn("record_loop", e, { labs: [] })).toBe(false);
    expect(flagsOnEnv(envFlags("preview", "v1,*"))).toEqual(FLAG_NAMES);
    expect(envFlags("production", undefined).v1).toBeUndefined();
    expect(isFlagName(FLAGS_V1)).toBe(false); // имя занято: флаг «v1» в реестре сломал бы откат
  });

  it("FLAGS_ON — список имён; чужие имена не включают ничего", () => {
    expect(isOn("demo_flag", envFlags("production", "x, demo_flag"))).toBe(true);
    expect(isOn("demo_flag", envFlags("preview", "other_flag"))).toBe(false);
    expect(isOn("demo_flag", envFlags("development", "other_flag"))).toBe(false);
  });
});

describe("выкатка по семьям (families.labs)", () => {
  const prod = envFlags("production", undefined);

  it("в Production включён только семье с именем в labs", () => {
    expect(isOn("demo_flag", prod, { familyId: "f1", labs: ["demo_flag"] })).toBe(true);
    expect(isOn("demo_flag", prod, { familyId: "f2", labs: [] })).toBe(false);
    expect(isOn("demo_flag", prod, { familyId: "f3", labs: null })).toBe(false);
    expect(isOn("demo_flag", prod, { familyId: "f4" })).toBe(false);
  });

  it("значения для клиентского компонента", () => {
    const v = valuesFor(prod, { labs: ["demo_flag"] });
    expect(v.demo_flag).toBe(true);
    expect(isFlagOn(v, "demo_flag")).toBe(true);
    expect(isFlagOn(valuesFor(prod), "demo_flag")).toBe(false);
    expect(isFlagOn(null, "demo_flag")).toBe(false);
  });

  it("переключатель labs: добавляет / убирает, чужие имена не трогает", () => {
    expect(toggleLab([], "demo_flag", true)).toEqual(["demo_flag"]);
    expect(toggleLab(["demo_flag", "z_old"], "demo_flag", true)).toEqual(["demo_flag", "z_old"]);
    expect(toggleLab(["demo_flag", "z_old"], "demo_flag", false)).toEqual(["z_old"]);
    expect(toggleLab(null, "demo_flag", false)).toEqual([]);
    expect(cleanLabs(["z_old", "demo_flag", "demo_flag"])).toEqual(["demo_flag"]);
  });

  it("чат 2A: «выключить семье» флаг v2+ — запись «!имя» (иначе он остался бы включён); «включить» её снимает", () => {
    const prod = envFlags("production", undefined);
    const off = toggleLab(["record_loop", "z_old"], "record_loop", false);
    expect(off).toEqual(["!record_loop", "z_old"]);
    expect(isOn("record_loop", prod, { labs: off })).toBe(false);
    expect(toggleLab([], "record_loop", false)).toEqual(["!record_loop"]);
    expect(toggleLab(off, "record_loop", true)).toEqual(["record_loop", "z_old"]);
    expect(toggleLab(["demo_flag"], "demo_flag", false)).toEqual([]); // не v2+ — как раньше, без «!»
  });
});

describe("flag() читает окружение", () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it("VERCEL_ENV=production → выключен (кроме v2+), labs → включён; preview → включён", async () => {
    const { flag, flagsOn } = await import("./index");
    process.env.VERCEL_ENV = "production";
    delete process.env.FLAGS_ON;
    expect(flag("demo_flag")).toBe(false);
    expect(flag("record_loop")).toBe(true); // чат 2A: v2+ — всем
    expect(flag("record_loop", { labs: ["!record_loop"] })).toBe(false);
    expect(flagsOn()).toEqual(FLAG_NAMES.filter((n: FlagName) => FLAGS[n].v2plus || FLAGS[n].everyone));
    expect(flag("demo_flag", { labs: ["demo_flag"] })).toBe(true);
    process.env.VERCEL_ENV = "preview";
    process.env.FLAGS_ON = "*";
    expect(flag("demo_flag")).toBe(true);
    expect(flagsOn()).toEqual(FLAG_NAMES); // превью: включены все флаги реестра
  });
});
