// П1 (флаг start_short, упрощение 6 осмотра): короткая форма новой книги. Проверяем разметку: что на виду, что свёрнуто, что
// обязательное (согласие, страна, предупреждение о языке) никуда не делось и что без флага порядок полей прежний.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, refresh() {} }), usePathname: () => "/start", useSearchParams: () => new URLSearchParams() }));

import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { StartFormV2, type StartV3Props } from "./StartFormV2";

const v3Start: StartV3Props = {
  defaults: { packs: [], spoken: "ru", book: "ru", suggestKz: true },
  country: "KZ",
  voice: {},
  addLangPrice: "4 900 ₸",
};
const props: Parameters<typeof StartFormV2>[0] = {
  choices: { kkOn: true, spokenKkOn: true, langChangeOn: true, initialPacks: [] },
  region: { initial: "KZ", fixed: { label: "Казахстан", changeHref: "/start" } },
  account: true,
};
const html = (p: Partial<typeof props> = {}) =>
  renderToStaticMarkup(createElement(EntryV3Provider, null, createElement(StartFormV2, { ...props, ...p })));
const short = (p: Partial<typeof props> = {}) => html({ v3Start: { ...v3Start, short: true }, ...p });

/** Содержимое свёрнутого блока и всё, что вне его. */
function split(h: string) {
  const m = /<details[^>]*data-testid="start-more"[^>]*>.*?<\/details>/s.exec(h);
  return { fold: m?.[0] ?? "", open: m ? h.replace(m[0], "") : h };
}
const order = (h: string, ...marks: string[]) => marks.map((m) => h.indexOf(m));
const FIELDS = ['name="storytellerName"', 'name="storytellerGender"', 'name="birthYear"', 'name="birthPlace"', 'name="photoFile"', 'name="spoken"', 'name="name"', 'name="giftDate"', 'name="consent"'];

describe("start_short: короткая форма", () => {
  it("на виду — имя, пол, страна, почта, название, согласие; необязательное — в закрытом блоке", () => {
    const { fold, open } = split(short());
    expect(fold).not.toMatch(/^<details[^>]* open/);
    for (const f of ["birthYear", "birthPlace", "photoFile", "giftDate"]) {
      expect(fold, f).toContain(`name="${f}"`);
      expect(open, f).not.toContain(`name="${f}"`);
    }
    for (const m of ['name="storytellerName"', 'name="storytellerGender"', 'data-testid="start-region-value"', 'data-testid="start-email"', 'name="name"', 'name="consent"']) {
      expect(open, m).toContain(m);
    }
  });

  it("языки и традиции — одной строкой; выбор уходит теми же полями, предупреждение о языке на виду", () => {
    const { open } = split(short());
    expect(open).toContain("Подобрали так — верно?");
    expect(open).toContain("Рассказ: по-русски · Книга: только русский · Традиции: без особых");
    expect(open).toContain('data-testid="start-fit-change"');
    expect(open).not.toContain('data-testid="start-card"');
    for (const [n, v] of [["packs", "general"], ["spoken", "ru"], ["book", "ru"]]) expect(open).toContain(`<input type="hidden" name="${n}" value="${v}"/>`);
    expect(open).toContain("Важно");
  });

  it("поля с древа заполнены заранее — блок раскрыт, чтобы их увидели", () => {
    expect(split(short({ prefill: { birthYear: "1948" } })).fold).toMatch(/^<details[^>]* open/);
  });

  it("книга с корейским — имя по-корейски рядом с именем, а не в свёрнутом блоке", () => {
    const { open } = split(short({ v3Start: { ...v3Start, short: true, defaults: { ...v3Start.defaults, packs: ["koryo"], book: "ru,ko" } } }));
    expect(open).toContain('name="storytellerNameKo"');
  });

  it("набор полей тот же, что у прежней формы", () => {
    const names = (h: string) => [...new Set([...h.matchAll(/ name="([^"]+)"/g)].map((m) => m[1]))].sort();
    expect(names(short())).toEqual(names(html({ v3Start })));
  });
});

describe("start_short выключен", () => {
  for (const [what, p] of [["карточка start_v3", { v3Start }], ["прежние вопросы", {}]] as const) {
    it(`${what}: порядок полей прежний, ничего не свёрнуто`, () => {
      const h = html(p);
      expect(h).not.toContain("<details");
      expect(h).not.toContain("start-fit");
      const at = order(h, ...FIELDS);
      expect(at.every((x) => x >= 0)).toBe(true);
      expect(at).toEqual([...at].sort((a, b) => a - b));
    });
  }
});

describe("#2080: почта и «Позже» до гидрации", () => {
  it("у почты есть имя, «Позже» — кнопка на отметке, которую браузер помнит без JS", () => {
    for (const h of [html(), short()]) {
      expect(h).toMatch(/<input[^>]*name="ownerEmail"/);
      const later = /<input[^>]*data-testid="start-email-later"[^>]*>/.exec(h)?.[0] ?? "";
      expect(later).toContain('type="checkbox"');
      expect(later).toContain('name="emailLater"');
      expect(later).toContain('role="button"'); // для скринридера и описи действий — кнопка, лишней галочки в форме нет
    }
  });
});
