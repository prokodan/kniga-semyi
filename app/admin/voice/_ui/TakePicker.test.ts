// #1728: разметка с сервера не несёт плееров — у готовой библиотеки их почти 4000, и браузер строил каждый прямо при разборе страницы.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TakePicker, type TakeView } from "./TakePicker";

const ready = (n: number): TakeView => ({ status: "ready", url: `https://files.test/${n}.mp3`, via: "Vertex", viaKey: "vertex" });

describe("TakePicker: плеер появляется, когда карточка у экрана (#1728)", () => {
  it("с сервера — место под плеер у каждого готового дубля и ни одного <audio>", () => {
    const html = renderToStaticMarkup(
      createElement(TakePicker, { textKey: "k", chosen: 0, best: 0, takes: [ready(1), ready(2), { ...ready(3), status: "failed", url: null }] }),
    );
    expect(html).not.toContain("<audio");
    expect(html.match(/data-audio-later/g)).toHaveLength(2);
    expect(html).toContain("не вышло");
  });

  it("[А4] дубль не выбран — отмечен и назван лучший, а не первый", () => {
    const html = renderToStaticMarkup(createElement(TakePicker, { textKey: "k", chosen: null, best: 1, takes: [ready(1), ready(2), ready(3)] }));
    expect(html).toContain("Вариант не выбран — играет лучший: вариант 2.");
    expect([...html.matchAll(/<input[^>]*type="radio"[^>]*>/g)].map((m) => m[0].includes("checked"))).toEqual([false, true, false]);
  });
});
