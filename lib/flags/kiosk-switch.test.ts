// #728: поле пола на карточке старейшины и запись пола — по флагу storyteller_gender той семьи, которая будет создана.
// Чат 2A (07.12): новая семья киоска — всегда снимок «новой v2+» киоска; «Киоск на v2» и режим из app_settings не читаются.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { kioskNewFamilyFlag, kioskNewFamilyLabs } from "./kiosk-switch";
import { KIOSK_LABS } from "./kiosk";
import { modeLabs, PLUS_FLAGS, NEW_V2_FLAGS } from "./presets";

afterEach(() => vi.unstubAllEnvs());

describe("новая семья киоска — всегда v2+ (чат 2A)", () => {
  it("labs = снимок «новой v2+» киоска, в любом окружении", () => {
    expect(kioskNewFamilyLabs()).toEqual(modeLabs("v2plus", "kiosk"));
    for (const n of KIOSK_LABS) expect(kioskNewFamilyLabs()).toContain(n);
  });

  it("Production без FLAGS_ON: storyteller_gender и флаги v2+ у новой семьи киоска включены", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("FLAGS_ON", "");
    expect(kioskNewFamilyFlag("storyteller_gender")).toBe(true);
    for (const n of [...NEW_V2_FLAGS, ...PLUS_FLAGS]) expect(kioskNewFamilyFlag(n)).toBe(true);
  });

  it("киоск v2+ — как раньше без казахского, смены языков и «Сказки 2.0» («!» в снимке), и на staging", () => {
    for (const env of ["production", "preview"]) {
      vi.stubEnv("VERCEL_ENV", env);
      vi.stubEnv("FLAGS_ON", env === "preview" ? "*" : "");
      for (const n of ["lang_kk", "spoken_kk", "spoken_mixed", "lang_change", "tales_v2"] as const) expect(kioskNewFamilyFlag(n)).toBe(false);
    }
  });

  it("FLAGS_ON=none («как в проде») — то же, что Production", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("FLAGS_ON", "none");
    expect(kioskNewFamilyFlag("multi_topic")).toBe(true);
    expect(kioskNewFamilyFlag("third_lang")).toBe(false);
  });
});
