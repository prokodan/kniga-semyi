// Чат P4: запись "!имя" в families.labs выключает флаг семье поверх окружения; режимы семьи «v1 / v2 / новая v2».
import { describe, expect, it } from "vitest";
import { clearLabOff, envFlags, isLabOff, isOn, offLab, toggleLab, valuesFor, type EnvFlags, type FlagCtx } from "./core";
import { TEAM_INVITE_LABS, inviteLabs } from "./invite";
import { KIOSK_LABS, kioskLabs } from "./kiosk";
import { familyVersion, familyVersionLabel, NEW_FAMILY_MODE, newFamilyLabs, v2plusFlags } from "./presets";
import { ADMIN_ONLY_FLAGS, FAMILY_MODES, isFamilyMode, inviteModeLabs, kioskModeLabs, isKioskMode, KIOSK_MODES, MODE_HINTS, MODE_LABELS, MODE_V2_FLAGS, modeLabs, modeOf, NEW_V2_FLAGS, parseInviteMode, parseKioskMode, PLUS_FLAGS, v1OffFlags, v2OffFlags } from "./presets";
import { FLAG_NAMES, FLAGS, type FlagName } from "./registry";

/**
 * isOn до чата P4 — слово в слово (lib/flags/core.ts на 8d039fb): эталон «без "!" поведение прежнее». Чат 2A: плюс одна
 * строка — флаги v2+ включены всем по умолчанию (кроме отката FLAGS_ON=v1).
 */
function isOnBefore(name: FlagName, e: EnvFlags, ctx?: FlagCtx): boolean {
  if (FLAGS[name].everyone) return true;
  if (FLAGS[name].v2plus && !e.v1) return true; // чат 2A
  if (e.all || e.names.has(name)) return true;
  return Boolean(ctx?.labs?.includes(name));
}

const ENVS: [string, EnvFlags][] = [
  ["production", envFlags("production", undefined)],
  ["production + FLAGS_ON список", envFlags("production", "book_assembler, long_record")],
  ["staging (preview, все флаги)", envFlags("preview", undefined)],
  ["FLAGS_ON=*", envFlags("production", "*")],
  ["FLAGS_ON=none", envFlags("development", "none")],
  ["production, откат FLAGS_ON=v1 (чат 2A)", envFlags("production", "v1")],
];
const staging = envFlags("preview", "*");
/**
 * Production до 07.12: флаги v2+ ещё не включены всем. Чат 2A — это откат `FLAGS_ON=v1`. Тесты режимов ниже проверяют
 * снимки labs «v1 / v2 / новая v2 / новая v2+» в том окружении, под которое они писались; Production после 2A — prod2A.
 */
const prod = envFlags("production", "v1");
const prod2A = envFlags("production", undefined);


/** «!имя» флагов «новой v2» — так их пишет «v2». */
const NEW_OFF: readonly string[] = NEW_V2_FLAGS.map(offLab);
describe('"!имя" в labs', () => {
  it('без "!" поведение прежнее — каждый флаг, каждое окружение, наборы labs без "!"', () => {
    const labsSets: (readonly string[] | null | undefined)[] = [
      undefined,
      null,
      [],
      ["demo_flag"],
      [...TEAM_INVITE_LABS],
      inviteLabs(true),
      kioskLabs(true),
      [...FLAG_NAMES],
      ["z_old", "multi_topic", "multi_topic"],
      ["нет_такого", "MULTI_TOPIC", "multi_topic!", " !multi_topic", "! multi_topic"], // похожее на запрет — не запрет
    ];
    let checked = 0;
    for (const [, e] of ENVS) {
      for (const labs of labsSets) {
        const ctx = labs === undefined ? undefined : { familyId: "f", labs };
        for (const n of FLAG_NAMES) {
          expect(isOn(n, e, ctx)).toBe(isOnBefore(n, e, ctx));
          checked++;
        }
        expect(valuesFor(e, ctx)).toEqual(Object.fromEntries(FLAG_NAMES.map((n) => [n, isOnBefore(n, e, ctx)])));
      }
      for (const n of FLAG_NAMES) expect(isOn(n, e)).toBe(isOnBefore(n, e)); // без семьи вовсе
    }
    expect(checked).toBe(ENVS.length * labsSets.length * FLAG_NAMES.length);
  });

  it("выключает флаг семье поверх окружения, остальные флаги не трогает", () => {
    for (const [, e] of ENVS) {
      expect(isOn("multi_topic", e, { labs: ["!multi_topic"] })).toBe(false);
      expect(isOn("long_record", e, { labs: ["!multi_topic"] })).toBe(isOnBefore("long_record", e, { labs: [] }));
    }
    expect(isOn("multi_topic", staging, { labs: [] })).toBe(true);
    expect(isOn("multi_topic", staging)).toBe(true); // без семьи запрет ни на что не влияет
    expect(valuesFor(staging, { labs: ["!multi_topic"] })).toMatchObject({ multi_topic: false, long_record: true, book_assembler: true });
  });

  it('и "имя", и "!имя" — выключен; запрет чужого / неизвестного имени ничего не ломает', () => {
    expect(isOn("multi_topic", prod, { labs: ["multi_topic", "!multi_topic"] })).toBe(false);
    expect(isOn("multi_topic", staging, { labs: ["!multi_topic", "multi_topic"] })).toBe(false);
    expect(isOn("multi_topic", staging, { labs: ["!нет_такого", "!"] })).toBe(true);
    expect(isLabOff(["!multi_topic"], "multi_topic")).toBe(true);
    expect(isLabOff(["multi_topic"], "multi_topic")).toBe(false);
    expect(isLabOff(null, "multi_topic")).toBe(false);
    expect(offLab("multi_topic")).toBe("!multi_topic");
  });

  it("флаг everyone записью «!» не выключается", () => {
    const everyone = FLAG_NAMES.filter((n) => (FLAGS[n] as { everyone?: boolean }).everyone);
    for (const n of everyone) expect(isOn(n, prod, { labs: [offLab(n)] })).toBe(true);
    // в реестре таких может не быть — правило проверяем по коду: everyone решается раньше labs
    expect(v1OffFlags().some((n) => (FLAGS[n] as { everyone?: boolean }).everyone)).toBe(false);
  });

  it("кнопки флагов: «включить семье» снимает запрет, «снять запрет» не включает", () => {
    expect(toggleLab(["!multi_topic", "book_assembler"], "multi_topic", true)).toEqual(["book_assembler", "multi_topic"]);
    expect(toggleLab(["!multi_topic", "multi_topic"], "multi_topic", false)).toEqual(["!multi_topic"]);
    expect(clearLabOff(["!multi_topic", "!long_record", "z_old"], "multi_topic")).toEqual(["!long_record", "z_old"]);
    expect(clearLabOff(null, "multi_topic")).toEqual([]);
  });
});

