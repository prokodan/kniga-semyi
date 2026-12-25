"use client";
// Д1a (#1196, флаг design_v3): шапка сайта v3 (§4, docs/design/v3/source/Home.html) — эмблема + словесный знак «Книга семьи»,
// разделы, переключатель языка (LocaleSwitcher), «Войти» (если передан loginHref) и «Начать».
// Д3d (#1219, #1215): одна шапка на весь сайт — главная, /pricing, /centers. Разделы у всех одинаковые и живут здесь
// (только существующие маршруты и якоря главной — правило §0.3). На ≤ 820 px — одна строка: эмблема + знак, «Начать» и
// кнопка меню; язык, «Войти», разделы и «Создать книгу» — в меню. Д4d (#1228): кнопка шапки — «Начать» на всех ширинах. Меню — <details>: открывается без JS, и опись
// e2e/ui-inventory видит его ссылки. На 821–1279 px разделы встают второй строкой, с 1280 px — всё в одну.
// Д2d: variant="family" — облегчённая шапка экранов семьи (/start, /login, /account): эмблема + «Книга семьи» и переключатель
// языка, без разделов сайта, «Войти» и «Начать». locale={false} — без переключателя (в /account он уже есть ниже, во всю ширину).
// А-шапка (#1663, флаг account_nav): aside — правый край облегчённой шапки (кружок аккаунта с меню или «Сохранить книгу»);
// его собирает сервер (components/account-nav/AccountNav.tsx), шапка только ставит на место. Нет aside — шапка как раньше.
import Image from "next/image";
import Link from "next/link";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { useT } from "@/lib/i18n/client";
import type { Key } from "@/lib/i18n/translate";
import { buttonCls } from "./Button";
import type { Tone } from "./tone";

export interface NavItem {
  href: string;
  label: Key;
}

/** Разделы шапки — одни на весь сайт. */
const SITE_NAV: readonly NavItem[] = [
  { href: "/#how", label: "v3home.nav.how" },
  { href: "/#langs", label: "v3home.nav.languages" },
  { href: "/centers", label: "v3.nav.centers" },
  { href: "/pricing", label: "site.nav.pricing" },
];

const BG: Readonly<Record<Tone, string>> = { light: "bg-paper text-walnut", dark: "bg-walnut-deep text-paper" };
const NAV_TEXT: Readonly<Record<Tone, string>> = { light: "text-ink-soft", dark: "text-on-dark" };
const CURRENT: Readonly<Record<Tone, string>> = {
  light: "text-walnut underline decoration-copper",
  dark: "text-paper underline decoration-copper-light",
};
const RULE: Readonly<Record<Tone, string>> = { light: "border-line", dark: "border-line-dark" };
const TEXT_LINK = "flex min-h-12 items-center underline-offset-4 hover:underline";

/** Разделы шапки в строке: видны с 821 px (breakpoint nav в globals.css), на ≤ 820 px — в меню. */
export const NAV_CLS = "hidden nav:flex";

interface Props {
  /** «Войти» — показываем, только если экран передал адрес (флаг accounts_v1) */
  loginHref?: string | null;
  /** Адрес открытой страницы — подчёркиваем её в разделах */
  current?: string;
  /** Своя ссылка экрана рядом с кнопкой («Обсудить» на /centers) */
  extra?: NavItem | null;
  /** data-testid кнопки «начать» — только странице-образцу: у экранов сайта опись сверяет ссылку по подписи */
  startTestId?: string;
  tone?: Tone;
  /** Д2d: "family" — эмблема, «Книга семьи» и язык; разделов, «Войти» и «Начать» нет */
  variant?: "site" | "family";
  /** Д2d: переключатель языка в шапке (по умолчанию есть) */
  locale?: boolean;
  /** А-шапка (флаг account_nav): правый край шапки семьи — меню аккаунта или «Сохранить книгу» */
  aside?: ReactNode;
}

/** Нажали ссылку в меню — закрываем: переход по якорю той же страницы шапку не перерисовывает. */
function closeOnNavigate(e: MouseEvent<HTMLDivElement>) {
  if ((e.target as Element).closest("a")) e.currentTarget.closest("details")?.removeAttribute("open");
}

function closeOnEscape(e: KeyboardEvent<HTMLDetailsElement>) {
  if (e.key !== "Escape" || !e.currentTarget.open) return;
  e.currentTarget.open = false;
  e.currentTarget.querySelector("summary")?.focus();
}

