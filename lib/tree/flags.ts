import "server-only";
// Р1в, Р1г: флаги древа семьи — одно место для loadTree (./index.ts) и чтения базы (lib/db/tree).
import type { FamilySource } from "@/lib/source-rules";
import { flagFor } from "@/lib/source-flag";

/** kin_phrases (#1688) — составное родство; tree_order (#1689) — постоянный порядок в ряду. */
export function treeFlags(familyId: string, family: { labs: string[] | null; source: FamilySource } | null | undefined): { kin: boolean; ordered: boolean } {
  if (!family) return { kin: false, ordered: false };
  const ctx = { familyId, ...family };
  return { kin: flagFor("kin_phrases", ctx), ordered: flagFor("tree_order", ctx) };
}
