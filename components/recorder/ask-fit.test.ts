// А3 (#1876): какая плотность экрана записи подходит, чтобы вопрос и «Прослушать вопрос» были видны целиком.
import { describe, expect, it } from "vitest";
import { chooseFit, type AskBox } from "./ask-fit";

/** Вопрос с кнопкой, сразу под ним панель: main — высота главного действия, dock — всей панели. */
const box = (top: number, question: number, main: number, dock: number): AskBox => ({
  top,
  headTop: top + 40,
  bottom: top + question,
  mainBottom: top + question + 20 + main,
  dockBottom: top + question + 20 + dock,
  dockHeight: dock,
});
const PORTRAIT = { live: false, dock: "sticky", columns: false } as const;

describe("chooseFit", () => {
  it("всё помещается — вид из макета, панель закреплена внизу", () => {
    const b = box(180, 260, 170, 300);
    expect(chooseFit([b, b, b], 844, PORTRAIT)).toEqual({ level: 0, sticky: true, scroll: 0 });
  });

  it("закреплённая панель не закрывает ни строки вопроса", () => {
    // 500 + 300 = 800 > 760 — плотнее: 470 + 270 = 740
    expect(chooseFit([box(180, 320, 170, 300), box(180, 290, 150, 270), box(180, 250, 150, 270)], 760, PORTRAIT)).toEqual({ level: 1, sticky: true, scroll: 0 });
  });

  it("низкий экран: панель идёт за вопросом, главная кнопка видна", () => {
    expect(chooseFit([box(180, 320, 170, 330), box(180, 290, 150, 320), box(180, 250, 150, 310)], 660, PORTRAIT)).toEqual({ level: 1, sticky: false, scroll: 0 });
  });

  it("идёт запись: крупный вопрос важнее недоступных «Пропустить» и «Вернуться позже»", () => {
    const boxes = [box(180, 320, 330, 460), box(180, 290, 240, 330), box(180, 230, 240, 330)] as const;
    expect(chooseFit(boxes, 740, { ...PORTRAIT, live: true }).level).toBe(1);
    expect(chooseFit(boxes, 740, PORTRAIT).level).toBe(2);
  });

  it("не хватает и этого — экран прокручен к вопросу", () => {
    const b = box(180, 260, 150, 300);
    expect(chooseFit([b, b, b], 440, PORTRAIT)).toEqual({ level: 1, sticky: false, scroll: 172 });
  });

  it("вопрос выше самого экрана: видна «Прослушать вопрос», первая строка вопроса не уходит", () => {
    const fits = box(180, 370, 150, 300); // вопрос помещается, кнопка записи — ниже
    expect(chooseFit([fits, fits, fits], 390, PORTRAIT)).toEqual({ level: 2, sticky: false, scroll: 172 });
    const huge = box(180, 900, 150, 300);
    expect(chooseFit([huge, huge, huge], 390, PORTRAIT)).toEqual({ level: 2, sticky: false, scroll: 212 });
  });

  it("две колонки: низ колонок, а не их сумма", () => {
    const b: AskBox = { top: 100, headTop: 140, bottom: 380, mainBottom: 260, dockBottom: 370, dockHeight: 270 };
    expect(chooseFit([b, b, b], 390, { live: false, dock: "sticky", columns: true })).toEqual({ level: 0, sticky: false, scroll: 0 });
  });

  it("тот же вопрос: уменьшенный кегль обратно не растёт", () => {
    const b = box(180, 260, 170, 300);
    expect(chooseFit([b, b, b], 844, { ...PORTRAIT, min: 2 }).level).toBe(2);
  });
});