describe("режимы семьи", () => {
  it("v1 — все флаги семьи с «!»: на staging семья как в Production без labs", () => {
    const labs = modeLabs("v1");
    expect(labs).toEqual(v1OffFlags().map(offLab).sort());
    expect(labs.every((l) => l.startsWith("!"))).toBe(true);
    for (const n of ["book_assembler", "consent_v2", "interview_ux", "multi_topic", "long_record", "family_region", "third_lang", "demo_flag"] as const) {
      expect(labs).toContain(`!${n}`);
    }
    expect(labs).not.toContain("!kiosk_v2"); // глобальный — семьёй не решается
    for (const e of [staging, envFlags("preview", undefined), envFlags("development", undefined)]) {
      const got = valuesFor(e, { labs });
      const want = valuesFor(prod, { labs: [] });
      for (const n of v1OffFlags()) expect(got[n]).toBe(want[n]);
    }
    expect(modeLabs("v1", "kiosk")).toEqual(labs); // v1 у киоска — тот же набор
  });

  it("v2 — как в проде (#747) + книжный модуль (U1): TEAM_INVITE_LABS + book_nav + «!» всем остальным флагам семьи, кроме только-админских", () => {
    const labs = modeLabs("v2");
    const off = v2OffFlags();
    expect(labs).toEqual([...TEAM_INVITE_LABS, ...MODE_V2_FLAGS, ...off.map(offLab)].sort());
    expect(labs).toContain("book_nav");
    expect(labs).not.toContain("!book_nav");
    for (const n of ["multi_topic", "long_record", "third_lang", "family_region", "demo_flag"] as const) expect(labs).toContain(`!${n}`);
    expect(labs).not.toContain("!start_v2"); // чат 2C-1: start_v2 — everyone, «!» его не выключает, в снимок не пишем
    for (const n of ADMIN_ONLY_FLAGS) {
      expect(labs).not.toContain(`!${n}`);
      expect(labs).not.toContain(n);
    }
    expect(labs).not.toContain("!kiosk_v2"); // глобальный
    // каждый флаг семьи — либо в основе, либо с «!», либо только-админский; пересечений нет
    for (const n of v1OffFlags()) {
      const kinds = [(TEAM_INVITE_LABS as readonly string[]).includes(n) || (MODE_V2_FLAGS as readonly string[]).includes(n), off.includes(n), (ADMIN_ONLY_FLAGS as readonly string[]).includes(n)];
      expect(kinds.filter(Boolean).length, n).toBe(1);
    }
    // на staging семья в «v2» = приглашённая семья в Production + book_nav — по каждому флагу семьи, кроме только-админских
    const want = valuesFor(prod, { labs: [...inviteLabs(true), ...MODE_V2_FLAGS] });
    for (const e of [staging, envFlags("preview", undefined), envFlags("development", undefined), prod]) {
      const got = valuesFor(e, { labs });
      for (const n of v1OffFlags()) if (!(ADMIN_ONLY_FLAGS as readonly string[]).includes(n)) expect(got[n], n).toBe(want[n]);
      for (const n of [...TEAM_INVITE_LABS, ...MODE_V2_FLAGS]) expect(got[n]).toBe(true);
    }
    // только-админские «v2» не трогает: решает окружение
    for (const n of ADMIN_ONLY_FLAGS) expect(valuesFor(staging, { labs })[n]).toBe(true);
  });

  it("новая v2 — точно как в проде (как «v2») + multi_topic + long_record", () => {
    const labs = modeLabs("v2new");
    const off = v2OffFlags().filter((n) => !(NEW_V2_FLAGS as readonly string[]).includes(n));
    expect(labs).toEqual([...TEAM_INVITE_LABS, ...MODE_V2_FLAGS, ...NEW_V2_FLAGS, ...off.map(offLab)].sort());
    expect(labs).toContain("book_nav");
    // от «v2» отличается только флагами NEW_V2_FLAGS (#677 и name_spelling): там «!имя», здесь «имя»
    expect(labs).toEqual(modeLabs("v2").map((l) => (NEW_OFF.includes(l) ? l.slice(1) : l)).sort());
    for (const n of NEW_V2_FLAGS) {
      expect(labs).toContain(n);
      expect(labs).not.toContain(`!${n}`);
    }
    for (const n of ["third_lang", "family_region", "demo_flag"] as const) expect(labs).toContain(`!${n}`);
    for (const n of ADMIN_ONLY_FLAGS) {
      expect(labs).not.toContain(`!${n}`);
      expect(labs).not.toContain(n);
    }
    expect(labs).not.toContain("!kiosk_v2"); // глобальный
    // каждый флаг семьи — либо в основе, либо флаг #677, либо с «!», либо только-админский; пересечений нет
    for (const n of v1OffFlags()) {
      const kinds = [
        (TEAM_INVITE_LABS as readonly string[]).includes(n) || (MODE_V2_FLAGS as readonly string[]).includes(n),
        (NEW_V2_FLAGS as readonly string[]).includes(n),
        off.includes(n),
        (ADMIN_ONLY_FLAGS as readonly string[]).includes(n),
      ];
      expect(kinds.filter(Boolean).length, n).toBe(1);
    }
    // на любом окружении семья в «новой v2» = приглашённая семья в Production + multi_topic + long_record
    const want = valuesFor(prod, { labs: [...inviteLabs(true), ...MODE_V2_FLAGS, ...NEW_V2_FLAGS] });
    expect(want.multi_topic && want.long_record).toBe(true);
    for (const e of [staging, envFlags("preview", undefined), envFlags("development", undefined), prod]) {
      const got = valuesFor(e, { labs });
      for (const n of v1OffFlags()) if (!(ADMIN_ONLY_FLAGS as readonly string[]).includes(n)) expect(got[n], n).toBe(want[n]);
      for (const n of [...TEAM_INVITE_LABS, ...MODE_V2_FLAGS, ...NEW_V2_FLAGS]) expect(got[n]).toBe(true);
    }
    // только-админские не трогает: решает окружение
    for (const n of ADMIN_ONLY_FLAGS) expect(valuesFor(staging, { labs })[n]).toBe(true);
  });

  it("киоск: основа — KIOSK_LABS; «v2» на staging = семья киоска в Production", () => {
    const labs = modeLabs("v2", "kiosk");
    // #792: book_nav и voice_sync теперь и в основе киоска — без повторов
    expect(labs).toEqual([...new Set<string>([...KIOSK_LABS, ...MODE_V2_FLAGS, ...v2OffFlags("kiosk").map(offLab)])].sort());
    expect(labs).toEqual(expect.arrayContaining(["!multi_topic", "!long_record"]));
    for (const n of KIOSK_LABS) expect(labs).not.toContain(`!${n}`);
    const labsNew = modeLabs("v2new", "kiosk");
    expect(labsNew).toEqual(labs.map((l) => (NEW_OFF.includes(l) ? l.slice(1) : l)).sort());
    const gotNew = valuesFor(staging, { labs: labsNew });
    const wantNew = valuesFor(prod, { labs: [...kioskLabs(true), ...MODE_V2_FLAGS, ...NEW_V2_FLAGS] });
    for (const n of v1OffFlags()) if (!(ADMIN_ONLY_FLAGS as readonly string[]).includes(n)) expect(gotNew[n], n).toBe(wantNew[n]);
    expect(gotNew.multi_topic && gotNew.long_record).toBe(true);
    const got = valuesFor(staging, { labs });
    const want = valuesFor(prod, { labs: [...kioskLabs(true), ...MODE_V2_FLAGS] });
    for (const n of v1OffFlags()) if (!(ADMIN_ONLY_FLAGS as readonly string[]).includes(n)) expect(got[n], n).toBe(want[n]);
    // флаг приглашения, которого нет у киоска, семье киоска выключен
    const onlyInvite = TEAM_INVITE_LABS.filter((n) => !(KIOSK_LABS as readonly string[]).includes(n));
    for (const n of onlyInvite) expect(labs).toContain(`!${n}`);
  });

  it("текущий режим считается по labs; не совпал — «свой набор»", () => {
    for (const source of ["family", "kiosk"] as const) {
      for (const m of FAMILY_MODES) {
        const labs = modeLabs(m, source);
        expect(modeOf(labs, source)).toBe(m);
        expect(modeOf([...labs].reverse(), source)).toBe(m); // порядок не важен
        expect(modeOf([...labs, labs[0]!], source)).toBe(m); // повторы — тоже
        expect(modeOf(labs.slice(1), source)).toBe("custom");
        expect(modeOf([...labs, "z_old"], source)).toBe("custom");
      }
    }
    expect(modeOf([])).toBe("custom"); // без labs — решает окружение: в проде это v1, на staging — всё включено
    expect(modeOf(null)).toBe("custom");
    expect(modeOf(inviteLabs(true))).toBe("custom"); // приглашение без изменений: флаги #677 решает окружение
    expect(modeOf(kioskLabs(true), "kiosk")).toBe("custom");
    expect(modeOf(modeLabs("v2", "kiosk"), "family")).toBe("custom"); // основа другая
    expect(modeOf(toggleLab(modeLabs("v2"), "third_lang", true))).toBe("custom");
    expect(new Set(FAMILY_MODES.map((m) => modeLabs(m).join())).size).toBe(FAMILY_MODES.length);
  });

  it("isFamilyMode — только известные режимы", () => {
    for (const m of FAMILY_MODES) expect(isFamilyMode(m)).toBe(true);
    for (const v of ["custom", "", "V1", null, undefined, 1]) expect(isFamilyMode(v)).toBe(false);
  });
});

