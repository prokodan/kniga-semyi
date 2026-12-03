import { describe, expect, it } from "vitest";
import { passport } from "@/lib/otk/passport";
import { OTK_RESULT_VERSION, otkPersonaResult } from "@/lib/otk/result";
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

  it("#615: перевод главой — две доли: от глав, показанных главой по-русски, и от всех разделов; причины разложены", () => {
    // 8 разделов: 7 главой по-русски, 1 рассказами; перевод главой — 4
    const book = fakeBook("lyudmila", ["chapter", null, "tie", "tie", "tie", "tie", "tie", "tie"], { sets: ["full-book", "langs"], langs: ["ru", "ko"] });
    const shown = [true, false, false, true, true, true, false, true];
    book.chapters.forEach((c, i) => {
      const base = c.shown === "chapter";
      c.langs = [
        !base
          ? { lang: "ko", shown: "stories", why: "base_stories", reasons: ["раздел показан рассказами — переводить главой нечего"] }
          : shown[i]
            ? { lang: "ko", shown: "chapter", meaning: 5, major: 0, namesWrong: 0 }
            : i === 2
              ? { lang: "ko", shown: "stories", meaning: 2, major: 0, namesWrong: 0, why: "meaning", retryError: "раунд 1: ИИ недоступен для шага translate" }
              : { lang: "ko", shown: "stories", meaning: 4, major: 1, namesWrong: 0, why: "major", rounds: 1 },
      ];
    });
    const r = buildQualityReport([book]);
    const ko = passport([otkPersonaResult.parse(book)]).byLang.find((l) => l.kind === "translation" && l.lang === "ko")!;
    expect(ko).toMatchObject({ total: 8, base: 7, chapter: 5, why: { base_stories: 1, meaning: 1, major: 1 }, retry: { needed: 2, done: 1, failed: 1 } });
    expect(ko.shareOfBase).toBeCloseTo(5 / 7);
    expect(ko.share).toBeCloseTo(5 / 8);
    expect(r.markdown).toContain("71 % глав (5 из 7) · 63 % разделов (5 из 8)");
    expect(r.markdown).toContain("раздел рассказами на языке рассказа 1");
    expect(r.markdown).toContain("повтор перевода: нужен 2, состоялся 1, не состоялся 1");
    expect(r.html).toContain("5 из 7 глав");
    expect(r.slide.some((t) => t.label.startsWith("Перевод главой: ") && t.value === "71 %")).toBe(true);
  });

  it("#727: книга с флагом multi_topic — «Полная книга» по пунктам костяка (spinePerBlock), а не по числу историй", () => {
    const blocks = ["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"];
    const few = Object.fromEntries(blocks.map((b) => [b, b === "youth" ? 1 : 2]));
    const v = ["chapter", "tie", "tie", "tie", "chapter", "tie", "tie", "tie"] as const;
    // историй меньше трёх в каждом разделе, но пункты рассказаны или задеты — книга полная
    const full = { ...fakeBook("pak", v), storiesPerBlock: few, spinePerBlock: Object.fromEntries(blocks.map((b) => [b, 3])) };
    // без флага (поля нет) те же истории — неполная, как раньше
    const plain = { ...fakeBook("serik", v), storiesPerBlock: few };
    // с флагом, но в разделе пунктов не хватает — неполная, с понятной причиной
    const short = { ...fakeBook("kim", v), storiesPerBlock: few, spinePerBlock: Object.fromEntries(blocks.map((b) => [b, b === "traditions" ? 2 : 3])) };
    const r = buildQualityReport([full, plain, short]);
    expect(r.gate.personas).toEqual(["pak"]);
    const why = Object.fromEntries(r.gate.excluded.map((e) => [e.persona, e.why]));
    expect(why.serik).toContain("историй в разделе");
    expect(why.serik).toContain("«Юность» — 1");
    expect(why.kim).toContain("пунктов костяка в разделе — рассказано или задето");
    expect(why.kim).toMatch(/«Традиции» — 2$/);
  });
});
