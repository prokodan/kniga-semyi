import type { Metadata, Viewport } from "next";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n/client";
import { getT, i18nOn } from "@/lib/i18n/server";
import { getObservability } from "@/lib/observability";
import { ClientErrorReporter } from "./_ui/ClientErrorReporter";

// Ф1: системные страницы и заголовок по умолчанию — по-русски. I1 (флаг i18n_v1): на языке интерфейса.
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.title"), description: t("meta.description") };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf7f0",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale } = await getT();
  return (
    <html lang={locale}>
      <body className="min-h-dvh">
        <I18nProvider locale={locale} enabled={i18nOn()}>
          {children}
        </I18nProvider>
        {/* Т11: ловушки ошибок браузера — только если на сервере задан SENTRY_DSN; иначе компонент ничего не делает */}
        <ClientErrorReporter enabled={getObservability().enabled} />
      </body>
    </html>
  );
}
