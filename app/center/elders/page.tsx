import type { Metadata } from "next";
import { SoonPage } from "@/components/center/Soon";
import { getT } from "@/lib/i18n/server";

// Ц2: заготовка раздела. Ц5 заменяет эту страницу целиком (docs/v3/CENTERS.md §14.3); меню и каркас — готовые.
export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.nav.elders") });

export default function CenterEldersPage() {
  return <SoonPage need="org_elders" section="elders" title="ce.nav.elders" />;
}
