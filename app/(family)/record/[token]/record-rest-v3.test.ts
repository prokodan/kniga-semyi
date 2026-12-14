// #1222 (чат Д4c, флаг design_v3): приветствие, выбор главы и (через страницу) читатель в виде v3. Без браузера проверяем:
//  • без флага экран прежний (нет шапки и классов v3);
//  • с флагом — те же тексты, те же кнопки и ссылки в том же порядке, с теми же адресами и data-testid (правило §0.2);
//  • тёмный экран: нет мелкого текста и светлых цветов прежнего вида, кнопки — классы v3 (≥ 56 px).
// Вид (390 / 768, WebKit) проверяет e2e/record-rest-v3.family.spec.ts.
import { createElement as h, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {} }), usePathname: () => "/", redirect: () => {} }));
vi.mock("@/lib/i18n/server", async () => {
  const { makeT } = await import("@/lib/i18n/translate");
  return { getT: async () => ({ locale: "ru", t: makeT("ru") }) };
});

import { RecordChooser } from "./RecordChooser";
import { Welcome } from "./Welcome";
import type { RecordLoopView } from "@/lib/book/view/types";

/** Содержимое <main> — шапка v3 (логотип) стоит вне него: новые действия там допустимы, сравниваем сам экран. */
const main = (html: string) => /<main\b[\s\S]*<\/main>/.exec(html)![0];

/** Действия по порядку: тег, data-testid, адрес, тип, состояние и видимый текст. */
function actions(html: string): string[] {
  return [...main(html).matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, attrs, inner]) => {
    const kept = [...attrs!.matchAll(/\s(data-testid|href|type|disabled|aria-pressed|aria-label)="([^"]*)"/g)].map(([, k, v]) => `${k}=${v}`).sort();
    return [tag, ...kept, inner!.replace(/<[^>]+>/g, "").trim()].join(" | ");
  });
}
const text = (html: string) => main(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function sameScreen(legacy: string, v3: string) {
  expect(legacy).not.toContain("record-screen-v3");
  expect(legacy).not.toMatch(/bg-walnut|font-display/);
  expect(v3).toContain("record-screen-v3");
  expect(actions(v3)).toEqual(actions(legacy));
  expect(text(v3)).toBe(text(legacy));
  expect(main(v3)).not.toMatch(/\btext-(xs|sm|base|ink|ink-soft)\b|\bbg-seal\b|\bbg-paper-deep\b/);
}

const loop = (patch: Partial<RecordLoopView>): RecordLoopView =>
  ({
    complete: false,
    leftText: "осталось 2 темы",
    skippedBlocks: ["roots"],
    skippedQuestions: [
      { id: "roots-01", block: "roots", ru: "Где вы родились?" },
      { id: "roots-02", block: "roots", ru: "Кто ваши родители?" },
    ],
    ...patch,
  }) as unknown as RecordLoopView;

describe("приветствие рассказчика", () => {
  const render = (v3: boolean) => renderToStaticMarkup(h(Welcome, { token: "tok", title: "Здравствуйте!", paragraphs: ["Первый.", "Второй."], autoplay: false, v3 }));

  it("с флагом — тот же экран, те же кнопки", () => {
    sameScreen(render(false), render(true));
    expect(render(true)).toContain('data-welcome="wait"');
    expect(actions(render(true)).map((a) => a.split(" | ")[1])).toEqual([expect.stringContaining("href="), "data-testid=welcome-listen", "data-testid=welcome-go"]);
  });
});

describe("выбор главы и пропущенного", () => {
  const render = async (v3: boolean, l: RecordLoopView) => renderToStaticMarkup((await RecordChooser({ token: "tok", name: "Бабушка", loop: l, v3 })) as ReactElement);

  it.each([
    ["есть пропущенное, книга не записана", loop({})],
    ["книга записана — дополнить любую главу", loop({ complete: true, leftText: "" })],
    ["книга записана, пропущенного нет", loop({ complete: true, leftText: "", skippedBlocks: [], skippedQuestions: [] })],
  ])("%s", async (_name, l) => {
    const [legacy, v3] = [await render(false, l), await render(true, l)];
    sameScreen(legacy, v3);
    expect(v3).toContain('data-testid="record-chooser"');
  });
});
