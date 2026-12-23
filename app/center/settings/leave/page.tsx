import type { Metadata } from "next";
import { SoonPage } from "@/components/center/Soon";
import { getT } from "@/lib/i18n/server";

// Ц2: заготовка раздела. Ц6 заменяет эту страницу целиком (docs/v3/CENTERS.md §14.3); меню и каркас — готовые.
export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.set.leave") });

export default function CenterSettingsLeavePage() {
  return <SoonPage need="org_leave" section="settings" title="ce.set.leave" />;
}