describe("приглашение команды — без изменений", () => {
  it("inviteLabs = TEAM_INVITE_LABS по алфавиту, без «!»", () => {
    expect(inviteLabs(true)).toEqual([...TEAM_INVITE_LABS].sort());
    expect(inviteLabs(true).some((l) => l.startsWith("!"))).toBe(false);
    expect(inviteLabs(false)).toEqual([]);
  });
});

describe("режим новых семей киоска", () => {
  it("«Киоск на v2» выключен — пусто при любом режиме", () => {
    for (const m of [null, "v2", "v2new"] as const) expect(kioskModeLabs(false, m)).toEqual([]);
  });

  it("режим не выбран — KIOSK_LABS, как раньше", () => {
    expect(kioskModeLabs(true, null)).toEqual(kioskLabs(true));
  });

  it("v2 / новая v2 — от KIOSK_LABS", () => {
    expect(kioskModeLabs(true, "v2")).toEqual(modeLabs("v2", "kiosk"));
    expect(kioskModeLabs(true, "v2new")).toEqual(modeLabs("v2new", "kiosk"));
    for (const n of KIOSK_LABS) for (const m of ["v2", "v2new"] as const) expect(kioskModeLabs(true, m)).toContain(n);
  });

  it("значение из app_settings: только {mode: v2 | v2new}, мусор — не выбран", () => {
    expect(parseKioskMode({ mode: "v2" })).toBe("v2");
    expect(parseKioskMode({ mode: "v2new" })).toBe("v2new");
    for (const v of [null, undefined, {}, { mode: "v1" }, { mode: true }, "v2", 1, []]) expect(parseKioskMode(v)).toBeNull();
  });
});

