import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutButton } from "./LogoutButton";
import { centerHref } from "./ui";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls } from "@/components/ui/Button";

/**
 * #876: на планшете (от 768 px) кнопки, вкладки и ссылки-кнопки кабинета — не ниже 64 px, как в киоске; на телефоне
 * остаются 48 px. #886: без «!» — правило `button { min-height: 48px }` в @layer base, селектор обёртки специфичнее min-h-* кнопки.
 */
const TABLET_TAP = "md:[&_button]:min-h-16 md:[&_a[class*=rounded-button]]:min-h-16 md:[&_nav_a]:min-h-16";

type Tab = "home" | "families" | "archive" | "volunteers";

const TABS: { tab: Tab; href: string; label: string }[] = [
  { tab: "home", href: "/center", label: "Сводка" },
  { tab: "families", href: "/center/families", label: "Семьи" },
  { tab: "archive", href: "/center/archive", label: "Архив АКНЦ" },
  { tab: "volunteers", href: "/center/volunteers", label: "Волонтёры" },
];

// Каркас кабинета АКНЦ: заголовок, вкладки, фильтр демо-семей (сохраняется между вкладками).
export function CenterShell({
  title,
  tab,
  hideDemo = false,
  signedIn = true,
  demoToggle = true,
  children,
}: {
  title: string;
  tab?: Tab;
  hideDemo?: boolean;
  signedIn?: boolean;
  demoToggle?: boolean;
  children: ReactNode;
}) {
  return (
    <main className={`mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6 ${TABLET_TAP}`}>
      <AppHeader eyebrow="АКНЦ · 알마티 고려인 센터" title={<h1 className="font-serif text-2xl">{title}</h1>} right={signedIn ? <LogoutButton /> : null} />
      {signedIn && tab ? (
        <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="Разделы кабинета">
          {TABS.map((t) => (
            <Link
              key={t.tab}
              href={centerHref(t.href, hideDemo)}
              aria-current={t.tab === tab ? "page" : undefined}
              className={`press flex min-h-12 items-center rounded-button border px-4 ${
                t.tab === tab ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"
              }`}
            >
              {t.label}
            </Link>
          ))}
          {demoToggle ? (
            <Link
              href={centerHref(TABS.find((t) => t.tab === tab)!.href, !hideDemo)}
              className={buttonCls("secondary", "md", "ml-auto text-ink-soft")}
            >
              {hideDemo ? "☑ демо скрыты" : "☐ скрыть демо"}
            </Link>
          ) : null}
        </nav>
      ) : null}
      {children}
    </main>
  );
}
