// #728: поле пола на карточке старейшины и запись пола — по флагу storyteller_gender той семьи, которая будет создана.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { resolveKioskV2 } from "./kiosk";
import { kioskNewFamilyFlag } from "./kiosk-switch";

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
});
