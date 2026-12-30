// Д1a (#1196): оболочка корневого layout — <html> и <body>. Вынесена из app/layout.tsx, чтобы тест сравнил разметку с флагом
// design_v3 и без него (app/_ui/RootHtml.test.ts): без флага она та же, что до v3; с флагом — только data-design="v3".
import type { ReactNode } from "react";
import { I18nProvider } from "@/lib/i18n/client";
import { READY_LOCALES, type Locale } from "@/lib/i18n/locales";
import { ClientErrorReporter } from "./ClientErrorReporter";
import { designAttrs } from "./design";
import { NavBar } from "./NavBar";

interface Props {
  locale: Locale;
  /** Флаг i18n_v1 — переключатель языка */
  i18n: boolean;
  /** Т11: ловушки ошибок браузера (SENTRY_DSN на сервере) */
  reportErrors: boolean;
  /** Флаг design_v3 */
  v3: boolean;
  /** ТР1: что предлагает переключатель (языки при флагах; tr — с lang_tr); не задан — прежнее правило */
  choices?: readonly Locale[];
  /** Л1d: флаги lang_live и design_v3 — «Язык сайта» листом; не задан — выпадающий список как раньше */
  langLive?: boolean;
  children?: ReactNode;
}

export function RootHtml({ locale, i18n, reportErrors, v3, langLive = false, choices, children }: Props) {
  return (
    <html lang={locale} {...designAttrs(v3)}>
      <body className="min-h-dvh">
        {/* Д4d: при design_v3 в переключателе только готовые языки интерфейса (реестр) */}
        <I18nProvider locale={locale} enabled={i18n} choices={choices ?? (v3 ? READY_LOCALES : undefined)} live={langLive}>
          {children}
          {/* #2004: полоска перехода; пока страница не ждёт сервер, разметки не даёт */}
          <NavBar />
        </I18nProvider>
        {/* Т11: ловушки ошибок браузера — только если на сервере задан SENTRY_DSN; иначе компонент ничего не делает */}
        <ClientErrorReporter enabled={reportErrors} />
      </body>
    </html>
  );
}