describe("U2: voice_sync в режимах «v2» и «новая v2»", () => {
  it("включён в обоих режимах v2 (семья и киоск), в v1 — выключен «!»", () => {
    expect(MODE_V2_FLAGS).toContain("voice_sync");
    for (const source of ["family", "kiosk"] as const) {
      expect(modeLabs("v2", source)).toContain("voice_sync");
      expect(modeLabs("v2new", source)).toContain("voice_sync");
      expect(modeLabs("v1", source)).toContain("!voice_sync");
      expect(valuesFor(prod, { labs: modeLabs("v2", source) }).voice_sync).toBe(true);
      expect(valuesFor(staging, { labs: modeLabs("v1", source) }).voice_sync).toBe(false);
    }
  });
  it("в Production без labs и у приглашённой семьи — выключен; у семьи киоска — включён (#792, решение Данила 04.12)", () => {
    expect(valuesFor(prod, { labs: [] }).voice_sync).toBe(false);
    expect(valuesFor(prod, { labs: inviteLabs(true) }).voice_sync).toBe(false);
    expect(valuesFor(prod, { labs: kioskLabs(true) }).voice_sync).toBe(true);
    expect(valuesFor(prod, { labs: kioskLabs(true) }).book_nav).toBe(true);
    expect(valuesFor(prod, { labs: kioskLabs(false) }).voice_sync).toBe(false);
  });
});

describe("чат G3 (#840): welcome_intro в режимах «v2» и «новая v2»", () => {
  it("включён в обоих режимах v2 (семья по приглашению и киоск), в v1 — выключен «!»", () => {
    expect(MODE_V2_FLAGS).toContain("welcome_intro");
    for (const source of ["family", "kiosk"] as const) {
      for (const mode of ["v2", "v2new"] as const) {
        expect(modeLabs(mode, source)).toContain("welcome_intro");
        expect(modeLabs(mode, source)).not.toContain("!welcome_intro");
        expect(valuesFor(prod, { labs: modeLabs(mode, source) }).welcome_intro).toBe(true);
        expect(modeOf(modeLabs(mode, source), source)).toBe(mode);
      }
      expect(modeLabs("v1", source)).toContain("!welcome_intro");
      expect(valuesFor(staging, { labs: modeLabs("v1", source) }).welcome_intro).toBe(false);
    }
  });
  it("в Production по умолчанию выключен: без labs, у приглашённой семьи без режима, у семьи киоска без режима", () => {
    expect(valuesFor(prod, { labs: [] }).welcome_intro).toBe(false);
    expect(valuesFor(prod, { labs: inviteLabs(true) }).welcome_intro).toBe(false);
    expect(valuesFor(prod, { labs: inviteModeLabs(true, null) }).welcome_intro).toBe(false);
    expect(valuesFor(prod, { labs: kioskLabs(true) }).welcome_intro).toBe(false);
    expect(valuesFor(prod, { labs: kioskModeLabs(true, null) }).welcome_intro).toBe(false);
  });
  it("режим, выбранный для приглашения и для киоска, даёт приветствие", () => {
    for (const mode of ["v2", "v2new"] as const) {
      expect(valuesFor(prod, { labs: inviteModeLabs(true, mode) }).welcome_intro).toBe(true);
      expect(valuesFor(prod, { labs: kioskModeLabs(true, mode) }).welcome_intro).toBe(true);
    }
  });
});

