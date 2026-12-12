import type { Metadata, Viewport } from "next";
import { I18nProvider } from "@/lib/i18n/client";

// Киоск АКНЦ (Z5): планшет в центре, ландшафт, крупно. Не индексируется.
export const metadata: Metadata = { title: "Киоск АКНЦ · Книга семьи", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false };

// I1 (#1166): киоск — только по-русски, без переключателя: общие компоненты (рекордер, «Дальше, не ждать») не берут
// язык из cookie или браузера планшета.
export default function KioskLayout({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider locale="ru" enabled={false}>
      <div className="min-h-dvh bg-paper text-elder text-ink">{children}</div>
    </I18nProvider>
  );
}
