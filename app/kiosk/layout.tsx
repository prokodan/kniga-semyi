import type { Metadata, Viewport } from "next";
import { KioskGlowV3 } from "@/components/kiosk/BrandV3";
import { KioskProvider, type KioskView } from "@/components/kiosk/KioskContext";
import { KioskIdleV3 } from "@/components/kiosk/KioskIdleV3";
import { KioskPulse } from "@/components/kiosk/center/KioskPulse";
import { KV3 } from "@/components/kiosk/v3";
import { DictPreload } from "@/lib/i18n/DictPreload";
import { I18nProvider } from "@/lib/i18n/client";
import { designV3 } from "@/lib/flags/preview";
import { CenterNameProvider } from "@/components/center/CenterName";
import { kioskBrand } from "@/lib/centers/kiosk/brand";
import { kioskOrg } from "@/lib/centers/kiosk/tablet";
import { NO_TITLE } from "@/lib/centers/name";
import { centersOn } from "@/lib/centers/on";
import { orgTitle } from "@/lib/centers/title";

// Киоск центра (Z5): планшет в центре, ландшафт, крупно. Не индексируется.
export async function generateMetadata(): Promise<Metadata> {
  const { orgId, inside } = await kioskOrg();
  const robots = { index: false, follow: false };
  if (centersOn() && !orgId) return { title: "memoroots", robots }; // чужое название не показываем
  const org = orgId && inside ? await orgTitle(orgId) : NO_TITLE; // Ф0: до входа — без названия центра
  return { title: `Киоск ${org.of} · Книга семьи`, robots };
}
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false };

// I1 (#1166): киоск — только по-русски, без переключателя: общие компоненты (рекордер, «Дальше, не ждать») не берут
// язык из cookie или браузера планшета.
// Д4a (флаг design_v3): тёмный орех на весь экран, тёплое свечение сверху и заставка простоя (components/kiosk/KioskIdleV3).
// Без флага — прежняя светлая обёртка.
// Ц4 (флаг centers_v1): название, цвет, логотип и язык — того центра, за которым закреплён планшет. Язык — из разрешённых центром,
// у АКНЦ первый по-прежнему русский.
export default async function KioskLayout({ children }: { children: React.ReactNode }) {
  const on = centersOn();
  const { kind, orgId, inside } = await kioskOrg();
  const org = orgId && inside ? await orgTitle(orgId) : NO_TITLE;
  const brand = on ? await kioskBrand(orgId) : null;
  const view: KioskView | null = brand && {
    kind,
    orgId,
    name: orgId && inside ? org.name : "memoroots",
    logo: inside && brand.hasLogo,
    greeting: inside ? brand.greeting : null,
    idle: brand.idle,
    langs: kind === "tablet" ? brand.langs : brand.langs.slice(0, 1), // по общему PIN экраны записи только русские, выбирать не из чего
  };
  const locale = brand?.locale ?? "ru";
  if (await designV3()) {
    return (
      <I18nProvider locale={locale} enabled={false}>
        <DictPreload locale={locale} />
        <div className={KV3.shell} data-kiosk-v3 {...(brand ? { "data-org-color": brand.color, lang: locale } : {})}>
          <KioskGlowV3 />
          <CenterNameProvider value={org}>
            <KioskProvider value={view}>
              <KioskPulse />
              {children}
              <KioskIdleV3 />
            </KioskProvider>
          </CenterNameProvider>
        </div>
      </I18nProvider>
    );
  }
  return (
    <I18nProvider locale={locale} enabled={false}>
      <DictPreload locale={locale} />
      <div className="min-h-dvh bg-paper text-elder text-ink">
        <CenterNameProvider value={org}>
          <KioskProvider value={view}>
            <KioskPulse />
            {children}
          </KioskProvider>
        </CenterNameProvider>
      </div>
    </I18nProvider>
  );
}
