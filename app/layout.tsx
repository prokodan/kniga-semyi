import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getObservability } from "@/lib/observability";
import { ClientErrorReporter } from "./_ui/ClientErrorReporter";

export const metadata: Metadata = {
  // Ф1: системные страницы и заголовок по умолчанию — только по-русски (конкурс окончен)
  title: "Книга семьи",
  description: "Голос старших — в книге для внуков. Интервью, главы из рассказов, книга в PDF.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf7f0",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body className="min-h-dvh">
        {children}
        {/* Т11: ловушки ошибок браузера — только если на сервере задан SENTRY_DSN; иначе компонент ничего не делает */}
        <ClientErrorReporter enabled={getObservability().enabled} />
      </body>
    </html>
  );
}
