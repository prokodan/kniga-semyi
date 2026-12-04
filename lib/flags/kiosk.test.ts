// #587 «Киоск на v2»: список флагов новой семьи киоска и решение переключателя.
import { describe, expect, it } from "vitest";
import { cleanLabs } from "./core";
import { TEAM_INVITE_LABS } from "./invite";
import { KIOSK_LABS, kioskLabs, parseKioskSetting, resolveKioskV2 } from "./kiosk";
import { MODE_V2_FLAGS, modeLabs } from "./presets";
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

  it("всё из списка — проверено приглашением команды или режимом «v2» (#792); эпик #677 и покупки в киоск не идут", () => {
    const proven: readonly string[] = [...TEAM_INVITE_LABS, ...MODE_V2_FLAGS];
    for (const n of KIOSK_LABS) expect(proven).toContain(n);
    for (const n of ["multi_topic", "long_record", "tales_v2", "lang_kk", "kiosk_v2"]) expect(KIOSK_LABS as readonly string[]).not.toContain(n);
    for (const n of ["book_assembler", "consent_v2", "question_voice", "family_recipe", "family_tree"]) expect(KIOSK_LABS as readonly string[]).toContain(n);
  });

  it("#792 (решение Данила 04.12): book_nav и voice_sync — в основе киоска, как у режимов «v2» / «новая v2»", () => {
    // без book_nav новая семья «Киоска на v2» в кабинете центра выглядела как v1 (U5: книжный модуль = book_assembler + book_nav)
    for (const n of ["book_nav", "voice_sync"]) expect(KIOSK_LABS as readonly string[]).toContain(n);
    expect(kioskLabs(true)).toEqual(expect.arrayContaining(["book_assembler", "book_nav", "question_voice", "voice_sync"]));
    // режим «Не выбирать» и режим «v2» включают семье киоска одни и те же флаги — кроме приветствия рассказчика (чат G3, #840):
    // welcome_intro даёт только режим (MODE_V2_FLAGS), в основу киоска его не кладём — стойка идёт своим экраном
    const on = modeLabs("v2", "kiosk").filter((l) => !l.startsWith("!"));
    expect(on).toEqual([...kioskLabs(true), "welcome_intro"].sort());
    expect(MODE_V2_FLAGS.filter((n) => !(KIOSK_LABS as readonly string[]).includes(n))).toEqual(["welcome_intro"]);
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
