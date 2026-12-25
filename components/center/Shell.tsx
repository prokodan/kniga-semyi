import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutButton } from "./LogoutButton";
import { centerHref } from "./ui";
import { CV3 } from "./v3";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls } from "@/components/ui/Button";
import { designV3 } from "@/lib/flags/preview";
import { cabinetShown } from "@/lib/centers/look";
import type { CenterSection } from "@/lib/centers/nav";
import { CabinetShell } from "./CabinetShell";
import { NO_TITLE } from "@/lib/centers/name";
import { centerTitle } from "@/lib/centers/title";
import { CenterNameLine } from "./CenterName";

/**
 * #876: на планшете (от 768 px) кнопки, вкладки и ссылки-кнопки кабинета — не ниже 64 px, как в киоске; на телефоне
 * остаются 48 px. #886: без «!» — правило `button { min-height: 48px }` в @layer base, селектор обёртки специфичнее min-h-* кнопки.
 */
export const TABLET_TAP = "md:[&_button]:min-h-16 md:[&_a[class*=rounded-button]]:min-h-16 md:[&_nav_a]:min-h-16";

type Tab = "home" | "families" | "archive" | "volunteers";
const isTab = (s: CenterSection | undefined): s is Tab => TABS.some((t) => t.tab === s);

const TABS: { tab: Tab; href: string; label: string }[] = [
  { tab: "home", href: "/center", label: "Сводка" },
  { tab: "families", href: "/center/families", label: "Семьи" },
  { tab: "archive", href: "/center/archive", label: "Архив" },
  { tab: "volunteers", href: "/center/volunteers", label: "Волонтёры" },
];

// Каркас кабинета центра: заголовок, вкладки, фильтр демо-семей (сохраняется между вкладками).
// Д4a (флаг design_v3): вид v3 — тёмная полоса с memoroots, светлая страница, заголовок Cormorant, вкладки-«таблетки».
// Ц2 (флаг centers_v1): каркас с разделами, ролью и «Центр: …» — CabinetShell; страницы зовут по-прежнему CenterShell и говорят, какой
// раздел открыт. Без флага всё ниже — как было.
// Те же вкладки, ссылки, «Выйти», фильтр демо и их порядок; флаг каркас читает сам — его ставят все страницы кабинета.
export async function CenterShell({
  title,
  tab: section,
  hideDemo = false,
  signedIn = true,
  demoToggle = true,
  children,
}: {
  title: string;
  /** Открытый раздел (lib/centers/nav.ts); без него меню не отмечает ни одного */
  tab?: CenterSection;
  hideDemo?: boolean;
  signedIn?: boolean;
  demoToggle?: boolean;
  children: ReactNode;
}) {
  if (await cabinetShown()) {
    return (
      <CabinetShell title={title} section={section} signedIn={signedIn} demo={isTab(section) && demoToggle ? hideDemo : null}>
        {children}
      </CabinetShell>
    );
  }
  const tab = isTab(section) ? section : undefined;
  const org = await centerTitle("center");
  const label = (t: (typeof TABS)[number]) => (t.tab === "archive" ? `${t.label} ${org.of}` : t.label);
  if (await designV3()) {
    return (
      <div className={CV3.page} data-center-v3>
        <div className={CV3.band}>
          <div className={CV3.bandInner}>
            <Image src="/brand/memoroots-wordmark-light.svg" alt="memoroots" width={4809} height={924} unoptimized className="h-auto w-36" />
            <span className="text-on-dark-muted">· Кабинет {org.of}</span>
          </div>
        </div>
        <main className={`${CV3.main} ${TABLET_TAP}`}>
          <header className={CV3.header}>
            <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
              <p className={CV3.eyebrow}>
                {org === NO_TITLE ? "Книга семьи" : <CenterNameLine value={org} />}
              </p>
              <h1 className={CV3.h1}>{title}</h1>
            </div>
            {signedIn ? <LogoutButton v3 /> : null}
          </header>
          {signedIn && tab ? (
            <nav className={CV3.tabs} aria-label="Разделы кабинета">
              {TABS.map((t) => (
                <Link
                  key={t.tab}
                  href={centerHref(t.href, hideDemo)}
                  aria-current={t.tab === tab ? "page" : undefined}
                  className={`${CV3.tab} ${t.tab === tab ? CV3.tabOn : CV3.tabOff}`}
                >
                  {label(t)}
                </Link>
              ))}
              {demoToggle ? (
                <Link href={centerHref(TABS.find((t) => t.tab === tab)!.href, !hideDemo)} className={`${CV3.ghost} ml-auto`}>
                  {hideDemo ? "☑ демо скрыты" : "☐ скрыть демо"}
                </Link>
              ) : null}
            </nav>
          ) : null}
          {children}
        </main>
      </div>
    );
  }
  return (
    <main className={`mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6 ${TABLET_TAP}`}>
      <AppHeader eyebrow={org === NO_TITLE ? "Книга семьи" : org.native ? `${org.name} · ${org.native.text}` : org.name} title={<h1 className="font-serif text-2xl">{title}</h1>} right={signedIn ? <LogoutButton /> : null} />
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
              {label(t)}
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
