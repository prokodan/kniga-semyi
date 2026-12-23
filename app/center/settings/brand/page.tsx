import type { Metadata } from "next";
import { SoonPage } from "@/components/center/Soon";
import { getT } from "@/lib/i18n/server";

// Ц2: заготовка раздела. Ц3 заменяет эту страницу целиком (docs/v3/CENTERS.md §14.3); меню и каркас — готовые.
export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.set.brand") });

export default function CenterSettingsBrandPage() {
  return <SoonPage need="org_brand" section="settings" title="ce.set.brand" />;
}