describe("чат D3: режим семьи по приглашению команды (app_settings, invite_mode)", () => {
  it("режим не выбран — labs = TEAM_INVITE_LABS, как раньше; не по приглашению — пусто при любом режиме", () => {
    expect(inviteModeLabs(true, null)).toEqual(inviteLabs(true));
    for (const m of [null, "v2", "v2new"] as const) expect(inviteModeLabs(false, m)).toEqual([]);
  });

  it("«v2» — основа приглашения + book_nav + voice_sync, multi_topic и long_record выключены записью «!»", () => {
    const labs = inviteModeLabs(true, "v2");
    expect(labs).toEqual(modeLabs("v2", "family"));
    for (const n of [...TEAM_INVITE_LABS, "book_nav", "voice_sync"]) expect(labs).toContain(n);
    for (const n of NEW_V2_FLAGS) expect(labs).toContain(`!${n}`);
    expect(modeOf(labs, "family")).toBe("v2");
  });

  it("«новая v2» — то же плюс multi_topic и long_record", () => {
    const labs = inviteModeLabs(true, "v2new");
    expect(labs).toEqual(modeLabs("v2new", "family"));
    for (const n of [...TEAM_INVITE_LABS, "book_nav", "voice_sync", ...NEW_V2_FLAGS]) expect(labs).toContain(n);
    for (const n of NEW_V2_FLAGS) expect(labs).not.toContain(`!${n}`);
    expect(modeOf(labs, "family")).toBe("v2new");
  });

  it("в Production: не выбран — без book_nav и multi_topic; «v2» — с book_nav и voice_sync; «новая v2» — ещё multi_topic и long_record", () => {
    const none = valuesFor(prod, { labs: inviteModeLabs(true, null) });
    const v2 = valuesFor(prod, { labs: inviteModeLabs(true, "v2") });
    const v2new = valuesFor(prod, { labs: inviteModeLabs(true, "v2new") });
    expect([none.book_nav, none.voice_sync, none.multi_topic, none.long_record]).toEqual([false, false, false, false]);
    expect([v2.book_nav, v2.voice_sync, v2.multi_topic, v2.long_record]).toEqual([true, true, false, false]);
    expect([v2new.book_nav, v2new.voice_sync, v2new.multi_topic, v2new.long_record]).toEqual([true, true, true, true]);
    for (const v of [none, v2, v2new]) expect(v.book_assembler && v.consent_v2).toBe(true);
  });

  it("на staging (все флаги) «v2» держит семью без multi_topic и long_record", () => {
    const v2 = valuesFor(staging, { labs: inviteModeLabs(true, "v2") });
    expect([v2.multi_topic, v2.long_record, v2.book_nav]).toEqual([false, false, true]);
  });

  it("значение из app_settings: только {mode: v2 | v2new}, мусор — не выбран", () => {
    expect(parseInviteMode({ mode: "v2" })).toBe("v2");
    expect(parseInviteMode({ mode: "v2new" })).toBe("v2new");
    for (const v of [null, undefined, {}, { mode: "v1" }, { on: true }, "v2new", 1, []]) expect(parseInviteMode(v)).toBeNull();
  });
});

