// Л1d (флаг lang_live): чип «Вопросы: <язык> ▾» и лист «На каком языке спрашивать?».
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/locales";
import { spokenChoicesV3 } from "@/lib/interview/start-choices";
import { QuestionLangChip, type QuestionLangChipProps } from "./QuestionLangChip";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("./lang-actions", () => ({ setQuestionLangAction: async () => ({ ok: true }) }));

const render = (p: Partial<QuestionLangChipProps> = {}, locale: Locale = "ru") =>
  renderToStaticMarkup(
    h(I18nProvider, {
      locale,
      enabled: true,
      children: h(QuestionLangChip, { token: "t", storytellerId: "s", spoken: "ru", choices: spokenChoicesV3(true), voice: { ru: "https://v/ru.mp3" }, ...p }),
    }),
  );

describe("QuestionLangChip", () => {
  it("чип «Вопросы: русский ▾» и лист с подписью «Сменится со следующего вопроса»", () => {
    const html = render();
    expect(html).toContain("Вопросы: русский");
    expect(html).toContain('data-testid="record-lang-chip"');
    expect(html).toContain("На каком языке спрашивать?");
    expect(html).toContain("Сменится со следующего вопроса. Записанное остаётся как есть.");
  });

  it("у языка с клипом — ▶ образец; у языка без голоса — пометка «вопросы будут текстом»", () => {
    const html = render();
    expect(html).toContain('data-testid="sheet-question-lang-list-play-ru"');
    expect(html).not.toContain('data-testid="sheet-question-lang-list-play-kk"');
    expect(html).toContain('data-testid="sheet-question-lang-list-text-kk"');
    expect(html).toContain("вопросы будут текстом");
    const both = render({ voice: { ru: "https://v/ru.mp3", kk: "https://v/kk.mp3" } });
    expect(both).toContain('data-testid="sheet-question-lang-list-play-kk"');
    expect(both).not.toContain("вопросы будут текстом");
  });

  it("«По-казахски» — чип показывает казахский; варианты листа — как на /start (без spoken_kk казахского нет)", () => {
    expect(render({ spoken: "kk" })).toContain("Вопросы: казахский");
    expect(render({ choices: spokenChoicesV3(false) })).not.toContain('value="kk"');
  });

  it("английский интерфейс — подписи по-английски", () => {
    const html = render({}, "en");
    expect(html).toContain("Questions: Russian");
    expect(html).toContain("Which language should we ask in?");
    expect(html).toContain("questions will be text only");
  });
});
