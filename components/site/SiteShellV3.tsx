// Д2б (флаг design_v3): каркас страницы сайта в дизайне v3 — шапка и подвал v3.
// Д3d (#1219): шапка и подвал — общие для всего сайта (components/ui/v3): те же, что на главной и /centers.
import type { ReactNode } from "react";
import { SiteFooterV3, SiteHeaderV3 } from "@/components/ui/v3";
import { getT } from "@/lib/i18n/server";

interface Props {
  children: ReactNode;
  /** Показывать «Войти» (флаг accounts_v1) */
  showLogin: boolean;
  /** Адрес открытой страницы — подчёркиваем её в разделах */
  current: string;
}

export async function SiteShellV3({ children, showLogin, current }: Props) {
  const { t } = await getT();
  return (
    <>
      <SiteHeaderV3 loginHref={showLogin ? "/login" : null} current={current} />
      <main>{children}</main>
      <SiteFooterV3 />
      <p className="bg-walnut-deep px-4 pb-8 text-center text-sm text-on-dark-muted">
        © {t("brand")}. {t("site.footer.draft")}
      </p>
    </>
  );
}
