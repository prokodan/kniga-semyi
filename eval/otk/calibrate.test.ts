// ОТК #610: шум оценщика книги «читается как книга» — замер мимо кэша, σ и подсказка для ворот.
import { describe, expect, it } from "vitest";
import type { BookChapterText } from "@/lib/otk/book";
import { bookGateFloor, measureBookCalibration, renderBookCalibration } from "./calibrate";

const chapters = (n: number): BookChapterText[] => Array.from({ length: n }, (_, i) => ({ block: i === 0 ? "roots" : "childhood", title: `Глава ${i + 1}`, link: "", text: "Мы жили в Уштобе.", assembled: true }) as BookChapterText);

/** Судья-заглушка: оценки книги по очереди из списка (одна ось = вся оценка). */
function judge(scores: number[]) {
  const seen: (boolean | undefined)[] = [];
  let i = 0;
  return {
    seen,
    ai: {
      run: async (_step: string, _input: unknown, opts?: { noCache?: boolean }) => {
        seen.push(opts?.noCache);
        const v = scores[i++ % scores.length]!;
        if (Number.isNaN(v)) throw new Error("сеть");
        return { chapters: [], book: { thread: v, transitions: v, repeats: v, voice: v, comment: "" } };
      },
    } as never,
  };
}

describe("ОТК #610: калибровка оценщика книги", () => {
  it("каждая книга — несколько раз мимо кэша; σ — объединённая по книгам; сбой — «без ответа», а не падение", async () => {
    // книга 1: 4, 4, 3 → гуляет; книга 2: 4, 4, сбой → стабильна на двух оценках
    const j = judge([4, 4, 3, 4, 4, Number.NaN]);
    const { book, rows } = await measureBookCalibration(j.ai, [{ persona: "saule", chapters: chapters(3) }, { persona: "lyudmila", chapters: chapters(3) }], { repeats: 3 });
    expect(j.seen.every((x) => x === true)).toBe(true);
    expect(rows.map((r) => r.avgs)).toEqual([[4, 4, 3], [4, 4]]);
    expect(rows[1]!.errors).toHaveLength(1);
    expect(book).toMatchObject({ books: 2, repeats: 3 });
    // сумма квадратов отклонений: книга 1 — 2/3, книга 2 — 0; степеней свободы 2 + 1
    expect(book!.sd).toBeCloseTo(Math.sqrt(2 / 3 / 3));
    expect(book!.meanRange).toBeCloseTo(0.5);
    expect(book!.mean).toBeCloseTo(19 / 5);
  });

  it("одна глава — не книга: оценок нет, шум «не измерен»", async () => {
    const { book, rows } = await measureBookCalibration(judge([4]).ai, [{ persona: "tsoi", chapters: chapters(1) }], { repeats: 2 });
    expect(book).toBeNull();
    expect(renderBookCalibration(book, rows).join("\n")).toContain("Шум не измерен");
  });

  it("подсказка для ворот: порог минус 2σ; в ворота — только при σ ≤ 0,25 и четырёх книгах", () => {
    expect(bookGateFloor({ sd: 0.2 }, 3)).toBe(2.6);
    const rows = [{ persona: "saule", avgs: [3.75, 3.75, 3.5], errors: [] }];
    const quiet = renderBookCalibration({ sd: 0.1, meanRange: 0.25, mean: 3.7, books: 4, repeats: 3 }, rows).join("\n");
    expect(quiet).toContain("условие выполнено — решение за Данилом");
    expect(quiet).toContain("выше порога на 0,70");
    expect(renderBookCalibration({ sd: 0.14, meanRange: 0.25, mean: 2.96, books: 4, repeats: 3 }, rows).join("\n")).toContain("ниже порога на 0,04");
    const noisy = renderBookCalibration({ sd: 0.4, meanRange: 0.8, mean: 3.7, books: 4, repeats: 3 }, rows).join("\n");
    expect(noisy).toContain("условие не выполнено — остаётся отчётом");
    const few = renderBookCalibration({ sd: 0.1, meanRange: 0.25, mean: 3.7, books: 2, repeats: 3 }, rows).join("\n");
    expect(few).toContain("условие не выполнено");
  });
});
