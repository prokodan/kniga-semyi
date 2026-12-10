import type { MetadataRoute } from "next";
import { siteOn } from "@/components/site/gate";
import { absoluteUrl, SITEMAP_PATHS } from "@/components/site/seo";

// S2е: sitemap.xml — главная, цены, центры, контакты. Адреса — от Hosting (siteUrl): домена пока нет.
// /legal/offer и /legal/refund — черновики и закрыты от индексации: в карту попадут после вычитки юристом (S0-5).
// Без флага landing_v3 карта пуста.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteOn()) return [];
  return SITEMAP_PATHS.map((p) => ({ url: absoluteUrl(p), changeFrequency: p === "/" ? "weekly" : "monthly", priority: p === "/" ? 1 : 0.6 }));
}
