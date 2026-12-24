// Ц3: чем закончилось действие с оформлением. Слова — cs.brand.r.<ключ>.
export const BRAND_NOTES = ["saved", "logo", "removed", "name", "text", "langs", "logo_big", "logo_type", "logo_none", "err"] as const;
export type BrandNote = (typeof BRAND_NOTES)[number];
export const isBrandNote = (v: unknown): v is BrandNote => BRAND_NOTES.some((n) => n === v);
export const isGoodBrand = (n: BrandNote): boolean => n === "saved" || n === "logo" || n === "removed";
export interface BrandState {
  note: BrandNote | null;
}
