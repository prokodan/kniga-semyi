// А5-2 (#1120): суточная сводка доступов к данным семей в боте — только числа, без семей, причин и сотрудников.
import { describe, expect, it } from "vitest";
import { accessBlock, summarizeAccess, withAccessBlock } from "./access";

const F = (n: number) => `0000000${n}-1111-4111-8111-111111111111`;

describe("сводка доступов", () => {
  it("считает запросы, открытия, чтения, раскрытия по PIN и разные семьи (открытие, чтение, раскрытие)", () => {
    const s = summarizeAccess([
      { action: "grant_request", family_id: F(1) },
      { action: "grant_open", family_id: F(1) },
      { action: "read", family_id: F(1) },
      { action: "read", family_id: F(1).toUpperCase() },
      { action: "read", family_id: F(2) },
      { action: "reveal", family_id: F(3) },
      { action: "grant_close", family_id: F(1) }, // закрытие семью «затронутой» не делает
      { action: "invite", family_id: F(4) }, // чужие действия журнала не считаются
      { action: "grant_request", family_id: null },
    ]);
    expect(s).toEqual({ requests: 2, opened: 1, reads: 3, reveals: 1, families: 3 });
  });

  it("блок: только числа; число семей меньше порога — «<3»; пустые сутки — одна спокойная строка", () => {
    expect(accessBlock({ requests: 0, opened: 0, reads: 0, reveals: 0, families: 0 })).toEqual([
      "<b>🔐 Доступ к данным семей за сутки</b>",
      "Обращений нет — данные семей никто не открывал.",
    ]);
    const b = accessBlock({ requests: 2, opened: 1, reads: 7, reveals: 0, families: 1 }).join("\n");
    expect(b).toContain("запросов break-glass 2 · открыто 1 · чтений 7 · семей &lt;3");
    expect(b).not.toContain("по PIN");
    expect(accessBlock({ requests: 0, opened: 0, reads: 4, reveals: 2, families: 5 }).join("\n")).toContain("по PIN 2 · семей 5");
  });

  it("в блоке нет id семей, псевдонимов, причин и номеров обращений", () => {
    const text = accessBlock(summarizeAccess([{ action: "grant_open", family_id: F(1) }, { action: "read", family_id: F(1) }])).join("\n");
    expect(text).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}/);
    expect(text).not.toMatch(/fam-/);
  });

  it("вставляется перед строкой «Пульт — /menu»; нет блока — сводка без изменений; нет такой строки — в конец", () => {
    const digest = "<b>☀️ Доброе утро! Сводка</b>\n\n✅ Всё спокойно.\n\nПульт — /menu · /status";
    const block = ["<b>🔐 Доступ</b>", "Обращений нет."];
    expect(withAccessBlock(digest, null)).toBe(digest);
    expect(withAccessBlock(digest, [])).toBe(digest);
    expect(withAccessBlock(digest, block)).toBe("<b>☀️ Доброе утро! Сводка</b>\n\n✅ Всё спокойно.\n\n<b>🔐 Доступ</b>\nОбращений нет.\n\nПульт — /menu · /status");
    expect(withAccessBlock("просто текст", block)).toBe("просто текст\n\n<b>🔐 Доступ</b>\nОбращений нет.");
  });
});
