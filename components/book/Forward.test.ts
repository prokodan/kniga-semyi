import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RU_T } from "@/lib/i18n/ru-t";
import { Forward } from "./Forward";

const html = (p: Partial<Parameters<typeof Forward>[0]>) => renderToStaticMarkup(createElement(Forward, { v3: true, t: RU_T, ...p }));

describe("кнопки «вперёд» (steps_forward)", () => {
  it("адресов нет — ничего", () => expect(html({})).toBe(""));
  it("следующий рассказ и «Выбрать книгу»; после последнего — «Следующая глава»", () => {
    expect(html({ next: { kind: "story", href: "/chapter/2" }, choose: "/checkout/T/plan" })).toMatch(/href="\/chapter\/2".*Следующий рассказ →.*href="\/checkout\/T\/plan".*Выбрать книгу/);
    expect(html({ next: { kind: "section", href: "/f/T/chapter/love" } })).toContain("Следующая глава →");
  });
});