describe("чат M (#848): режим «новая v2+» (v2plus) = «новая v2» + PLUS_FLAGS", () => {
  // Снимок наборов до чата M (main 9f7a92c): ни один включённый флаг «v2» и «новой v2» не меняется; новое в них —
  // только записи «!» для PLUS_FLAGS (флаг в реестре без «!» на staging включило бы окружение).
  const BEFORE: Record<"v2" | "v2new", Record<"family" | "kiosk", string[]>> = {
    v2: {
      family: ["!demo_flag", "!family_region", "!long_record", "!multi_topic", "!third_lang", "book_assembler", "book_nav", "consent_v2", "culture_packs", "family_recipe", "family_review", "family_tree", "followup_addition", "gap_questions", "interview_ux", "judge_pairwise", "lang_change", "lang_kk", "little_story", "question_voice", "spoken_kk", "spoken_mixed", "storyteller_gender", "tales_v2", "voice_sync", "welcome_intro"],
      kiosk: ["!demo_flag", "!family_region", "!lang_change", "!lang_kk", "!long_record", "!multi_topic", "!spoken_kk", "!spoken_mixed", "!tales_v2", "!third_lang", "book_assembler", "book_nav", "consent_v2", "culture_packs", "family_recipe", "family_review", "family_tree", "followup_addition", "gap_questions", "interview_ux", "judge_pairwise", "little_story", "question_voice", "storyteller_gender", "voice_sync", "welcome_intro"],
    },
    v2new: {
      family: ["!demo_flag", "!family_region", "!third_lang", "book_assembler", "book_nav", "consent_v2", "culture_packs", "family_recipe", "family_review", "family_tree", "followup_addition", "gap_questions", "interview_ux", "judge_pairwise", "lang_change", "lang_kk", "little_story", "long_record", "multi_topic", "question_voice", "spoken_kk", "spoken_mixed", "storyteller_gender", "tales_v2", "voice_sync", "welcome_intro"],
      kiosk: ["!demo_flag", "!family_region", "!lang_change", "!lang_kk", "!spoken_kk", "!spoken_mixed", "!tales_v2", "!third_lang", "book_assembler", "book_nav", "consent_v2", "culture_packs", "family_recipe", "family_review", "family_tree", "followup_addition", "gap_questions", "interview_ux", "judge_pairwise", "little_story", "long_record", "multi_topic", "question_voice", "storyteller_gender", "voice_sync", "welcome_intro"],
    },
  };
  const plusOff = PLUS_FLAGS.map(offLab);
  const SOURCES = ["family", "kiosk"] as const;
  // чат T (05.12) chapter_fast и чат U (#875) name_spelling — флаги «новой v2»: в «v2» записью «!», в «новой v2» (и «новой v2+») включены
  const AFTER_M: Record<"v2" | "v2new", string[]> = { v2: ["!chapter_fast", "!name_spelling"], v2new: ["chapter_fast", "name_spelling"] };

  it("PLUS_FLAGS — пять флагов правок 05.12 и record_loop (#894), все в реестре, флаги семьи, в Production выключены", () => {
    expect([...PLUS_FLAGS]).toEqual(["touch_name_guard", "kr_structure_retry", "asr_v2", "asr_review", "chapter_polish", "record_loop"]);
    for (const n of PLUS_FLAGS) {
      expect(FLAG_NAMES).toContain(n);
      expect((FLAGS[n] as { everyone?: boolean }).everyone).toBeFalsy();
      expect((FLAGS[n] as { scope?: string }).scope ?? "family").toBe("family");
      expect(FLAGS[n].description).toMatch(/[а-яё]/i);
      expect(valuesFor(prod, { labs: [] })[n]).toBe(false);
      expect(isOn(n, prod)).toBe(false);
    }
  });

  it("снимок «v2» и «новой v2» не изменился: включённые флаги те же (+ chapter_fast у «новой v2»), добавились «!» для PLUS_FLAGS", () => {
    for (const mode of ["v2", "v2new"] as const) {
      for (const source of SOURCES) {
        const labs = modeLabs(mode, source);
        const before = BEFORE[mode][source];
        const now = [...before, ...AFTER_M[mode]];
        expect(labs.filter((l) => !l.startsWith("!")), `${mode}:${source} включённые`).toEqual(now.filter((l) => !l.startsWith("!")).sort());
        expect(labs, `${mode}:${source}`).toEqual([...now, ...plusOff].sort());
        // действующие флаги семьи — ровно как до чата M, на любом окружении; PLUS_FLAGS выключены и на staging
        for (const e of [prod, staging, envFlags("preview", undefined), envFlags("development", "none")]) {
          const got = valuesFor(e, { labs });
          for (const l of before) expect(got[(l.startsWith("!") ? l.slice(1) : l) as FlagName], `${mode}:${source} ${l}`).toBe(!l.startsWith("!"));
          for (const n of PLUS_FLAGS) expect(got[n], `${mode}:${source} ${n}`).toBe(false);
        }
      }
    }
  });

  it("v2plus = v2new + PLUS_FLAGS: отличается от «новой v2» только пятью флагами — там «!имя», здесь «имя»", () => {
    for (const source of SOURCES) {
      const labs = modeLabs("v2plus", source);
      const v2new = modeLabs("v2new", source);
      expect(labs).toEqual(v2new.map((l) => (plusOff.includes(l) ? l.slice(1) : l)).sort());
      expect(labs).toEqual([...BEFORE.v2new[source], ...AFTER_M.v2new, ...PLUS_FLAGS].sort());
      for (const n of PLUS_FLAGS) {
        expect(labs).toContain(n);
        expect(labs).not.toContain(`!${n}`);
        expect(v2new).toContain(`!${n}`);
        expect(modeLabs("v2", source)).toContain(`!${n}`);
        expect(modeLabs("v1", source)).toContain(`!${n}`);
      }
      expect(modeOf(labs, source)).toBe("v2plus");
      expect(modeOf(v2new, source)).toBe("v2new");
      // на любом окружении: все пять включены, остальные флаги семьи — как у «новой v2»
      for (const e of [prod, staging, envFlags("development", "none")]) {
        const got = valuesFor(e, { labs });
        const base = valuesFor(e, { labs: v2new });
        for (const n of v1OffFlags()) {
          if ((ADMIN_ONLY_FLAGS as readonly string[]).includes(n)) continue;
          expect(got[n], n).toBe((PLUS_FLAGS as readonly string[]).includes(n) ? true : base[n]);
        }
      }
    }
  });

  it("режим в списках: порядок v2 · новая v2 · новая v2+, подпись у «новой v2+»", () => {
    expect([...FAMILY_MODES]).toEqual(["v1", "v2", "v2new", "v2plus"]);
    expect([...KIOSK_MODES]).toEqual(["v2", "v2new", "v2plus"]);
    expect(MODE_LABELS.v2plus).toBe("новая v2+");
    expect(MODE_HINTS.v2plus).toBe("новая v2 + правки 05.12 (распознавание, литературная запись, имена)");
    expect(isFamilyMode("v2plus")).toBe(true);
    expect(isKioskMode("v2plus")).toBe(true);
    expect(isKioskMode("v1")).toBe(false);
  });

  it("киоск и приглашение принимают v2plus: значение app_settings и labs новой семьи", () => {
    expect(parseKioskMode({ mode: "v2plus" })).toBe("v2plus");
    expect(parseInviteMode({ mode: "v2plus" })).toBe("v2plus");
    expect(kioskModeLabs(true, "v2plus")).toEqual(modeLabs("v2plus", "kiosk"));
    expect(kioskModeLabs(false, "v2plus")).toEqual([]);
    expect(inviteModeLabs(true, "v2plus")).toEqual(modeLabs("v2plus", "family"));
    expect(inviteModeLabs(false, "v2plus")).toEqual([]);
    for (const n of PLUS_FLAGS) {
      expect(valuesFor(prod, { labs: inviteModeLabs(true, "v2plus") })[n]).toBe(true);
      expect(valuesFor(prod, { labs: kioskModeLabs(true, "v2plus") })[n]).toBe(true);
      // по умолчанию поведение прежнее: без режима и в «v2» / «новой v2» флагов нет
      for (const m of [null, "v2", "v2new"] as const) {
        expect(valuesFor(prod, { labs: inviteModeLabs(true, m) })[n]).toBe(false);
        expect(valuesFor(prod, { labs: kioskModeLabs(true, m) })[n]).toBe(false);
      }
    }
  });
});

