import "server-only";
// Ц2 (docs/v3/CENTERS.md §3.7): цвет центра для data-org-color. Сами цвета — токены --org-* в app/globals.css: здесь только имя.
import { cache } from "react";
import { centerStore } from "@/lib/db/centers";
import { ORG_COLORS, type OrgColor } from "@/lib/types";

export const orgColor = cache(async (orgId: string): Promise<OrgColor> => {
  const brand = await centerStore()
    ?.brand(orgId)
    .catch(() => null);
  return ORG_COLORS.find((c) => c === brand?.color) ?? ORG_COLORS[0];
});
