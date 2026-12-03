// Пункт 2: голос главы — несколько записей подряд; перемотка по всей главе попадает в нужную запись.
import { describe, expect, it } from "vitest";
import { locate, recordingOf } from "./VoicePlayer";

describe("плеер главы: части", () => {
  const d = [22.6, 40.3, 27.9, 30.9]; // «первый велосипед»: основной ответ + 3 уточнения
  it("позиция внутри первой записи", () => expect(locate(d, 10)).toEqual({ index: 0, offset: 10 }));
  it("23-я секунда — уже вторая запись, а не конец главы", () => {
    const r = locate(d, 23);
    expect(r.index).toBe(1);
    expect(r.offset).toBeCloseTo(0.4);
  });
  it("в самом конце — последняя запись", () => expect(locate(d, 121.7).index).toBe(3));
  it("одна запись", () => expect(locate([30], 12)).toEqual({ index: 0, offset: 12 }));
});

// #516: страница голосов главы — рассказы по записям, «Назад / Дальше», полоса главы.
import { prevStory, secondsIntoStory, storyOfPart, storyShares, storySpans } from "./voice-chain";

describe("голоса главы: рассказы в цепочке записей (#516)", () => {
  const spans = storySpans([1, 3, 0, 2]); // третий рассказ без записи — в цепочку не попадает
  it("рассказы и их записи", () => expect(spans).toEqual([{ from: 0, count: 1 }, { from: 1, count: 3 }, { from: 4, count: 2 }]));
  it("какой рассказ звучит по номеру записи", () => {
    expect([0, 1, 2, 3, 4, 5].map((p) => storyOfPart(spans, p))).toEqual([0, 1, 1, 1, 2, 2]);
  });
  it("секунды от начала рассказа — через его уточнения", () => {
    const d = [10, 20, 5, 7, 30, 4];
    expect(secondsIntoStory(spans, d, 3, 2)).toBe(20 + 5 + 2);
    expect(secondsIntoStory(spans, d, 0, 4)).toBe(4);
  });
  it("«Назад»: дальше 3 с — в начало рассказа, иначе — предыдущий; первый — всегда в начало", () => {
    expect(prevStory(2, 12)).toBe(2);
    expect(prevStory(2, 1)).toBe(1);
    expect(prevStory(0, 1)).toBe(0);
  });
  it("полоса главы: доли по длительности; неизвестна — поровну", () => {
    expect(storyShares(spans, [10, 20, 5, 5, 6, 4]).map((x) => Math.round(x * 100))).toEqual([20, 60, 20]);
    expect(storyShares(spans, [10, 0, 0, 0, 6, 4])).toEqual([1 / 3, 1 / 3, 1 / 3]);
  });
});

// #691 (флаг long_record): запись длиннее 5:00 — несколько файлов одной записи.
describe("плеер главы: запись частями (#691)", () => {
  const p = (rec?: number) => ({ src: "x", durationSec: 10, ...(rec != null ? { rec } : {}) });
  it("без частей — «Запись N из M» по файлам, как всегда", () => {
    expect(recordingOf([p(), p(), p()], 1)).toEqual({ n: 2, of: 3 });
    expect(recordingOf([p()], 0)).toEqual({ n: 1, of: 1 });
  });
  it("рассказ тремя файлами и одно уточнение — две записи; файлы рассказа — «Запись 1 из 2»", () => {
    const parts = [p(0), p(0), p(0), p(1)];
    expect([0, 1, 2, 3].map((i) => recordingOf(parts, i))).toEqual([{ n: 1, of: 2 }, { n: 1, of: 2 }, { n: 1, of: 2 }, { n: 2, of: 2 }]);
  });
  it("одна длинная запись без уточнений — одна запись (подписи нет)", () => expect(recordingOf([p(0), p(0)], 1).of).toBe(1));
  it("перемотка по всей записи попадает в нужный файл", () => expect(locate([300, 300, 84], 610)).toEqual({ index: 2, offset: 10 }));
});
