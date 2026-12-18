// Л11b (#1452): подписи древа на языке интерфейса — каждая русская подпись родства из labels.ts переведена; ru — как было.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PLACE_ROLES } from "./edit";
import { KIN_KEYS, kinText, placeRoleText, rowSecond, rowText } from "./i18n";
import { rowTitle } from "./rows";

// у украинского часть слов совпадает с русскими («мама», «брат», «сват») — его покрытие проверяет KIN_KEYS
const OTHER = ["en", "kk", "ko", "tr"] as const; // ТР3: + tr
const labelsRu = [...readFileSync(path.join(__dirname, "labels.ts"), "utf8").matchAll(/L\("([^"]+)"/g)].map((m) => m[1]!);

describe("подписи древа на языке интерфейса", () => {
  it("каждая подпись родства из labels.ts есть в переводах; ru — сама подпись", () => {
    expect(labelsRu.length).toBeGreaterThan(50);
    expect([...new Set(labelsRu)].filter((ru) => !KIN_KEYS.includes(ru))).toEqual([]);
    for (const ru of labelsRu) {
      expect(kinText({ ru }, "ru")).toBe(ru);
      for (const l of OTHER) expect(kinText({ ru }, l), `${ru} → ${l}`).not.toBe(ru);
    }
  });

  it("en / ko / tr — без кириллицы; роли мест и ряды переведены", () => {
    for (const ru of labelsRu) for (const l of ["en", "ko", "tr"] as const) expect(kinText({ ru }, l)).not.toMatch(/[А-Яа-яЁё]/);
    for (const r of PLACE_ROLES) {
      expect(placeRoleText(r, "ru")).toBe(r.ru);
      for (const l of OTHER) expect(placeRoleText(r, l)).not.toBe(r.ru);
    }
    for (let rel = -4; rel <= 4; rel++) {
      const t = rowTitle(rel)!;
      expect(rowText(t, rel, "ru")).toBe(t.ru);
      expect(rowText(t, rel, "en")).not.toMatch(/[А-Яа-яЁё]/);
      expect(rowText(t, rel, "tr")).not.toMatch(/[А-Яа-яЁё]/);
    }
    expect(rowText(rowTitle(0, null, true)!, 0, "ru", true)).toBe("Рассказчица и семья");
    expect(rowText(rowTitle(0, null, true)!, 0, "uk", true)).toBe("Оповідачка і родина");
    // ТР3: турецкие подписи — свои, не русские
    expect(kinText({ ru: "внучка" }, "tr")).toBe("kız torunu");
    expect(placeRoleText({ role: "mother", ru: "мама" }, "tr")).toBe("annesi");
    expect(rowText(rowTitle(2)!, 2, "tr")).toBe("Torunlar");
  });

  it("второй язык ряда не повторяется, если интерфейс уже на нём", () => {
    const ko = rowTitle(-1, "ko")!;
    expect(rowSecond(ko, "ru")).toBe("부모");
    expect(rowSecond(ko, "ko")).toBeNull();
    expect(kinText(null, "en")).toBeUndefined();
  });
});
