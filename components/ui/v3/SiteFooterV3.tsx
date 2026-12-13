"use client";
// Д1a (#1196, флаг design_v3): подвал сайта v3 (§4) — словесный знак memoroots на всю ширину, «Книга семьи — продукт memoroots»
// и ссылки (только существующие маршруты и документы — правило §0.3).
// Д3d (#1219): по умолчанию подвал один на весь сайт — разделы и документы; свой список передаёт только страница-образец.
import Image from "next/image";
import Link from "next/link";
import { useT } from "@/lib/i18n/client";
import type { NavItem } from "./SiteHeaderV3";
import type { Tone } from "./tone";

const SITE_FOOTER: readonly NavItem[] = [
  { href: "/pricing", label: "site.nav.pricing" },
  { href: "/centers", label: "site.nav.centers" },
  { href: "/contacts", label: "site.nav.contacts" },
  { href: "/legal/offer", label: "site.footer.offer" },
  { href: "/legal/refund", label: "site.footer.refund" },
  { href: "/legal/privacy", label: "site.footer.privacy" },
];

const BG: Readonly<Record<Tone, string>> = { light: "bg-linen text-ink-soft", dark: "bg-walnut-deep text-on-dark-muted" };
const RULE: Readonly<Record<Tone, string>> = { light: "border-line", dark: "border-line-dark" };

export function SiteFooterV3({ links = SITE_FOOTER, tone = "dark" }: { links?: readonly NavItem[]; tone?: Tone }) {
  const { t } = useT();
  const light = tone === "dark" ? "-light" : "";
  return (
    <footer data-testid="site-footer-v3" className={BG[tone]}>
      <div className="mx-auto max-w-v3 px-4 pt-16 pb-8 sm:px-8">
        <Image src={`/brand/memoroots-wordmark${light}.svg`} alt="memoroots" width={4809} height={924} unoptimized className="h-auto w-full" />
        <div className={`mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-4 text-sm ${RULE[tone]}`}>
          <p>{t("v3.footer.product")}</p>
          <nav aria-label={t("site.footer.aria")} className="flex flex-wrap gap-x-4">
            {links.map((n) => (
              <Link key={n.href} href={n.href} className="flex min-h-12 items-center underline-offset-4 hover:underline">
                {t(n.label)}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
