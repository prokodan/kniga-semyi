// Д2б (флаг design_v3): каркас страницы сайта в дизайне v3 — тёмная шапка и подвал v3. Ссылки, их подписи и адреса — те же,
// что в SiteShell (правило «ни одна ссылка не пропадает», e2e/ui-inventory). Поэтому шапка своя, а не SiteHeaderV3: там
// другие подписи («Начать»), а разделы на телефоне скрыты.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { buttonCls, SiteFooterV3 } from "@/components/ui/v3";
import { getT } from "@/lib/i18n/server";
import { FOOTER, NAV } from "./SiteShell";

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
      <header data-testid="site-header-v3" className="bg-walnut-deep text-paper">
        <div className="mx-auto flex max-w-v3 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-8">
          <Link href="/" aria-label={t("brand")} className="flex min-h-12 shrink-0 items-center gap-2">
            <Image src="/brand/kniga-semyi-emblem-light.svg" alt="" width={34} height={34} unoptimized className="size-8" />
            <Image src="/brand/kniga-semyi-wordmark-light.svg" alt="" width={5246} height={895} unoptimized className="h-auto w-28 sm:w-36" />
          </Link>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2 nav:order-3 nav:ml-0">
            <LocaleSwitcher tone="dark" />
            {showLogin && (
              <Link href="/login" className="flex min-h-12 items-center px-2 text-on-dark underline-offset-4 hover:underline">
                {t("site.login")}
              </Link>
            )}
            <Link href="/start" className={buttonCls("primary", "md", "dark")}>
              {t("site.create")}
            </Link>
          </div>
          <nav aria-label={t("site.nav.aria")} className="flex w-full flex-wrap gap-x-2 nav:order-2 nav:w-auto nav:gap-x-4">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={n.href === current ? "page" : undefined}
                className={`flex min-h-12 items-center px-2 underline-offset-8 hover:underline ${
                  n.href === current ? "text-paper underline decoration-copper-light" : "text-on-dark"
                }`}
              >
                {t(n.label)}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <SiteFooterV3 links={FOOTER} />
      <p className="bg-walnut-deep px-4 pb-8 text-center text-sm text-on-dark-muted">
        © {t("brand")}. {t("site.footer.draft")}
      </p>
    </>
  );
}
