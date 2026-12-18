"use client";
// Д3b (флаг design_v3): переключатель языка главы v3 — в верхней строке экрана, как в макете (Product, средний телефон):
// «← Оглавление» слева, таблетка «Русский | Қазақша» / «Русский | 한국어» справа. Языки — те, на которых глава есть в книге
// (данные главы, RU первым), подписи — из реестра языков (bookLangLabel). Текст главы (ChapterTextV3) ниже по странице читает
// выбранный язык из того же контекста. Все языки отрисованы на сервере — переключение мгновенное, без запросов.
// role="tab", aria-selected, lang и data-testid="chapter-langs" — как у прежнего переключателя (components/book/ChapterText.tsx).
import { createContext, useContext, useState, type ReactNode } from "react";
import { useT } from "@/lib/i18n/client";
import { BOOK_V3, bookLangLabel } from "./classes";

interface ChapterLangState {
  langs: readonly string[];
  lang: string;
  setLang: (lang: string) => void;
}

const ChapterLangContext = createContext<ChapterLangState | null>(null);

export function ChapterLangProvider({ langs, children }: { langs: readonly string[]; children: ReactNode }) {
  const [lang, setLang] = useState(langs[0] ?? "ru");
  return <ChapterLangContext.Provider value={{ langs, lang, setLang }}>{children}</ChapterLangContext.Provider>;
}

/** Выбранный язык главы; вне провайдера — null (тогда текст показывает первый язык). */
export function useChapterLang(): string | null {
  return useContext(ChapterLangContext)?.lang ?? null;
}

export function ChapterLangTabs() {
  const ctx = useContext(ChapterLangContext);
  const { t } = useT();
  if (!ctx || ctx.langs.length < 2) return null;
  return (
    <div role="tablist" aria-label={t("ch.langAria")} data-testid="chapter-langs" className={BOOK_V3.tabs}>
      {ctx.langs.map((l) => (
        <button
          key={l}
          type="button"
          role="tab"
          aria-selected={ctx.lang === l}
          onClick={() => ctx.setLang(l)}
          className={`${BOOK_V3.tab} ${ctx.lang === l ? BOOK_V3.tabOn : BOOK_V3.tabOff}`}
          lang={l}
        >
          {bookLangLabel(l)}
        </button>
      ))}
    </div>
  );
}
