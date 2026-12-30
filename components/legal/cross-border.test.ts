// #1715: экран второго согласия. Галочки пустые, кнопка закрыта и говорит почему; слова вокруг — на языке экрана, текст — как у юриста.
import { readFileSync } from "node:fs";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ConsentAgree, CrossBorderGiven } from "@/app/(family)/consent/[token]/ConsentAgree";
import { CROSS_BORDER_TEXT } from "@/lib/consent/cross-border-text";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => undefined, refresh: () => undefined }) }));

const text = { ...CROSS_BORDER_TEXT, isDraft: true };
const page = (locale: Locale, el: ReturnType<typeof createElement>) =>
  renderToStaticMarkup(createElement(I18nProvider, { locale, enabled: true } as ComponentProps<typeof I18nProvider>, el)).replaceAll("&#x27;", "'");
const agree = (locale: Locale, p: Partial<ComponentProps<typeof ConsentAgree>>) => page(locale, createElement(ConsentAgree, { token: "t", storytellerId: "s", next: "family", ...p }));
const boxes = (html: string) => html.match(/<input type="checkbox"[^>]*>/g) ?? [];

describe("второе согласие", () => {
  it.each(LOCALES)("%s: обе галочки пустые, кнопка закрыта с подсказкой про обе, слова переведены", (locale) => {
    const t = makeT(locale);
    const html = agree(locale, { abroad: { need: "must", text } });
    expect(boxes(html)).toHaveLength(2);
    expect(boxes(html).join()).not.toContain("checked");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-describedby="consent-hint"/);
    for (const k of ["consent.abroad.title", "consent.abroad.must", "consent.abroad.both"] as const) {
      expect(html).toContain(t(k));
      if (locale !== "ru") expect(t(k)).not.toBe(makeT("ru")(k));
    }
    expect(html).toContain(CROSS_BORDER_TEXT.draft);
    // юридический текст пока только русский: помечен языком, чтобы его верно читал вслух телефон на другом языке
    for (const x of [CROSS_BORDER_TEXT.draft, CROSS_BORDER_TEXT.check]) expect(html.slice(0, html.indexOf(x)).split("<").pop()).toContain('lang="ru"');
  });

  it("просьба: вторая по желанию, подсказка — про первую; осталась одна вторая — первой на экране нет", () => {
    const t = makeT("ru");
    const ask = agree("ru", { abroad: { need: "ask", text } });
    expect(ask).toContain(t("consent.abroad.ask"));
    expect(ask).toContain(t("consent.screenHint"));
    const second = agree("ru", { recording: false, abroad: { need: "ask", text: { ...text, isDraft: false } } });
    expect(boxes(second)).toHaveLength(1);
    expect(second).toContain(t("consent.abroad.agree"));
    expect(second).not.toContain(CROSS_BORDER_TEXT.draft);
  });

  it("без вопроса о загранице экран прежний", () => {
    const html = agree("ru", {});
    expect(boxes(html)).toHaveLength(1);
    expect(html).not.toContain("cross-border");
  });

  it("согласие есть — видно, что его можно отозвать; отзыв с первого нажатия не уходит", () => {
    const html = page("ru", createElement(CrossBorderGiven, { token: "t", need: "must" }));
    expect(html).toContain(makeT("ru")("consent.abroad.off"));
    expect(html).not.toContain(makeT("ru")("consent.abroad.offYes"));
  });

  it("текст совпадает с черновиком для юриста (docs/legal/consent-v3-draft.md §4)", () => {
    const flat = (s: string) => s.replace(/\*\*|\[юрист:[^\]]*\]/g, "").replace(/\s+/g, " ").toLowerCase();
    const draft = flat(readFileSync("docs/legal/consent-v3-draft.md", "utf8"));
    for (const [k, v] of CROSS_BORDER_TEXT.rows) expect(draft).toContain(flat(`${k}: ${v}`));
    expect(draft).toContain(flat(CROSS_BORDER_TEXT.check));
  });
});
