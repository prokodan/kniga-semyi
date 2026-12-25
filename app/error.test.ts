// #1929: app/error.tsx — без интернета говорит об интернете, при нашем сбое — прежние слова.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/account" }));
import ErrorPage from "./error";

const render = (message: string) => renderToStaticMarkup(createElement(ErrorPage, { error: new Error(message), reset: () => {} }));
afterEach(() => vi.unstubAllGlobals());

describe("страница ошибки", () => {
  it("сбой у нас — «это сбой на нашей стороне»", () => {
    const html = render("boom");
    expect(html).toContain("Что-то пошло не так");
    expect(html).toContain("сбой на нашей стороне");
  });
  it("нет связи — «Нет связи», проверить интернет, и ни слова о сбое у нас", () => {
    vi.stubGlobal("navigator", { onLine: false });
    for (const html of [render("boom"), (vi.unstubAllGlobals(), render("Load failed"))]) {
      expect(html).toContain("Нет связи");
      expect(html).toContain("Проверьте интернет");
      expect(html).toContain("Попробовать ещё раз");
      expect(html).not.toContain("сбой на нашей стороне");
    }
  });
});