describe("чат T: chapter_fast — флаг «новой v2» и «новой v2+», в «v1» / «v2» — с «!»", () => {
  it("в реестре, флаг семьи, в Production выключен", () => {
    expect(FLAG_NAMES).toContain("chapter_fast");
    expect((FLAGS.chapter_fast as { everyone?: boolean }).everyone).toBeFalsy();
    expect((FLAGS.chapter_fast as { scope?: string }).scope ?? "family").toBe("family");
    expect(valuesFor(prod, { labs: [] }).chapter_fast).toBe(false);
    expect(NEW_V2_FLAGS).toContain("chapter_fast");
  });

  it("v2new и v2plus включают, v1 и v2 пишут «!» — на любом окружении, у семьи и киоска", () => {
    for (const source of ["family", "kiosk"] as const) {
      for (const mode of ["v2new", "v2plus"] as const) {
        expect(modeLabs(mode, source)).toContain("chapter_fast");
        expect(modeLabs(mode, source)).not.toContain("!chapter_fast");
      }
      for (const mode of ["v1", "v2"] as const) expect(modeLabs(mode, source)).toContain("!chapter_fast");
      for (const e of [prod, staging, envFlags("development", "none")]) {
        expect(valuesFor(e, { labs: modeLabs("v2new", source) }).chapter_fast).toBe(true);
        expect(valuesFor(e, { labs: modeLabs("v2plus", source) }).chapter_fast).toBe(true);
        expect(valuesFor(e, { labs: modeLabs("v2", source) }).chapter_fast).toBe(false);
        expect(valuesFor(e, { labs: modeLabs("v1", source) }).chapter_fast).toBe(false);
      }
    }
    // режим не выбран — как раньше: решает окружение (в Production выключен)
    expect(valuesFor(prod, { labs: inviteModeLabs(true, null) }).chapter_fast).toBe(false);
    expect(valuesFor(prod, { labs: kioskModeLabs(true, null) }).chapter_fast).toBe(false);
  });
});

describe("чат U (#875): name_spelling — в «новой v2» и «новой v2+», у «v1» и «v2» — с «!»", () => {
  it("режимы семьи и киоска; в Production без labs выключен", () => {
    expect(FLAG_NAMES).toContain("name_spelling");
    expect(NEW_V2_FLAGS).toContain("name_spelling");
    for (const source of ["family", "kiosk"] as const) {
      expect(modeLabs("v1", source)).toContain("!name_spelling");
      expect(modeLabs("v2", source)).toContain("!name_spelling");
      for (const mode of ["v2new", "v2plus"] as const) {
        expect(modeLabs(mode, source)).toContain("name_spelling");
        expect(modeLabs(mode, source)).not.toContain("!name_spelling");
        expect(valuesFor(prod, { labs: modeLabs(mode, source) }).name_spelling).toBe(true);
      }
      expect(valuesFor(staging, { labs: modeLabs("v2", source) }).name_spelling).toBe(false);
      expect(valuesFor(staging, { labs: modeLabs("v1", source) }).name_spelling).toBe(false);
    }
    expect(valuesFor(prod, { labs: [] }).name_spelling).toBe(false);
    expect(valuesFor(prod, { labs: inviteModeLabs(true, null) }).name_spelling).toBe(false);
    expect(valuesFor(prod, { labs: kioskModeLabs(true, null) }).name_spelling).toBe(false);
  });
});

