// S2е (флаг landing_v3): метаданные страниц сайта. Адрес сайта — только из порта Hosting (siteUrl, решение А2а):
// домена пока нет, поэтому canonical и OG-адреса строятся от адреса выкладки (превью, прод или APP_ORIGIN контейнера).
import type { Metadata } from "next";
import { siteUrl } from "@/lib/hosting";

export const SITE_NAME = "Книга семьи";
const FALLBACK_ORIGIN = "http://localhost:3000";
/** Open Graph картинка 1200×630 — статический файл public/og-kniga-semyi.png (адрес не меняется, соцсети его кэшируют). */
const OG_URL = "/og-kniga-semyi.png";

/** Адрес этого сайта без завершающего «/». */
export function siteOrigin(): string {
  return (siteUrl() ?? FALLBACK_ORIGIN).replace(/\/+$/, "");
}

/** Абсолютный адрес пути сайта (для sitemap и JSON-LD). */
export function absoluteUrl(path: string): string {
  return `${siteOrigin()}${path === "/" ? "" : path}`;
}

interface PageMetaInput {
  /** Заголовок страницы без названия сайта */
  title: string;
  description: string;
  /** Путь страницы: "/pricing" */
  path: string;
  /** Черновик — не индексировать (юридические заглушки до вычитки юристом) */
  noindex?: boolean;
  /** I1 (флаг i18n_v1): название сайта на языке интерфейса и локаль Open Graph («en_US»); по умолчанию — по-русски */
  brand?: string;
  ogLocale?: string;
}

/** Метаданные страницы: title, description, canonical и Open Graph (картинка — og-kniga-semyi.png). */
export function pageMeta({ title, description, path, noindex, brand = SITE_NAME, ogLocale = "ru_RU" }: PageMetaInput): Metadata {
  const full = path === "/" ? `${brand}: ${title}` : `${title} · ${brand}`;
  return {
    metadataBase: new URL(siteOrigin()),
    title: full,
    description,
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      siteName: brand,
      locale: ogLocale,
      title: full,
      description,
      url: path,
      images: [{ url: OG_URL, width: 1200, height: 630, alt: "Книга семьи — голос близких в книге для внуков" }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [OG_URL] },
  };
}

/** Страницы, которые идут в sitemap. Юридические черновики не индексируем — их в списке нет (см. app/sitemap.ts). */
export const SITEMAP_PATHS = ["/", "/pricing", "/centers", "/contacts"] as const;
