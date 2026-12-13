import type { Metadata, Viewport } from "next";
import "./globals.css";
import { flag } from "@/lib/flags";
import { getT, i18nOn } from "@/lib/i18n/server";
import { getObservability } from "@/lib/observability";
import { designMetadata } from "./_ui/design";
import { RootHtml } from "./_ui/RootHtml";

// Д1a (#1196): дизайн v3 — флаг окружения (FLAGS_ON); без флага ни атрибута, ни иконок — всё как было.
const designV3 = (): boolean => flag("design_v3");

// Ф1: системные страницы и заголовок по умолчанию — по-русски. I1 (флаг i18n_v1): на языке интерфейса.
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.title"), description: t("meta.description"), ...designMetadata(designV3()) };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf7f0",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale } = await getT();
  return (
    <RootHtml locale={locale} i18n={i18nOn()} reportErrors={getObservability().enabled} v3={designV3()}>
      {children}
    </RootHtml>
  );
}
