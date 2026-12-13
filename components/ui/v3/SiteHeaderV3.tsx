"use client";
// Д1a (#1196, флаг design_v3): шапка сайта v3 (§4, docs/design/v3/source/Home.html) — эмблема + словесный знак «Книга семьи»,
// разделы, переключатель языка (LocaleSwitcher), «Войти» (если передан loginHref) и «Начать». На ≤ 820 px разделы скрыты.
// Разделы и адреса передаёт экран (только существующие маршруты — правило §0.3); шапка своих ссылок не придумывает.
// Д2d: variant="family" — облегчённая шапка экранов семьи (/start, /login, /account): эмблема + «Книга семьи» и переключатель
// языка, без разделов сайта, «Войти» и «Начать». locale={false} — без переключателя (в /account он уже есть ниже, во всю ширину).
import Image from "next/image";
import Link from "next/link";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { useT } from "@/lib/i18n/client";
import type { Key } from "@/lib/i18n/translate";
import { buttonCls } from "./Button";
import type { Tone } from "./tone";

export interface NavItem {
  href: string;
  label: Key;
}

const BG: Readonly<Record<Tone, string>> = { light: "bg-paper text-walnut", dark: "bg-walnut-deep text-paper" };
const NAV_TEXT: Readonly<Record<Tone, string>> = { light: "text-ink-soft", dark: "text-on-dark" };
const LOGIN: Readonly<Record<Tone, string>> = {
  light: "flex min-h-12 items-center px-2 text-ink-soft underline-offset-4 hover:underline",
  dark: "flex min-h-12 items-center px-2 text-on-dark underline-offset-4 hover:underline",
};

/** Разделы шапки: видны с 821 px (breakpoint nav в globals.css), на ≤ 820 px — скрыты. */
export const NAV_CLS = "hidden nav:flex";

interface Props {
  nav?: readonly NavItem[];
  /** «Начать» — путь создания книги */
  startHref?: string;
  /** «Войти» — показываем, только если экран передал адрес (флаг accounts_v1) */
  loginHref?: string | null;
  loginLabel?: Key;
  /** Д2a: подписи и data-testid ссылок шапки — экран, у которого уже были такие ссылки, передаёт свои прежние (опись
   *  e2e/ui-inventory сверяет действия по доступному имени, а при data-testid — только по нему) */
  homeLabel?: Key;
  startLabel?: Key;
  /** null — без data-testid */
  startTestId?: string | null;
  tone?: Tone;
  /** Д2d: "family" — эмблема, «Книга семьи» и язык; разделов, «Войти» и «Начать» нет */
  variant?: "site" | "family";
  /** Д2d: переключатель языка в шапке (по умолчанию есть) */
  locale?: boolean;
}

export function SiteHeaderV3({
  nav = [],
  startHref = "/start",
  loginHref = null,
  loginLabel = "site.login",
  homeLabel = "v3.home",
  startLabel = "v3.start",
  startTestId = "v3-start",
  tone = "dark",
  variant = "site",
  locale = true,
}: Props) {
  const { t } = useT();
  const light = tone === "dark" ? "-light" : "";
  const site = variant === "site";
  return (
    <header data-testid="site-header-v3" data-variant={variant} className={BG[tone]}>
      <div className="mx-auto flex max-w-v3 items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <Link href="/" aria-label={t(homeLabel)} className="flex min-h-12 shrink-0 items-center gap-2">
          <Image src={`/brand/kniga-semyi-emblem${light}.svg`} alt="" width={34} height={34} unoptimized className="size-8" />
          <Image
            src={`/brand/kniga-semyi-wordmark${light}.svg`}
            alt=""
            width={5246}
            height={895}
            unoptimized
            className="h-auto w-28 sm:w-36"
          />
        </Link>
        {site && (
          <nav aria-label={t("site.nav.aria")} className={`${NAV_CLS} items-center gap-6 text-base ${NAV_TEXT[tone]}`}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="flex min-h-12 items-center underline-offset-4 hover:underline">
                {t(n.label)}
              </Link>
            ))}
          </nav>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {locale && <LocaleSwitcher tone={tone} />}
          {site && loginHref && (
            <Link href={loginHref} className={LOGIN[tone]}>
              {t(loginLabel)}
            </Link>
          )}
          {site && (
            <Link href={startHref} data-testid={startTestId ?? undefined} className={buttonCls("primary", "md", tone)}>
              {t(startLabel)}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
