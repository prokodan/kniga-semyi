// Z6: скрипт удаления семей отказывается трогать демо и неоднозначные id; подтверждение «УДАЛИТЬ <N>»;
// порядок шагов; файлы — только из папки семьи и из путей голосовых клипов.
import { describe, expect, it } from "vitest";
import { DEMO_FAMILY, DEMO_KIOSK_FAMILY } from "@/fixtures/demo/family";
import {
  PROTECTED_IDS,
  STEPS,
  checkConfirm,
  confirmPhrase,
  ownPaths,
  parsePrefixes,
  runFamilyDeletion,
  selectFamilies,
  voiceFiles,
  type FamilyRow,
  type Step,
  type StepOps,
} from "./delete-families.plan";

const AT = "2026-11-24T10:00:00Z";
const fam = (id: string, source: FamilyRow["source"], is_demo = false): FamilyRow => ({ id, source, is_demo, created_at: AT });

const PAK = "c3dc4316-3e73-468e-9c3e-67eb84b27df8";
const KHAN = "a95cf79f-8b1a-419a-86c9-de6a468b99e0";

const all: FamilyRow[] = [
  fam("19b31d8c-0000-4000-8000-000000000001", "kiosk"),
  fam("aa41aa7c-0000-4000-8000-000000000002", "kiosk"),
  fam("bbbbbbbb-0000-4000-8000-000000000003", "family"),
  fam("cccccccc-0000-4000-8000-000000000004", "kiosk", true),
  fam("dddddddd-0000-4000-8000-000000000005", "kiosk"),
  fam("dddddddd-1111-4000-8000-000000000006", "kiosk"),
  fam(PAK, "family"), // даже если бы флажок is_demo слетел
  fam(KHAN, "kiosk"),
  fam(DEMO_KIOSK_FAMILY.id, "kiosk"),
  fam(DEMO_FAMILY.id, "family", true),
];

describe("delete-families: отбор", () => {
  it("семьи любого источника (kiosk и family) — к удалению", () => {
    const s = selectFamilies(parsePrefixes("19b31d8c, bbbbbbbb"), all);
    expect(s.refused).toEqual([]);
    expect(s.families.map((f) => f.id.slice(0, 8))).toEqual(["19b31d8c", "bbbbbbbb"]);
  });

  it("повтор одного id не удваивает семью", () => {
    const s = selectFamilies(parsePrefixes("19b31d8c,19B31D8C-0000"), all);
    expect(s.families).toHaveLength(1);
  });

  it("отказ: is_demo, неизвестный, неоднозначный, короткий, all", () => {
    const s = selectFamilies(parsePrefixes("cccccccc,eeeeeeee,dddddddd,19b3,all"), all);
    expect(s.refused.map((r) => [r.prefix, r.reason.split(" ")[0]])).toEqual([
      ["cccccccc", "демо-семья"],
      ["eeeeeeee", "семья"],
      ["dddddddd", "совпадает"],
      ["19b3", "нужен"],
      ["all", "нужен"],
    ]);
    expect(s.refused[2]!.reason).toContain("2 семьями");
    expect(s.families).toEqual([]);
  });

  it("защищённые id (демо Пак и Хан, демо из фикстур) не удаляются, даже без is_demo", () => {
    for (const id of [PAK, KHAN, DEMO_KIOSK_FAMILY.id, DEMO_FAMILY.id]) {
      const s = selectFamilies([id.toLowerCase()], all);
      expect(s.families).toEqual([]);
      expect(s.refused[0]!.reason).toMatch(/демо/);
    }
    expect(PROTECTED_IDS.has(PAK)).toBe(true);
    expect(PROTECTED_IDS.has(KHAN)).toBe(true);
  });

  it("защита по короткому префиксу и по заглавным буквам", () => {
    expect(selectFamilies(["c3dc4316"], all).refused[0]!.reason).toMatch(/демо/);
    expect(selectFamilies(parsePrefixes("A95CF79F"), all).refused[0]!.reason).toMatch(/демо/);
  });

  it("защищённый id среди обычных — отказ в списке, обычные семьи при этом отобраны (скрипт при отказе не удалит ничего)", () => {
    const s = selectFamilies(parsePrefixes(`19b31d8c,${PAK}`), all);
    expect(s.refused).toHaveLength(1);
    expect(s.families).toHaveLength(1); // скрипт проверяет refused первым и выходит до удаления
  });

  it("пустой список — отказ", () => {
    expect(selectFamilies(parsePrefixes(" , "), all).refused).toHaveLength(1);
  });
});

