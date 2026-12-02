import { describe, expect, it } from "vitest";
import { OTK_RESULT_VERSION } from "@/lib/otk/result";
import { buildQualityReport } from "./report";
import { fakeBook } from "./fixtures";

const win = ["chapter", "chapter", "chapter", "tie", "chapter", "chapter", "tie", "chapter"] as const;
const mixed = ["chapter", "tie", "stories", "tie", "chapter", "tie", "stories", "tie"] as const;
const lose = ["stories", "stories", "stories", "tie", "stories", "stories", "stories", "stories"] as const;

describe("ОТК: buildQualityReport — одна функция отчёта", () => {
  it("вердикт «лучше», когда глава выигрывает уверенно; паспорт и комментарий собраны", () => {
    const r = buildQualityReport([fakeBook("saule", win), fakeBook("lyudmila", win), fakeBook("nikolai", win)]);
    expect(r.verdict).toBe("better");
    expect(r.gate.personas).toEqual(["lyudmila", "nikolai", "saule"]);
    expect(r.gate.passport.chapters).toBe(24);
    expect(r.markdown).toContain("ОТК книги — 🟢 лучше");
    expect(r.html).toContain("<!DOCTYPE html>");
    expect(r.html).toContain("Паспорт качества книги");
    expect(r.slide.find((s) => s.label === "Показано главой")?.value).toBe("100 %");
  });

  it("поровну — «не хуже»; рассказы выигрывают — «хуже»", () => {
    expect(buildQualityReport([fakeBook("a", mixed), fakeBook("b", mixed)]).verdict).toBe("not_worse");
    expect(buildQualityReport([fakeBook("a", lose), fakeBook("b", lose)]).verdict).toBe("worse");
  });

  it("мало глав — «мало данных», ворота не голосуют", () => {
    const r = buildQualityReport([fakeBook("a", win.slice(0, 8))]);
    expect(r.gate.passport.preference?.n).toBe(8);
    expect(r.verdict).toBe("insufficient");
  });

  it("потерянный при сборке факт: вердикт остаётся ответом судьи, а ворота флага — не пройдены, с названием критерия", () => {
    const bad = fakeBook("a", win);
    bad.facts = { found: 8, distorted: 0, lost: 1, lostInAssembly: ["родилась в 1949 году"] };
    const r = buildQualityReport([bad, fakeBook("b", win)]);
    expect(r.verdict).toBe("better");
    expect(r.gates).toMatchObject({ ok: false, total: 6, passed: 5, failed: ["Ничего не добавлено и не потеряно"] });
    expect(r.markdown).toContain("🔴 **Ничего не добавлено и не потеряно**");
    expect(r.markdown).toContain("Ворота флага: 🔴 не пройдены (5 из 6 критериев) — не пройдено: «Ничего не добавлено и не потеряно»");
    expect(r.verdictText).toContain("ворота флага 🔴 не пройдены");
    expect(r.html).toContain("Ворота флага не пройдены");
    // всё зелёное — ворота пройдены
    const ok = buildQualityReport([fakeBook("a", win), fakeBook("b", win)]);
    expect(ok.gates).toMatchObject({ ok: true, passed: 6, failed: [], nodata: [] });
    expect(ok.markdown).toContain("Ворота флага: 🟢 пройдены (6 из 6 критериев)");
  });

  it("ворота — только набор «Полная книга»: «Трудные» и неполные книги не голосуют", () => {
    const hard = fakeBook("tsoi", lose, { sets: ["hard"], stories: 1 });
    const thin = fakeBook("kim", lose, { sets: ["full-book"], stories: 2 });
    const r = buildQualityReport([fakeBook("a", win), fakeBook("b", win), hard, thin]);
    expect(r.verdict).toBe("better");
    expect(r.gate.personas).toEqual(["a", "b"]);
    expect(r.gate.excluded[0]).toMatchObject({ persona: "kim" });
    expect(r.gate.excluded[0]!.why).toContain("неполная книга");
    expect(r.reports.find((s) => s.id === "hard")?.personas).toEqual(["tsoi"]);
  });

  it("порядок файлов не важен: отчёт одинаков; чужая версия схемы отбрасывается с причиной", () => {
    const a = fakeBook("a", win);
    const b = fakeBook("b", mixed);
    const x = buildQualityReport([a, b]);
    const y = buildQualityReport([b, a]);
    expect(y.markdown).toBe(x.markdown);
    expect(y.html).toBe(x.html);
    const z = buildQualityReport([a, { ...b, version: OTK_RESULT_VERSION + 1 }]);
    expect(z.parsed).toBe(1);
    expect(z.rejected[0]).toContain("версия результата");
  });

  it("mock помечен в комментарии и паспорте", () => {
    const r = buildQualityReport([fakeBook("a", mixed, { aiMode: "mock" }), fakeBook("b", mixed)]);
    expect(r.markdown).toContain("mock — оценка не показательна");
    expect(r.html).toContain("заглушке ИИ");
  });

  it("допуск «не хуже» — из калибровки, запасной помечен", () => {
    const books = [fakeBook("a", mixed), fakeBook("b", mixed)];
    expect(buildQualityReport(books).markdown).toContain("запасной: шум судьи ещё не откалиброван");
    const cal = { source: "measured" as const, chapters: 6, repeats: 3, sd: 0.2, flipShare: 0.33, measuredAt: "2026-12-02T00:00:00Z" };
    const r = buildQualityReport(books, { calibration: cal });
    expect(r.gate.passport.preference?.calibrated).toBe(true);
    expect(r.gate.passport.preference?.margin).toBeCloseTo((2 * 0.2) / Math.sqrt(16), 5);
    expect(r.markdown).toContain("калибровка шума судьи");
  });
});
