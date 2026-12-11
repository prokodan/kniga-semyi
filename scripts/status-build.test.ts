import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildStatus, loadEntries, parseEntry, renderStatus, sortEntries, ZONES, type StatusEntry } from "./status-build.mjs";

const ROOT = path.resolve(__dirname, "..");
const ok = (code = "Т1", extra = "") => `---\ncode: ${code}\nzone: Z6\ndate: 2026-12-11\ntitle: Заголовок\n${extra}---\nТекст записи.\n`;
const entry = (over: Partial<StatusEntry>): StatusEntry => ({ code: "A1", zone: "Z2", date: "2026-12-10", title: "t", flag: "", issues: "", body: "b", ...over });

describe("status-build #1103", () => {
  it("записи docs/status/*.md в репозитории — в правильном формате (иначе сводка не соберётся)", () => {
    const { entries, errors } = loadEntries(ROOT);
    expect(errors).toEqual([]);
    expect(entries.length).toBeGreaterThan(0);
  });

  it("сводка собирается без ошибок и ссылается на архив каждой зоны", () => {
    const { errors, text } = buildStatus(ROOT);
    expect(errors).toEqual([]);
    for (const [z] of ZONES) expect(text).toContain(`status/archive/${z}.md`);
  });

  it("разбор: нормальная запись", () => {
    const r = parseEntry("Т1.md", ok("Т1", "flag: accounts_v1\nissues: #1 #2\n"));
    expect(r).toMatchObject({ ok: true, entry: { code: "Т1", zone: "Z6", date: "2026-12-11", flag: "accounts_v1", issues: "#1 #2", body: "Текст записи." } });
  });

  it.each([
    ["без шапки", "Просто текст", "нет шапки"],
    ["шапка не закрыта", "---\ncode: A\n", "не закрыта"],
    ["нет обязательного поля", "---\ncode: A\nzone: Z1\ndate: 2026-12-11\n---\nx", "нет «title»"],
    ["код не совпадает с файлом", ok("Другой"), "не совпадает с именем файла"],
    ["зона не из списка", ok("Т1").replace("Z6", "Z9"), "зона «Z9»"],
    ["плохая дата", ok("Т1").replace("2026-12-11", "11.12.2026"), "ГГГГ-ММ-ДД"],
    ["невозможная дата", ok("Т1").replace("2026-12-11", "2026-13-45"), "ГГГГ-ММ-ДД"],
    ["неизвестный ключ", ok("Т1", "owner: x\n"), "неизвестный ключ"],
    ["пустой текст", "---\ncode: Т1\nzone: Z6\ndate: 2026-12-11\ntitle: t\n---\n\n", "нет текста"],
  ])("разбор: %s — понятная ошибка", (_n, text, part) => {
    const r = parseEntry("Т1.md", text);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain(part);
  });

  it("порядок: новые сверху, при равной дате — по коду (детерминированно)", () => {
    const sorted = sortEntries([entry({ code: "B", date: "2026-12-10" }), entry({ code: "C", date: "2026-12-11" }), entry({ code: "A", date: "2026-12-10" })]);
    expect(sorted.map((e) => e.code)).toEqual(["C", "A", "B"]);
  });

  it("сводка: по RECENT последних записей зоны, остальные — счётчиком; `|` в заголовке экранируется; сборка повторяема", () => {
    const many = Array.from({ length: 10 }, (_, i) => entry({ code: `Z${i}x`, date: `2026-12-${String(i + 1).padStart(2, "0")}`, title: i === 9 ? "a | b" : "t" }));
    const args = { entries: many, intro: "ШАПКА", footer: "ХВОСТ", archive: ["Z2"], recent: 3 };
    const text = renderStatus(args);
    expect(text).toBe(renderStatus({ ...args, entries: [...many].reverse() }));
    expect(text).toContain("ШАПКА");
    expect(text).toContain("ХВОСТ");
    expect(text).toContain("a \\| b");
    expect(text).toContain("Ещё записей зоны: 7");
    expect(text.match(/\| \d\d\.12 \|/g)).toHaveLength(3);
    expect(text).toContain("status/archive/Z2.md");
    expect(text).not.toContain("status/archive/Z1.md");
  });

  it("сводка не содержит времени сборки (иначе ночной PR открывался бы каждую ночь)", () => {
    expect(renderStatus({ entries: [], intro: "", footer: "" })).not.toMatch(/\d{2}:\d{2}/);
  });
});