describe("delete-families: подтверждение", () => {
  it("без apply подтверждение не нужно", () => {
    expect(checkConfirm(false, "", 2)).toBeNull();
    expect(checkConfirm(false, "что угодно", 2)).toBeNull();
  });

  it("apply: ровно «УДАЛИТЬ N», где N — число семей в плане", () => {
    expect(confirmPhrase(3)).toBe("УДАЛИТЬ 3");
    expect(checkConfirm(true, "УДАЛИТЬ 3", 3)).toBeNull();
  });

  it("неверный confirm — отказ: пусто, другое число, регистр, пробелы, латиница", () => {
    for (const bad of ["", "УДАЛИТЬ 2", "удалить 3", "УДАЛИТЬ 3 ", " УДАЛИТЬ 3", "УДАЛИТЬ  3", "УДАЛИТЬ3", "YDAJIИTЬ 3", "3"]) {
      expect(checkConfirm(true, bad, 3), JSON.stringify(bad)).toMatch(/УДАЛИТЬ 3/);
    }
  });
});

describe("delete-families: порядок шагов", () => {
  const recorder = (failAt?: Step) => {
    const calls: Step[] = [];
    const ops = Object.fromEntries(
      STEPS.map((s) => [
        s,
        async () => {
          calls.push(s);
          if (s === failAt) throw new Error(`сбой ${s}`);
        },
      ]),
    ) as StepOps;
    return { calls, ops };
  };

  it("файлы → файлы голоса → voice_clips → ai_usage → семья", async () => {
    expect(STEPS).toEqual(["storage", "voice_files", "voice_clips", "ai_usage", "family"]);
    const { calls, ops } = recorder();
    const res = await runFamilyDeletion(ops);
    expect(calls).toEqual(["storage", "voice_files", "voice_clips", "ai_usage", "family"]);
    expect(res).toEqual({ status: "deleted", done: calls });
  });

  it("ошибка на а), б) или в) — семья в базе не удаляется, статус «частично»", async () => {
    for (const failAt of ["storage", "voice_files", "voice_clips", "ai_usage"] as const) {
      const { calls, ops } = recorder(failAt);
      const res = await runFamilyDeletion(ops);
      expect(res.status, failAt).toBe("partial");
      expect(res.failedStep).toBe(failAt);
      expect(calls, failAt).not.toContain("family");
      expect(calls.at(-1)).toBe(failAt); // дальше не идём
    }
  });

  it("ошибка в сообщении обрезается и не теряет шаг", async () => {
    const { ops } = recorder();
    ops.storage = async () => {
      throw new Error("x".repeat(500));
    };
    const res = await runFamilyDeletion(ops);
    expect(res.error).toHaveLength(160);
    expect(res.done).toEqual([]);
  });
});

describe("delete-families: файлы", () => {
  it("только под папкой семьи; общие голоса демо и «..» не трогаем", () => {
    const id = "19b31d8c-0000-4000-8000-000000000001";
    expect(ownPaths(id, [`${id}/st/story-1.m4a`, `/${id}/kniga.pdf`, "_demo/consent.m4a", `${id}/../x`, null, `${id}/st/story-1.m4a`])).toEqual({
      own: [`${id}/kniga.pdf`, `${id}/st/story-1.m4a`],
      foreign: [`${id}/../x`, "_demo/consent.m4a"],
    });
  });

  it("голосовые клипы: path → voice-public при public, иначе voice; orig_path — всегда voice; без дублей", () => {
    expect(
      voiceFiles([
        { hash: "a", path: "live/a.mp3", orig_path: "orig/a.wav", public: false },
        { hash: "b", path: "pub/b.mp3", orig_path: null, public: true },
        { hash: "c", path: null, orig_path: null, public: null },
        { hash: "d", path: "live/a.mp3", orig_path: "orig/a.wav", public: null },
      ]),
    ).toEqual({ voice: ["live/a.mp3", "orig/a.wav"], voicePublic: ["pub/b.mp3"] });
  });
});
