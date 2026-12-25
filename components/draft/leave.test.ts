// #1964: что уводит со страницы с несохранённой правкой, а что нет.
import { describe, expect, it } from "vitest";
import { leavesPage } from "./leave";

const HERE = "https://kniga.test/draft/s1?token=t";
const CLICK = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

describe("ремонт 1Б: «Уйти без сохранения?»", () => {
  it("ссылка на другую страницу или другой язык черновика — спрашиваем", () => {
    expect(leavesPage(CLICK, { href: "https://kniga.test/chapter/s1?token=t" }, HERE)).toBe(true);
    expect(leavesPage(CLICK, { href: "https://kniga.test/draft/s1?token=t&lang=kk" }, HERE)).toBe(true);
    expect(leavesPage(CLICK, { href: "https://other.test/" }, HERE)).toBe(true);
  });

  it("якорь, новая вкладка, скачивание, телефон — страница остаётся, не спрашиваем", () => {
    expect(leavesPage(CLICK, { href: `${HERE}#top` }, HERE)).toBe(false);
    expect(leavesPage(CLICK, { href: "https://kniga.test/", target: "_blank" }, HERE)).toBe(false);
    expect(leavesPage({ ...CLICK, ctrlKey: true }, { href: "https://kniga.test/" }, HERE)).toBe(false);
    expect(leavesPage({ ...CLICK, button: 1 }, { href: "https://kniga.test/" }, HERE)).toBe(false);
    expect(leavesPage(CLICK, { href: "https://kniga.test/book.pdf", download: true }, HERE)).toBe(false);
    expect(leavesPage(CLICK, { href: "tel:+70000000000" }, HERE)).toBe(false);
  });
});
