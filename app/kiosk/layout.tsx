import type { Metadata, Viewport } from "next";
import { KioskGlowV3 } from "@/components/kiosk/BrandV3";
import { KioskIdleV3 } from "@/components/kiosk/KioskIdleV3";
import { KV3 } from "@/components/kiosk/v3";
import { I18nProvider } from "@/lib/i18n/client";
import { designV3 } from "@/lib/flags/preview";

// Киоск АКНЦ (Z5): планшет в центре, ландшафт, крупно. Не индексируется.
export const metadata: Metadata = { title: "Киоск АКНЦ · Книга семьи", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false };

// I1 (#1166): киоск — только по-русски, без переключателя: общие компоненты (рекордер, «Дальше, не ждать») не берут
// язык из cookie или браузера планшета.
// Д4a (флаг design_v3): тёмный орех на весь экран, тёплое свечение сверху и заставка простоя (components/kiosk/KioskIdleV3).
// Без флага — прежняя светлая обёртка.
export default async function KioskLayout({ children }: { children: React.ReactNode }) {
  if (await designV3()) {
    return (
      <I18nProvider locale="ru" enabled={false}>
        <div className={KV3.shell} data-kiosk-v3>
          <KioskGlowV3 />
          {children}
          <KioskIdleV3 />
        </div>
      </I18nProvider>
    );
  }
  return (
    <I18nProvider locale="ru" enabled={false}>
      <div className="min-h-dvh bg-paper text-elder text-ink">{children}</div>
    </I18nProvider>
  );
}
