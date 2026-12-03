// #587 «Киоск на v2»: список флагов новой семьи киоска и решение переключателя.
import { describe, expect, it } from "vitest";
import { cleanLabs } from "./core";
import { TEAM_INVITE_LABS } from "./invite";
import { KIOSK_LABS, kioskLabs, parseKioskSetting, resolveKioskV2 } from "./kiosk";
import { FLAGS, isFlagName } from "./registry";

describe("KIOSK_LABS", () => {
  it("только известные флаги семьи, без повторов; kioskLabs — по алфавиту, как cleanLabs", () => {
    for (const n of KIOSK_LABS) {
      expect(isFlagName(n)).toBe(true);
      expect(FLAGS[n].scope).not.toBe("global");
    }
    expect(new Set(KIOSK_LABS).size).toBe(KIOSK_LABS.length);
    expect(kioskLabs(true)).toEqual(cleanLabs([...KIOSK_LABS]));
  });

  it("выключен — пусто: семья киоска без labs, как раньше", () => {
    expect(kioskLabs(false)).toEqual([]);
  });

  it("всё из списка — проверено приглашением команды; эпик #677 и покупки в киоск не идут", () => {
    for (const n of KIOSK_LABS) expect(TEAM_INVITE_LABS as readonly string[]).toContain(n);
    for (const n of ["multi_topic", "long_record", "tales_v2", "lang_kk", "kiosk_v2"]) expect(KIOSK_LABS as readonly string[]).not.toContain(n);
    for (const n of ["book_assembler", "consent_v2", "question_voice", "family_recipe", "family_tree"]) expect(KIOSK_LABS as readonly string[]).toContain(n);
  });

  it("kiosk_v2 — глобальный флаг: семьёй не включается", () => {
    expect(FLAGS.kiosk_v2.scope).toBe("global");
  });
});

describe("переключатель «Киоск на v2»", () => {
  it("не задан — решает окружение (Production выключен, staging включён)", () => {
    expect(resolveKioskV2(null, false)).toEqual({ on: false, source: "env", envOn: false, setting: null });
    expect(resolveKioskV2(null, true)).toEqual({ on: true, source: "env", envOn: true, setting: null });
  });

  it("задан в админке — сильнее окружения в обе стороны", () => {
    expect(resolveKioskV2(true, false)).toMatchObject({ on: true, source: "admin" });
    expect(resolveKioskV2(false, true)).toMatchObject({ on: false, source: "admin" });
  });

  it("значение из app_settings: только {on: boolean}, мусор — не задан", () => {
    expect(parseKioskSetting({ on: true })).toBe(true);
    expect(parseKioskSetting({ on: false })).toBe(false);
    for (const v of [null, undefined, {}, { on: "true" }, "on", 1, []]) expect(parseKioskSetting(v)).toBeNull();
  });
});