export function SiteHeaderV3({
  loginHref = null,
  current,
  extra = null,
  startTestId,
  tone = "dark",
  variant = "site",
  locale = true,
  aside = null,
}: Props) {
  const { t, locale: lang } = useT();
  const light = tone === "dark" ? "-light" : "";
  const site = variant === "site";
  const navLink = (n: NavItem) => (
    <Link key={n.href} href={n.href} aria-current={n.href === current ? "page" : undefined} className={`${TEXT_LINK} underline-offset-8 ${n.href === current ? CURRENT[tone] : ""}`}>
      {t(n.label)}
    </Link>
  );
  const login = loginHref && (
    <Link href={loginHref} className={`${TEXT_LINK} px-2 ${NAV_TEXT[tone]}`}>
      {t("site.login")}
    </Link>
  );
  return (
    <header data-testid="site-header-v3" data-variant={variant} className={`relative ${BG[tone]}`}>
      <div className={`mx-auto flex max-w-v3 items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-8 ${site ? "nav:flex-wrap" : aside && locale ? "group/hdr justify-between max-sm:has-data-save:flex-wrap" : "justify-between"}`}>
        <Link href="/" aria-label={t(site ? "brand" : "v3.home")} className="mr-auto flex min-h-12 min-w-0 items-center gap-2">
          <Image src={`/brand/kniga-semyi-emblem${light}.svg`} alt="" width={34} height={34} unoptimized className="size-8 shrink-0" />
          {/* #1275 (Л2f): словесный знак — картинка с русскими буквами, поэтому на других языках подпись берём из словаря (brand) */}
          {lang === "ru" ? (
            <Image
              src={`/brand/kniga-semyi-wordmark${light}.svg`}
              alt=""
              width={5246}
              height={895}
              unoptimized
              className="h-auto w-28 min-w-0 sm:w-36"
            />
          ) : (
            <span data-testid="brand-text" className="min-w-0 truncate font-serif text-lg font-bold leading-tight sm:text-xl">
              {t("brand")}
            </span>
          )}
        </Link>

        {/* #1903: на телефоне язык рядом с «Сохранить книгу» (data-save) сжимал название до чёрточки — там он своей строкой ниже; с кружком аккаунта — одна строка, как была */}
        {!site && locale && (aside ? <div className="flex justify-end max-sm:group-has-data-save/hdr:order-last max-sm:group-has-data-save/hdr:w-full"><LocaleSwitcher tone={tone} /></div> : <LocaleSwitcher tone={tone} />)}
        {!site && aside}

        {site && (
          <>
            <nav
              aria-label={t("site.nav.aria")}
              className={`${NAV_CLS} order-last w-full flex-wrap items-center gap-x-5 text-base xl:order-none xl:mx-auto xl:w-auto ${NAV_TEXT[tone]}`}
            >
              {SITE_NAV.map(navLink)}
            </nav>

            {/* ≥ 821 px: всё в строке */}
            <div className="hidden items-center gap-2 nav:flex">
              {locale && <LocaleSwitcher tone={tone} />}
              {login}
              {extra && (
                <Link href={extra.href} className={buttonCls("secondary", "md", tone)}>
                  {t(extra.label)}
                </Link>
              )}
              <Link href="/start" data-testid={startTestId} className={buttonCls("primary", "md", tone)}>
                {t("v3.start")}
              </Link>
            </div>

            {/* ≤ 820 px: «Начать» и меню */}
            <div className="flex shrink-0 items-center gap-2 nav:hidden">
              <Link href="/start" data-testid={startTestId} className={buttonCls("primary", "md", tone)}>
                {t("v3.start")}
              </Link>
              <details data-testid="site-menu" onKeyDown={closeOnEscape}>
                <summary
                  data-testid="site-menu-button"
                  className={`flex size-12 cursor-pointer list-none items-center justify-center rounded-button border ${RULE[tone]} [&::-webkit-details-marker]:hidden`}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-6">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                  <span className="sr-only">{t("v3.menu")}</span>
                </summary>
                <div
                  onClick={closeOnNavigate}
                  className={`absolute inset-x-0 top-full z-20 flex flex-col border-t px-4 pt-2 pb-4 text-body-v3 shadow-card sm:px-8 ${RULE[tone]} ${BG[tone]}`}
                >
                  <nav aria-label={t("site.nav.aria")} className="flex flex-col">
                    {SITE_NAV.map(navLink)}
                  </nav>
                  <div className={`flex flex-col items-start gap-1 border-t pt-2 ${RULE[tone]}`}>
                    {extra && (
                      <Link href={extra.href} className={TEXT_LINK}>
                        {t(extra.label)}
                      </Link>
                    )}
                    <Link href="/start" className={TEXT_LINK}>
                      {t("site.create")}
                    </Link>
                    {loginHref && (
                      <Link href={loginHref} className={TEXT_LINK}>
                        {t("site.login")}
                      </Link>
                    )}
                    {locale && <LocaleSwitcher tone={tone} />}
                  </div>
                </div>
              </details>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
