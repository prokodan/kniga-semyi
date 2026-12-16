// #223: флаги функций — окружение (Production / Preview / локально), FLAGS_ON, выкатка по семьям (labs).
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanLabs, envFlags, FLAGS_NONE, flagsOnEnv, isOn, offLab, toggleLab, valuesFor } from "./core";
import { FLAG_NAMES, FLAGS, isFlagName, type FlagName } from "./registry";
import { isFlagOn } from "./shared";

vi.mock("server-only", () => ({}));

describe("реестр", () => {
  it("у каждого флага описание, владелец и issue", () => {
    for (const n of FLAG_NAMES) {
      const f = FLAGS[n];
      expect(f.description.length).toBeGreaterThan(10);
      expect(["Данил", "Влад"]).toContain(f.owner);
      expect(f.issue).toBeGreaterThan(0);
      expect(n).toMatch(/^[a-z][a-z0-9_]*$/);
    }
    expect(isFlagName("third_lang")).toBe(true);
    expect(isFlagName("toString")).toBe(false);
    expect(isFlagName("нет_такого")).toBe(false);
  });
});

describe("чат 2C-7: флаги v2+, режимы и откат удалены", () => {
  it("в реестре только живые флаги; «v1» — не имя флага и не откат", () => {
    expect([...FLAG_NAMES].sort()).toEqual(["accounts_v1", "assembler_q1", "bot_v2", "design_v3", "family_recipe", "family_recipe_v2", "family_region", "files_enc", "i18n_v1", "interview_lang_full", "jobs_heavy", "jobs_v2", "kiosk_archive_v2", "kiosk_show_v2", "landing_v3", "lang_change", "lang_kk", "lang_live", "mail_lifecycle", "payments_v2", "poll_backoff", "promo_v1", "quality_loop", "regions_v1", "repo_sql", "review_v2", "spoken_kk", "spoken_mixed", "staff_v1", "start_v3", "tales_v2", "test_banner", "third_lang"]);
    expect(isFlagName("v1")).toBe(false);
    // FLAGS_ON=v1 больше ничего не выключает: флаги v2plus включены, как без отката
    expect(flagsOnEnv(envFlags("production", "v1"))).toEqual(flagsOnEnv(envFlags("production", undefined)));
  });
});

describe("окружение", () => {
  /** Флаги `v2plus` (после 2C-7 — языки) — включены всем по умолчанию. */
  const V2PLUS = FLAG_NAMES.filter((n) => FLAGS[n].v2plus);
  /** Плюс флаги `everyone` — они включены всегда. */
  const ALWAYS = FLAG_NAMES.filter((n) => FLAGS[n].v2plus || FLAGS[n].everyone);

  it("Production без FLAGS_ON — выключен (кроме флагов v2+, чат 2A)", () => {
    const e = envFlags("production", undefined);
    expect(isOn("third_lang", e)).toBe(false);
    expect(flagsOnEnv(e)).toEqual(ALWAYS);
    expect(isOn("third_lang", envFlags("production", "  "))).toBe(false);
  });

  it("Preview: FLAGS_ON=* и без переменной — включён", () => {
    expect(isOn("third_lang", envFlags("preview", "*"))).toBe(true);
    expect(isOn("third_lang", envFlags("preview", undefined))).toBe(true);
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
    expect(isOn("third_lang", e, { labs: ["third_lang"] })).toBe(true);
    expect(isOn("third_lang", e, { labs: [] })).toBe(false);
    expect(flagsOnEnv(envFlags("development", "none,*"))).toEqual(FLAG_NAMES);
    expect(flagsOnEnv(envFlags("development", "none,third_lang"))).toEqual(FLAG_NAMES.filter((n) => n === "third_lang" || FLAGS[n].v2plus || FLAGS[n].everyone));
    expect(isFlagName(FLAGS_NONE)).toBe(false); // имя занято: флаг «none» в реестре сломал бы выключатель
  });

  it("чат 2A: флаги v2plus включены всем — и в Production без labs, и при FLAGS_ON=none; «!имя» в labs выключает семье", () => {
    expect(V2PLUS.sort()).toEqual(["lang_change", "lang_kk", "spoken_kk", "spoken_mixed", "tales_v2"]); // чат 2C-7: только языки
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


  it("FLAGS_ON — список имён; чужие имена не включают ничего", () => {
    expect(isOn("third_lang", envFlags("production", "x, third_lang"))).toBe(true);
    expect(isOn("third_lang", envFlags("preview", "other_flag"))).toBe(false);
    expect(isOn("third_lang", envFlags("development", "other_flag"))).toBe(false);
  });
});

describe("выкатка по семьям (families.labs)", () => {
  const prod = envFlags("production", undefined);

  it("в Production включён только семье с именем в labs", () => {
    expect(isOn("third_lang", prod, { familyId: "f1", labs: ["third_lang"] })).toBe(true);
    expect(isOn("third_lang", prod, { familyId: "f2", labs: [] })).toBe(false);
    expect(isOn("third_lang", prod, { familyId: "f3", labs: null })).toBe(false);
    expect(isOn("third_lang", prod, { familyId: "f4" })).toBe(false);
  });

  it("значения для клиентского компонента", () => {
    const v = valuesFor(prod, { labs: ["third_lang"] });
    expect(v.third_lang).toBe(true);
    expect(isFlagOn(v, "third_lang")).toBe(true);
    expect(isFlagOn(valuesFor(prod), "third_lang")).toBe(false);
    expect(isFlagOn(null, "third_lang")).toBe(false);
  });

  it("переключатель labs: добавляет / убирает, чужие имена не трогает", () => {
    expect(toggleLab([], "third_lang", true)).toEqual(["third_lang"]);
    expect(toggleLab(["third_lang", "z_old"], "third_lang", true)).toEqual(["third_lang", "z_old"]);
    expect(toggleLab(["third_lang", "z_old"], "third_lang", false)).toEqual(["z_old"]);
    expect(toggleLab(null, "third_lang", false)).toEqual([]);
    expect(cleanLabs(["z_old", "third_lang", "third_lang"])).toEqual(["third_lang"]);
  });

  it("чат 2A: «выключить семье» флаг v2+ — запись «!имя» (иначе он остался бы включён); «включить» её снимает", () => {
    const prod = envFlags("production", undefined);
    const off = toggleLab(["lang_kk", "z_old"], "lang_kk", false);
    expect(off).toEqual(["!lang_kk", "z_old"]);
    expect(isOn("lang_kk", prod, { labs: off })).toBe(false);
    expect(toggleLab([], "lang_kk", false)).toEqual(["!lang_kk"]);
    expect(toggleLab(off, "lang_kk", true)).toEqual(["lang_kk", "z_old"]);
    expect(toggleLab(["third_lang"], "third_lang", false)).toEqual([]); // не v2plus — как раньше, без «!»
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
    expect(flag("third_lang")).toBe(false);
    expect(flag("lang_kk")).toBe(true); // v2plus — всем
    expect(flag("lang_kk", { labs: ["!lang_kk"] })).toBe(false);
    expect(flagsOn()).toEqual(FLAG_NAMES.filter((n: FlagName) => FLAGS[n].v2plus || FLAGS[n].everyone));
    expect(flag("third_lang", { labs: ["third_lang"] })).toBe(true);
    process.env.VERCEL_ENV = "preview";
    process.env.FLAGS_ON = "*";
    expect(flag("third_lang")).toBe(true);
    expect(flagsOn()).toEqual(FLAG_NAMES); // превью: включены все флаги реестра
  });
});
