// #2004: на медленном ответе нажатие видно сразу. Сам показ проверяет e2e (saas.journey, centers-tablet); здесь — что считаем переходом.
import { afterEach, describe, expect, it, vi } from "vitest";
import { leavesPage, NAV_DELAY_MS, NAV_EVENT } from "./nav-bar";

const press = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
const a = (href: string, more = {}) => ({ href, target: "", download: false, ...more });
const here = "https://site.test/kiosk?lang=ru";
const leaves = (href: string, link = {}, e = {}) => leavesPage({ ...press, ...e }, a(href, link), here);

afterEach(() => vi.unstubAllGlobals());

describe("обычная ссылка: сменится ли страница", () => {
  it("да — своя страница, та же с другими параметрами, другой сайт", () => {
    for (const href of ["/kiosk/show", "https://site.test/kiosk?lang=ko", "https://site.test/kiosk", "https://other.test/x"]) expect(leaves(href)).toBe(true);
  });

  it("нет — файл, новое окно, якорь, почта, телефон", () => {
    expect(leaves("/api/families/x/audiobook/1/zip")).toBe(false);
    expect(leaves("/book.pdf", { download: true })).toBe(false);
    expect(leaves("/kiosk/show", { target: "_blank" })).toBe(false);
    expect(leaves("https://site.test/kiosk?lang=ru#top")).toBe(false);
    for (const href of ["mailto:a@site.test", "tel:+70000000000", "blob:https://site.test/1", "http://["]) expect(leaves(href)).toBe(false);
    expect(leavesPage(press, null, here)).toBe(false);
  });

  it("нет — ссылку уже взял на себя Next, или открывают в новой вкладке", () => {
    for (const e of [{ defaultPrevented: true }, { metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }])
      expect(leaves("/kiosk/show", {}, e)).toBe(false);
  });
});

it("Next сообщил о переходе — страница узнаёт в ту же секунду, без таймера", async () => {
  const win = new EventTarget();
  vi.stubGlobal("window", win);
  const heard = vi.fn();
  win.addEventListener(NAV_EVENT, heard);
  const { onRouterTransitionStart } = await import("@/instrumentation-client");
  onRouterTransitionStart();
  expect(heard).toHaveBeenCalledTimes(1);
});

it("полоска появляется через 150–200 мс (vid.md, правило 5)", () => {
  expect(NAV_DELAY_MS).toBeGreaterThanOrEqual(150);
  expect(NAV_DELAY_MS).toBeLessThanOrEqual(200);
});
