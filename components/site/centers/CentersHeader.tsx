// Д2c (флаг design_v3): шапка /centers. Не SiteHeaderV3: тут по правилу §0.2 остаются все действия прежней шапки с прежними
// именами (логотип «Книга семьи», «Цены», «Центрам», «Контакты», «Войти», «Создать книгу») и на телефоне тоже; SiteHeaderV3
// прячет разделы до 821 px и называет «Создать книгу» «Начать». Новое — «Обсудить» (к призыву внизу страницы).
import Image from "next/image";
import Link from "next/link";
import { buttonCls } from "@/components/ui/v3";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { getT } from "@/lib/i18n/server";
import type { Key } from "@/lib/i18n/translate";

const NAV: readonly { href: string; label: Key }[] = [
  { href: "/pricing", label: "site.nav.pricing" },
  { href: "/centers", label: "site.nav.centers" },
  { href: "/contacts", label: "site.nav.contacts" },
];

const LINK = "flex min-h-12 items-center px-2 underline-offset-4 hover:underline";

export async function CentersHeader({ showLogin }: { showLogin: boolean }) {
  const { t } = await getT();
  return (
    <header data-testid="site-header-v3" className="bg-walnut-deep text-paper">
      <div className="mx-auto flex max-w-v3 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-8">
        <Link href="/" aria-label={t("brand")} className="order-1 flex min-h-12 shrink-0 items-center gap-2">
          <Image src="/brand/kniga-semyi-emblem-light.svg" alt="" width={34} height={34} unoptimized className="size-8" />
          <Image src="/brand/kniga-semyi-wordmark-light.svg" alt="" width={5246} height={895} unoptimized className="h-auto w-28 sm:w-36" />
        </Link>
        {/* до lg — вторая строка под логотипом; с lg разделы встают в середину шапки, «Войти» и «Создать книгу» — справа */}
        <div className="order-3 flex w-full flex-wrap items-center justify-between gap-x-2 text-on-dark lg:contents">
          <nav aria-label={t("site.nav.aria")} className="flex flex-wrap lg:order-2 lg:mx-auto lg:gap-2">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={n.href === "/centers" ? "page" : undefined}
                className={`${LINK} aria-[current=page]:text-paper aria-[current=page]:underline aria-[current=page]:decoration-copper-light`}
              >
                {t(n.label)}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center lg:order-3">
            {showLogin && (
              <Link href="/login" className={LINK}>
                {t("site.login")}
              </Link>
            )}
            <Link href="/start" className={LINK}>
              {t("site.create")}
            </Link>
            {/* на телефоне переключатель языка — здесь: рядом с логотипом и «Обсудить» на 390 он не помещается */}
            <LocaleSwitcher tone="dark" className="pl-2" />
          </div>
        </div>
        <a href="#contact" className={buttonCls("primary", "md", "dark", "order-2 ml-auto lg:order-4 lg:ml-0")}>
          Обсудить
        </a>
      </div>
    </header>
  );
}
