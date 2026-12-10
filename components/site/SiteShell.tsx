// S2е (флаг landing_v3): каркас страниц сайта — шапка, содержимое, подвал. Серверный компонент, без клиентского JS.
// Анимации — только CSS: плавное появление блоков при прокрутке (animation-timeline: view(), где браузер умеет;
// иначе блоки просто видны) и только при prefers-reduced-motion: no-preference. Цвета и размеры — токены globals.css.
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonCls } from "@/components/ui";
import { SITE_NAME } from "./seo";

const NAV = [
  { href: "/pricing", label: "Цены" },
  { href: "/centers", label: "Центрам" },
  { href: "/contacts", label: "Контакты" },
] as const;

const FOOTER = [
  { href: "/legal/offer", label: "Оферта" },
  { href: "/legal/refund", label: "Возврат" },
  { href: "/legal/privacy", label: "Политика конфиденциальности" },
] as const;

const CSS = `
@keyframes site-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .site-rise { animation: site-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 35%; }
  }
}
`;

interface Props {
  children: ReactNode;
  /** Показывать «Войти» (флаг accounts_v1) */
  showLogin: boolean;
}

export function SiteShell({ children, showLogin }: Props) {
  return (
    <>
      <style>{CSS}</style>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2">
          <Link href="/" className="flex min-h-12 items-center font-serif text-xl text-ink">
            {SITE_NAME}
          </Link>
          <div className="flex items-center gap-2">
            {showLogin && (
              <Link href="/login" className={buttonCls("quiet", "md")}>
                Войти
              </Link>
            )}
            <Link href="/start" className={buttonCls("primary", "md")}>
              Создать книгу
            </Link>
          </div>
          <nav aria-label="Разделы сайта" className="flex w-full flex-wrap gap-x-2 sm:w-auto sm:order-none">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="flex min-h-12 items-center px-2 text-ink-soft underline-offset-4 hover:underline">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-12 px-5 py-10">{children}</main>
      <footer className="border-t border-line bg-paper-deep">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-5 py-8 text-sm text-ink-soft">
          <nav aria-label="Документы" className="flex flex-wrap gap-x-2">
            {FOOTER.map((n) => (
              <Link key={n.href} href={n.href} className="flex min-h-12 items-center px-2 underline underline-offset-4">
                {n.label}
              </Link>
            ))}
          </nav>
          <p className="text-muted">© {SITE_NAME}. Документы пока в черновиках — ждут юриста.</p>
        </div>
      </footer>
    </>
  );
}
