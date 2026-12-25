// #1925: экран ожидания, когда кончился бюджет ИИ: «чуть позже», без «1–3 минут» и без кнопки перезапуска — на всех языках.
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { BUDGET_MESSAGE, BUDGET_WAIT, CONSENT_MESSAGE, CONSENT_WAIT } from "@/lib/pipeline/wait-mark";
import { StoryWaiting } from "./StoryWaiting";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

const html = (locale: (typeof LOCALES)[number], error: string | null) =>
  renderToStaticMarkup(
    createElement(
      I18nProvider,
      { locale, enabled: true } as ComponentProps<typeof I18nProvider>,
      createElement(StoryWaiting, { storyId: "s", token: "t", initial: { status: "editing", done: false, message: "Бережно собираем главу…", error, updatedAt: "2026-12-25T00:00:00Z" } }),
    ),
  ).replaceAll("&#x27;", "'"); // апостроф английской фразы

describe("экран ожидания: бюджет ИИ (#1925)", () => {
  it("на каждом языке — спокойная фраза вместо «1–3 минут», отметка из базы не видна", () => {
    for (const locale of LOCALES) {
      const t = makeT(locale);
      const page = html(locale, BUDGET_WAIT);
      expect(page).toContain(t("ch.sw.later"));
      expect(page).not.toContain(t("ch.sw.usually"));
      expect(page).not.toContain(BUDGET_WAIT);
      expect(page).not.toContain("<button");
      if (locale !== "ru") expect(t("ch.sw.later")).not.toBe(makeT("ru")("ch.sw.later"));
    }
    expect(makeT("ru")("ch.sw.later")).toBe(BUDGET_MESSAGE);
  });

  it("#1715: ждём согласия семьи — причина и ссылка на экран согласия, на каждом языке", () => {
    for (const locale of LOCALES) {
      const page = html(locale, CONSENT_WAIT);
      expect(page).toContain(makeT(locale)("ch.sw.consent"));
      expect(page).toContain('href="/consent/t"');
      expect(page).not.toContain(makeT(locale)("ch.sw.usually"));
      expect(page).not.toContain(CONSENT_WAIT);
      expect(page).not.toContain("<button");
    }
    expect(makeT("ru")("ch.sw.consent")).toBe(CONSENT_MESSAGE);
  });

  it("обычное ожидание — экран прежний", () => {
    const page = html("ru", null);
    expect(page).toContain("Бережно собираем главу…");
    expect(page).toContain(makeT("ru")("ch.sw.usually"));
    expect(page).not.toContain(BUDGET_MESSAGE);
  });
});
