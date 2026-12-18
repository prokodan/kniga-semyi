// #824: своя 404 вместо чёрной английской «This page could not be found.» — по-русски, в «Переплёте».
import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { LostPage } from "./_ui/LostPage";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("acc.notFound.meta"), robots: { index: false, follow: false } };
}

export default async function NotFound() {
  const { t } = await getT();
  return (
    <LostPage title={t("acc.notFound.title")}>
      <p>{t("acc.notFound.p1")}</p>
      <p>{t("acc.notFound.p2")}</p>
    </LostPage>
  );
}
