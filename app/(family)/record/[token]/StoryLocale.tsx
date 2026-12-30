"use client";
// З1 (решение Данила 20.12, флаг interview_lang_full): экраны рассказчика — на языке рассказа. Обёртка подменяет только язык
// словаря (useT) для всего, что внутри: приветствие, экран записи (счётчик, раздел, «Прослушать вопрос», «Начать запись»,
// «Готово», «Записали», подсказка про микрофон, «К книге», лист языка). Выбор языка сайта, флаг i18n и лист — как у страницы.
// Провайдер не рисует разметки: при языке интерфейса (ru-путь) HTML байт в байт тот же. Провайдер стоит всегда (и при null —
// с языком страницы): смена языка вопросов на лету (router.refresh) не меняет дерево — экран записи не пересоздаётся.
import type { ReactNode } from "react";
import { DictPreload } from "@/lib/i18n/DictPreload";
import { I18nProvider, useLocale } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/locales";

export function StoryLocale({ locale, children }: { locale: Locale | null; children: ReactNode }) {
  const page = useLocale();
  return (
    <I18nProvider locale={locale ?? page.locale} enabled={page.enabled} choices={page.choices} live={page.live}>
      {/* П3 № 6: язык рассказа — не язык страницы: ссылка на его словарь — тоже сразу в HTML */}
      {locale && locale !== page.locale ? <DictPreload locale={locale} /> : null}
      {children}
    </I18nProvider>
  );
}
