// Л4d (#1315): выгрузка «Нас понимают?» → eval/asr-cases/<язык>.jsonl — только с согласием, только ошибки распознавания,
// без токенов и инициалов; повторная выгрузка не дублирует и не затирает правки руками.
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { casesOf, mergeCases, renderJsonl, writeCases, type ExportBundle } from "./asr-cases-export";

const ans = (heard: string, said: string, consent = true) => ({ n2: { kind: "asr", heard, said, consent } });
const bundle = (id: string, kind: string, pair: string, rows: [string, unknown][]): ExportBundle => ({
  link: { id, pair, kind, created_at: "2026-12-17T08:00:00.000Z" },
  items: rows.map(([q], position) => ({ id: `${id}-i${position}`, position, model_text: q })),
  feedback: rows.map(([, terms], position) => ({ item_id: `${id}-i${position}`, paragraph: -1, terms })),
});

describe("asr-cases-export", () => {
  it("только согласие + ошибка; только задания asr; id без токена", () => {
    const b = bundle("aaaaaaaa-1111-4111-8111-111111111111", "asr", "ru-ko", [
      ["몇 년도였어요?", ans("천구백 사십", "1941년이에요")],
      ["어디였어요?", ans("우슈토베", "우슈토베")],
      ["누구였어요?", ans("박금 순", "박금순", false)],
    ]);
    const other = bundle("bbbbbbbb-1111-4111-8111-111111111111", "dialog", "ru-ko", [["x", ans("a", "b")]]);
    const cases = casesOf([b, other]);
    expect(cases).toEqual([{ id: "aaaaaaaa-0", lang: "ko", question: "몇 년도였어요?", heard: "천구백 사십", said: "1941년이에요" }]);
    expect(renderJsonl(cases)).not.toMatch(/token|reviewer/);
  });

  it("слияние по id: новые добавляются, старые (и правки руками) не переписываются", () => {
    const old = { id: "a-0", lang: "en" as const, question: "q", heard: "h", said: "исправлено руками" };
    const m = mergeCases([old], [{ ...old, said: "из базы" }, { id: "b-1", lang: "en", question: "q2", heard: "x", said: "y" }]);
    expect(m.added).toBe(1);
    expect(m.all.map((c) => c.said)).toEqual(["исправлено руками", "y"]);
  });

  it("файлы по языкам; повторная выгрузка ничего не добавляет", () => {
    const root = mkdtempSync(path.join(tmpdir(), "asr-"));
    mkdirSync(path.join(root, "eval", "asr-cases"), { recursive: true });
    writeFileSync(path.join(root, "eval", "asr-cases", "uk.jsonl"), '{"id":"z-0","lang":"uk","question":"q","heard":"h","said":"s"}\nмусор\n');
    const cases = [
      { id: "a-0", lang: "uk" as const, question: "Котрого року?", heard: "в сорок", said: "У сорок першому" },
      { id: "b-0", lang: "en" as const, question: "Which year?", heard: "nineteen forty", said: "1941" },
    ];
    expect([...writeCases(cases, root)]).toEqual([
      ["uk", 1],
      ["en", 1],
    ]);
    const uk = readFileSync(path.join(root, "eval", "asr-cases", "uk.jsonl"), "utf8").trim().split("\n");
    expect(uk.map((l) => JSON.parse(l).id)).toEqual(["a-0", "z-0"]);
    expect(writeCases(cases, root).size).toBe(0);
  });
});
