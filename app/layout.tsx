import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DictPreload } from "@/lib/i18n/DictPreload";
import { getT, i18nOn, langLiveOn, localeChoices } from "@/lib/i18n/server";
import { getObservability } from "@/lib/observability";
import { designMetadata } from "./_ui/design";
import { RootHtml } from "./_ui/RootHtml";
import { currentPreview, designV3 } from "@/lib/flags/preview";
import { PreviewBar } from "./_ui/PreviewBar";

// Д1a (#1196): дизайн v3 — флаг окружения (FLAGS_ON); без флага ни атрибута, ни иконок — всё как было.

// Ф1: системные страницы и заголовок по умолчанию — по-русски. I1 (флаг i18n_v1): на языке интерфейса.
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.title"), description: t("meta.description"), ...designMetadata(await designV3()) };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf7f0",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale } = await getT();
  const preview = await currentPreview();
  const v3 = await designV3();
  return (
    <RootHtml locale={locale} i18n={i18nOn()} reportErrors={getObservability().enabled} v3={v3} langLive={v3 && langLiveOn()} choices={localeChoices(v3)}>
      {/* П3 № 6: файл словаря — сразу в HTML; браузер качает только язык страницы */}
      <DictPreload locale={locale} />
      {preview ? <PreviewBar /> : null}
      {children}
    </RootHtml>
  );
}
