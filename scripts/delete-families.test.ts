// Z6: скрипт удаления семей отказывается трогать демо и неоднозначные id; подтверждение «УДАЛИТЬ <N>»;
// порядок шагов; файлы — только из папки семьи и из путей голосовых клипов.
// 2B: защищены только демо v2+ «Пак» и «Хан»; include_demo разрешает is_demo (старые демо v1) с «УДАЛИТЬ ДЕМО <N>».
import { describe, expect, it } from "vitest";
import { FIXTURE_FAMILY, FIXTURE_KIOSK_FAMILY } from "@/fixtures/sample/family";
import { readFileSync } from "node:fs";
import { keystoreUrl } from "./delete-families.plan";
import { deleteUnlinked, UNLINKED } from "./delete-families.unlinked";
import {
  cacheFileRefs,
  PROTECTED_IDS,
  STEPS,
  checkConfirm,
  confirmPhrase,
  familyDeleteFilter,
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
  fam(FIXTURE_KIOSK_FAMILY.id, "kiosk", true),
  fam(FIXTURE_FAMILY.id, "family", true),
];
/** Те же семьи, но «Пак» и «Хан» уже помечены is_demo (SQL Данила из PR 2B). */
const allMarked: FamilyRow[] = all.map((f) => (f.id === PAK || f.id === KHAN ? { ...f, is_demo: true } : f));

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

  it("PROTECTED_IDS — ровно два: демо Пак и Хан; фикстура больше не защищена", () => {
    expect([...PROTECTED_IDS].sort()).toEqual([KHAN, PAK].sort());
    expect(PROTECTED_IDS.has(FIXTURE_FAMILY.id)).toBe(false);
    expect(PROTECTED_IDS.has(FIXTURE_KIOSK_FAMILY.id)).toBe(false);
  });

  it("защищённые id (Пак и Хан) не удаляются: без is_demo, с is_demo, с include_demo — никогда", () => {
    for (const rows of [all, allMarked]) {
      for (const includeDemo of [false, true]) {
        for (const id of [PAK, KHAN]) {
          const s = selectFamilies([id.toLowerCase()], rows, { includeDemo });
          expect(s.families).toEqual([]);
          expect(s.refused[0]!.reason).toMatch(/защищённый id/);
        }
      }
    }
  });

  it("is_demo без include_demo — отказ (по умолчанию include_demo = false)", () => {
    for (const id of [FIXTURE_FAMILY.id, FIXTURE_KIOSK_FAMILY.id]) {
      const s = selectFamilies([id], all);
      expect(s.families).toEqual([]);
      expect(s.refused[0]!.reason).toMatch(/include_demo/);
    }
  });

  it("include_demo = true: старые демо v1 по полным id — к удалению (запуск Данила из PR 2B)", () => {
    const s = selectFamilies(parsePrefixes(`${FIXTURE_FAMILY.id},${FIXTURE_KIOSK_FAMILY.id}`), allMarked, { includeDemo: true });
    expect(s.refused).toEqual([]);
    expect(s.families.map((f) => f.id)).toEqual([FIXTURE_FAMILY.id, FIXTURE_KIOSK_FAMILY.id]);
    expect(checkConfirm(true, "УДАЛИТЬ ДЕМО 2", s.families.length, true)).toBeNull();
  });

  it("include_demo = true не открывает защищённые: Пак в списке со старыми демо — отказ всему запуску", () => {
    const s = selectFamilies(parsePrefixes(`${FIXTURE_FAMILY.id},${PAK}`), allMarked, { includeDemo: true });
    expect(s.refused.map((r) => r.prefix)).toEqual([PAK]);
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

  it("include_demo: ровно «УДАЛИТЬ ДЕМО N»; обычная фраза не подходит, и наоборот", () => {
    expect(confirmPhrase(2, true)).toBe("УДАЛИТЬ ДЕМО 2");
    expect(checkConfirm(true, "УДАЛИТЬ ДЕМО 2", 2, true)).toBeNull();
    for (const bad of ["УДАЛИТЬ 2", "УДАЛИТЬ ДЕМО 1", "удалить демо 2", "УДАЛИТЬ ДЕМО 2 ", "УДАЛИТЬ  ДЕМО 2", "УДАЛИТЬ DEMO 2", ""]) {
      expect(checkConfirm(true, bad, 2, true), JSON.stringify(bad)).toMatch(/УДАЛИТЬ ДЕМО 2/);
    }
    expect(checkConfirm(true, "УДАЛИТЬ ДЕМО 2", 2, false)).toMatch(/«УДАЛИТЬ 2»/);
    expect(checkConfirm(false, "", 2, true)).toBeNull();
  });
});

