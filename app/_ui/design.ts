// Д1a (#1196, флаг design_v3): что дизайн v3 добавляет корневому layout — атрибут <html data-design="v3"> (включает токены и
// шрифты v3 в app/globals.css), favicon, apple-touch-icon и manifest из public/brand. Флаг выключен — ничего: ни атрибута,
// ни ссылок в <head> (разметка как до v3). Чистые функции без server-only — проверяются тестами.
import type { Metadata } from "next";

export const DESIGN_V3 = "v3";

export function designAttrs(v3: boolean): { "data-design"?: typeof DESIGN_V3 } {
  return v3 ? { "data-design": DESIGN_V3 } : {};
}

/** Иконки бренда memoroots (∞) и manifest — только при флаге. Мельче 48 px — только ∞ (favicon-16…48 — он и есть). */
export function designMetadata(v3: boolean): Metadata {
  if (!v3) return {};
  return {
    icons: {
      icon: [
        { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/brand/favicon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/brand/favicon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [{ url: "/brand/favicon-180.png", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/brand/site.webmanifest",
  };
}