describe("чат 2A (07.12): «новая v2+» — единственная версия", () => {
  const SOURCES = ["family", "kiosk"] as const;
  const on = (labs: readonly string[]) => labs.filter((l) => !l.startsWith("!"));

  it("флаги v2+ в реестре (v2plus: true) — ровно включённые флаги «новой v2+» семьи по приглашению; все — флаги семьи", () => {
    expect(v2plusFlags().sort()).toEqual(on(modeLabs("v2plus", "family")));
    expect(v2plusFlags()).toEqual(expect.arrayContaining([...NEW_V2_FLAGS, ...PLUS_FLAGS, ...MODE_V2_FLAGS, ...TEAM_INVITE_LABS, ...KIOSK_LABS]));
    for (const n of v2plusFlags()) {
      expect(FLAGS[n].scope ?? "family").toBe("family");
      expect(FLAGS[n].everyone).toBeFalsy(); // everyone «!» не выключает — v2+ должен выключаться
    }
    for (const n of ["demo_flag", "start_v2", "third_lang", "quality_loop", "kiosk_v2", "bot_v2"] as const) expect(FLAGS[n].v2plus).toBeFalsy();
  });

  it("Production: семья без labs — флаги v2+ включены, остальные — нет; как семья по приглашению со снимком v2+", () => {
    for (const labs of [undefined, null, []]) {
      const v = valuesFor(prod2A, labs === undefined ? undefined : { labs });
      expect(FLAG_NAMES.filter((n) => v[n]).sort()).toEqual([...v2plusFlags(), ...FLAG_NAMES.filter((n) => FLAGS[n].everyone)].sort()); // + everyone (чат 2C-1: start_v2)
    }
    expect(valuesFor(prod2A, { labs: [] })).toEqual(valuesFor(prod2A, { labs: newFamilyLabs("family") }));
    // старое приглашение без режима (TEAM_INVITE_LABS) и киоск без режима (KIOSK_LABS) — теперь тоже v2+
    expect(valuesFor(prod2A, { labs: inviteLabs(true) })).toEqual(valuesFor(prod2A, { labs: [] }));
    expect(valuesFor(prod2A, { labs: kioskLabs(true) })).toEqual(valuesFor(prod2A, { labs: [] }));
  });

  it("снимки labs любых режимов ведут себя как раньше (отрицания «!» работают): Production после 2A = Production до 2A", () => {
    for (const source of SOURCES) {
      for (const mode of FAMILY_MODES) {
        const labs = modeLabs(mode, source);
        expect(valuesFor(prod2A, { labs })).toEqual(valuesFor(prod, { labs }));
      }
    }
    // семья v1: ни одного флага; семья v2: без multi_topic и правок 05.12
    expect(Object.entries(valuesFor(prod2A, { labs: modeLabs("v1") })).filter(([n]) => !FLAGS[n as FlagName].everyone).some(([, on]) => on)).toBe(false); // everyone (start_v2, чат 2C-1) — включён и у семьи v1
    for (const n of [...NEW_V2_FLAGS, ...PLUS_FLAGS]) expect(valuesFor(prod2A, { labs: modeLabs("v2") })[n]).toBe(false);
  });

  it("новые семьи — всегда «новая v2+» своего источника; киоск — как раньше без казахского, смены языков и «Сказки 2.0»", () => {
    expect(NEW_FAMILY_MODE).toBe("v2plus");
    for (const source of SOURCES) expect(newFamilyLabs(source)).toEqual(modeLabs("v2plus", source));
    const kiosk = valuesFor(prod2A, { labs: newFamilyLabs("kiosk") });
    for (const n of ["lang_kk", "spoken_kk", "spoken_mixed", "lang_change", "tales_v2"] as const) expect(kiosk[n]).toBe(false);
    for (const n of [...KIOSK_LABS, ...NEW_V2_FLAGS, ...PLUS_FLAGS, ...MODE_V2_FLAGS]) expect(kiosk[n]).toBe(true);
    // и на staging (все флаги окружения) — тот же набор: «!» в снимке сильнее окружения
    expect(valuesFor(staging, { labs: newFamilyLabs("kiosk") })).toMatchObject({ lang_kk: false, tales_v2: false, third_lang: false, record_loop: true });
  });

  it("версия семьи в карточке /admin/families: «v2+» или «исключение: …»", () => {
    for (const source of SOURCES) {
      for (const labs of [undefined, null, [], newFamilyLabs(source), modeLabs("v2plus", source), ["demo_flag", "!third_lang", "!start_v2"]]) {
        expect(familyVersion(labs, source)).toEqual({ kind: "v2plus" });
      }
    }
    // киоск пишет «!lang_kk» сам — это v2+ киоска; у семьи по приглашению — исключение
    expect(familyVersion(newFamilyLabs("kiosk"), "kiosk")).toEqual({ kind: "v2plus" });
    expect(familyVersion(newFamilyLabs("kiosk"), "family")).toEqual({ kind: "exception", off: ["lang_change", "lang_kk", "spoken_kk", "spoken_mixed", "tales_v2"] });
    const v2 = familyVersion(modeLabs("v2"), "family");
    expect(v2).toEqual({ kind: "exception", off: [...NEW_V2_FLAGS, ...PLUS_FLAGS].sort() });
    expect(familyVersion(["!record_loop", "book_assembler"])).toEqual({ kind: "exception", off: ["record_loop"] });
    expect(familyVersionLabel({ kind: "v2plus" })).toBe("v2+");
    expect(familyVersionLabel({ kind: "exception", off: ["asr_v2", "record_loop"] })).toBe("исключение: asr_v2, record_loop");
    expect(familyVersion(modeLabs("v1")).kind).toBe("exception");
  });
});
