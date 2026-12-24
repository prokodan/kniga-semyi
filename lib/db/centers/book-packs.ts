// А5: традиции книги центра. Анкета их не назвала (планшет, подарок без анкеты) — берём отмеченные в оформлении центра
// («cs.brand.packs»); не отмечены — общие вопросы. АКНЦ без строки оформления — корейские, как было.
import { AKNC } from "@/lib/centers/ids";
import type { NewFamily } from "../family/types";

export function withCenterPacks(orgId: string, family: NewFamily, brandPacks: readonly string[] | null | undefined): NewFamily {
  if (family.langs || family.packs) return family;
  return { ...family, packs: brandPacks ?? (orgId === AKNC ? ["koryo"] : []) };
}
