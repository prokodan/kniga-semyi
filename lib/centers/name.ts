// Ц1 (docs/v3/CENTERS.md §1): как центр называется на экране. Чистый модуль; кто сейчас открыл экран, решает ./title.ts.
import type { OrgRow } from "@/lib/types";
import { AKNC } from "./ids";

export interface CenterTitle {
  /** Само название: «АКНЦ», «Корейский дом» */
  name: string;
  /** Кого, чего: «архив АКНЦ», «архив центра «Корейский дом»» */
  of: string;
  /** Название на языке общины — только если центр его дал */
  native: { text: string; lang: "ko" } | null;
}

/** АКНЦ: так экраны назывались до Ц1 и называются с выключенным флагом. */
export const AKNC_TITLE: CenterTitle = { name: "АКНЦ", of: "АКНЦ", native: { text: "알마티 고려인 센터", lang: "ko" } };

/** Экран без названия (компонент вне обёртки центра) — нейтрально, а не чужим именем. */
export const NO_TITLE: CenterTitle = { name: "Центр", of: "центра", native: null };

export function titleOf(org: Pick<OrgRow, "id" | "name"> | null | undefined): CenterTitle {
  if (!org) return NO_TITLE;
  if (org.id === AKNC) return { ...AKNC_TITLE, name: org.name, of: org.name };
  return { name: org.name, of: `центра «${org.name}»`, native: null };
}
