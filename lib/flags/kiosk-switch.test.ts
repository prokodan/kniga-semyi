// #728: поле пола на карточке старейшины и запись пола — по флагу storyteller_gender той семьи, которая будет создана.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { resolveKioskV2 } from "./kiosk";
import { kioskNewFamilyFlag, kioskNewFamilyLabs } from "./kiosk-switch";
import { kioskLabs } from "./kiosk";
import { modeLabs } from "./presets";

afterEach(() => vi.unstubAllEnvs());

describe("kioskNewFamilyFlag", () => {
  it("как в проде (FLAGS_ON=none): без «Киоск на v2» поля нет, с ним — есть (labs = KIOSK_LABS)", () => {
    vi.stubEnv("FLAGS_ON", "none");
    expect(kioskNewFamilyFlag("storyteller_gender", resolveKioskV2(null, false))).toBe(false);
    expect(kioskNewFamilyFlag("storyteller_gender", resolveKioskV2(true, false))).toBe(true);
    expect(kioskNewFamilyFlag("multi_topic", resolveKioskV2(true, false))).toBe(false); // не в KIOSK_LABS
  });

  it("окружение включило флаг — поле есть и при выключенном «Киоск на v2»", () => {
    vi.stubEnv("FLAGS_ON", "storyteller_gender");
    expect(kioskNewFamilyFlag("storyteller_gender", resolveKioskV2(false, false))).toBe(true);
  });

  it("чат P4: режим не выбран — labs = KIOSK_LABS, как раньше; выключен — пусто", () => {
    expect(kioskNewFamilyLabs(resolveKioskV2(true, false))).toEqual(kioskLabs(true));
    expect(kioskNewFamilyLabs({ ...resolveKioskV2(true, false), mode: null })).toEqual(kioskLabs(true));
    expect(kioskNewFamilyLabs({ ...resolveKioskV2(false, true), mode: "v2new" })).toEqual([]);
  });

  it("чат P4: на staging (все флаги) режим «v2» выключает новой семье киоска multi_topic и long_record, «новая v2» — нет", () => {
    vi.stubEnv("FLAGS_ON", "*");
    const v2 = { ...resolveKioskV2(true, true), mode: "v2" as const };
    const v2new = { ...resolveKioskV2(true, true), mode: "v2new" as const };
    expect(kioskNewFamilyLabs(v2)).toEqual(modeLabs("v2", "kiosk"));
    expect(kioskNewFamilyFlag("multi_topic", v2)).toBe(false);
    expect(kioskNewFamilyFlag("long_record", v2)).toBe(false);
    expect(kioskNewFamilyFlag("book_assembler", v2)).toBe(true);
    expect(kioskNewFamilyFlag("multi_topic", v2new)).toBe(true);
    expect(kioskNewFamilyFlag("multi_topic", { ...resolveKioskV2(true, true), mode: null })).toBe(true); // не выбран — окружение
  });

  it("чат P4: как в проде (FLAGS_ON=none) «новая v2» включает новой семье киоска multi_topic и long_record", () => {
    vi.stubEnv("FLAGS_ON", "none");
    const v2new = { ...resolveKioskV2(true, false), mode: "v2new" as const };
    expect(kioskNewFamilyFlag("multi_topic", v2new)).toBe(true);
    expect(kioskNewFamilyFlag("long_record", v2new)).toBe(true);
    expect(kioskNewFamilyFlag("multi_topic", { ...resolveKioskV2(true, false), mode: "v2" as const })).toBe(false);
  });

  it("чат M: режим «новая v2+» (v2plus) — новая семья киоска получает «новую v2» + PLUS_FLAGS и на сайте без флагов", () => {
    vi.stubEnv("FLAGS_ON", "none");
    const plus = { ...resolveKioskV2(true, false), mode: "v2plus" as const };
    const v2new = { ...resolveKioskV2(true, false), mode: "v2new" as const };
    expect(kioskNewFamilyLabs(plus)).toEqual(modeLabs("v2plus", "kiosk"));
    for (const n of ["touch_name_guard", "kr_structure_retry", "asr_v2", "asr_review", "chapter_polish"] as const) {
      expect(kioskNewFamilyFlag(n, plus)).toBe(true);
      expect(kioskNewFamilyFlag(n, v2new)).toBe(false);
      expect(kioskNewFamilyFlag(n, { ...resolveKioskV2(true, false), mode: null })).toBe(false);
    }
    expect(kioskNewFamilyFlag("multi_topic", plus)).toBe(true);
    expect(kioskNewFamilyLabs({ ...resolveKioskV2(false, true), mode: "v2plus" })).toEqual([]);
  });
});