describe("delete-families: предохранитель в запросе DELETE", () => {
  it("без include_demo — is_demo=eq.false; защищённые id — всегда", () => {
    const id = FIXTURE_FAMILY.id;
    expect(familyDeleteFilter(id)).toBe(`id=eq.${id}&is_demo=eq.false&id=not.in.(${[...PROTECTED_IDS].join(",")})`);
    const withDemo = familyDeleteFilter(id, true);
    expect(withDemo).not.toContain("is_demo");
    expect(withDemo).toContain(PAK);
    expect(withDemo).toContain(KHAN);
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

  it("ключ семьи (А4-2) → файлы → файлы голоса → voice_clips → кэш ИИ → ai_usage → заказы (S2d) → семья", async () => {
    expect(STEPS).toEqual(["keys", "storage", "voice_files", "voice_clips", "ai_cache", "ai_usage", "orders", "family"]);
    const { calls, ops } = recorder();
    const res = await runFamilyDeletion(ops);
    expect(calls).toEqual(["keys", "storage", "voice_files", "voice_clips", "ai_cache", "ai_usage", "orders", "family"]);
    expect(res).toEqual({ status: "deleted", done: calls });
  });

  it("ошибка на а), б) или в) — семья в базе не удаляется, статус «частично»", async () => {
    for (const failAt of ["keys", "storage", "voice_files", "voice_clips", "ai_cache", "ai_usage", "orders"] as const) {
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
    expect(res.done).toEqual(["keys"]);
  });
});

describe("delete-families: кэш ИИ (А1в)", () => {
  it("файлы кэша по ссылкам из строк: без пустых, «..» и дублей, по бакетам", () => {
    expect(
      cacheFileRefs([
        { bucket: "illustrations", path: "fam/cache/b.png" },
        { bucket: "illustrations", path: "/fam/cache/a.png" },
        { bucket: "illustrations", path: "fam/cache/b.png" },
        { bucket: "illustrations", path: "fam/../x.png" },
        { bucket: "illustrations", path: "_shared/cache/s.png" },
        { bucket: null, path: null },
        { bucket: "illustrations", path: null },
      ]),
    ).toEqual({ illustrations: ["_shared/cache/s.png", "fam/cache/a.png", "fam/cache/b.png"] });
    expect(cacheFileRefs([])).toEqual({});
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

describe("Ф1 #1621 · строки без FK (ссылка родных на аудиокнигу)", () => {
  const ID = "33333333-3333-4333-8333-333333333333";

  it("audiobook_shares удаляется по family_id той семьи", async () => {
    const calls: string[] = [];
    expect(await deleteUnlinked(async (t, f) => void calls.push(`${t}?${f}`), ID)).toEqual(["audiobook_shares"]);
    expect(calls).toEqual([`audiobook_shares?family_id=eq.${ID}`]);
    expect(UNLINKED).toContain("audiobook_shares");
  });

  it("таблицы ещё нет (до migrate) — пропуск без ошибки; другая ошибка — наружу", async () => {
    expect(await deleteUnlinked(async () => Promise.reject(new Error("/rest/v1/audiobook_shares: HTTP 404 PGRST205")), ID)).toEqual([]);
    await expect(deleteUnlinked(async () => Promise.reject(new Error("HTTP 500 boom")), ID)).rejects.toThrow("HTTP 500");
  });
});

describe("#1137: свой адрес keystore после полной изоляции", () => {
  it("задан — берётся он, нет или пусто — общее подключение, как было", () => {
    expect(keystoreUrl({ DELETE_DB_URL: "общий", DELETE_KEYSTORE_URL: " ключи " })).toBe("ключи");
    expect(keystoreUrl({ DELETE_DB_URL: "общий", DELETE_KEYSTORE_URL: " " })).toBe("общий");
    expect(keystoreUrl({ DELETE_KEYSTORE_URL: "ключи" })).toBe("ключи");
    expect(keystoreUrl({})).toBe("");
  });
  it("workflow отдаёт секрет своей цели и прячет его в логе", () => {
    const yml = readFileSync(".github/workflows/delete-families.yml", "utf8");
    expect(yml).toContain("PROD_KEYSTORE_URL: ${{ secrets.KEYSTORE_DB_URL }}");
    expect(yml).toContain("STG_KEYSTORE_URL: ${{ secrets.STAGING_KEYSTORE_DB_URL }}");
    expect(yml).toMatch(/"staging" \]; then .*ks="\$STG_KEYSTORE_URL"; else .*ks="\$PROD_KEYSTORE_URL"/);
    expect(yml).toContain('echo "::add-mask::$ks"');
    // уборка staging удаляет тем же скриптом — ей адрес только staging
    expect(readFileSync(".github/workflows/staging-tidy.yml", "utf8")).toContain("STG_KEYSTORE_DB_URL: ${{ secrets.STAGING_KEYSTORE_DB_URL }}");
  });
});
