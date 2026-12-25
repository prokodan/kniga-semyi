// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §6, §12.2): каркас кабинета. Всегда видно, где человек («Центр: …»), кто он там и в каком
// состоянии центр; разделы — из lib/centers/nav.ts по его роли. Страницы сюда напрямую не ходят — только через CenterShell.
//   до 5 разделов (общий PIN АКНЦ) — ряд «таблеток», как раньше; больше — слева списком, на телефоне — «Разделы».
// Цвет центра — data-org-color и токены --org-* (app/globals.css). Админский режим — полоса на каждом экране и «Выйти».
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { leaveSupportAction } from "@/app/center/actions";
import { cabinetMenu } from "@/components/account-nav/centers";
import { AccountMenu } from "@/components/account-nav/AccountMenu";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { AKNC } from "@/lib/centers/ids";
import { orgColor } from "@/lib/centers/color";
import { cabinetEntry } from "@/lib/centers/gate";
import { centerNav, type CenterSection, type NavItem } from "@/lib/centers/nav";
import { STATUS } from "@/lib/centers/status";
import { orgTitle } from "@/lib/centers/title";
import { buttonCls } from "@/components/ui/v3/Button";
import type { Key } from "@/lib/i18n/dict/ru";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import type { OrgRole } from "@/lib/authz/types";
import { LogoutButton } from "./LogoutButton";
import { TABLET_TAP } from "./Shell";
import { StatusChip } from "./StatusChip";
import { centerHref } from "./ui";
import { CV3 } from "./v3";

const ROLE: Partial<Record<OrgRole, Key>> = { org_manager: "ce.role.manager", org_staff: "ce.role.staff", org_support: "ce.role.support", org_admin: "ce.role.pin" };

const ITEM = "flex min-h-12 items-center rounded-2xl px-4 text-body-v3";
const ON = "bg-org-soft font-semibold text-org-text";
const OFF = "text-walnut hover:bg-linen";

interface Props {
  title: string;
  section?: CenterSection;
  signedIn: boolean;
  /** Фильтр демо-семей: спрятаны ли; null — на экране его нет */
  demo: boolean | null;
  children: ReactNode;
}

export async function CabinetShell({ title, section, signedIn, demo, children }: Props) {
  const { t } = await getT();
  const entry = signedIn ? await cabinetEntry() : null;
  const { actor = null, org = null } = entry ?? {};
  const name = org ? (await orgTitle(org.id)).name : null;
  const items = actor && org ? centerNav(actor, org) : [];
  // раздела «Книги» у роли нет — его место занимает прежний список семей, и наоборот
  const has = (s: CenterSection) => items.some((i) => i.section === s);
  const here = section === "families" && !has("families") ? "books" : section === "books" && !has("books") ? "families" : section;
  const pills = items.length > 0 && items.length <= 5;
  const role = actor ? ROLE[actor.role] : undefined;
  const menu = actor?.via === "account" || !actor ? await cabinetMenu() : null;
  const hide = demo === true;
  return (
    <div className={CV3.page} data-center-v3 data-design="v3" data-org-color={org ? await orgColor(org.id) : undefined}>
      {actor?.role === "org_support" && (
        <div role="status" className="border-b-2 border-copper bg-linen" data-testid="center-support-band">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
            <p className="min-w-0 flex-1 basis-64 text-body-v3 text-walnut">{t("ce.support.band", { name: name ?? "" })}</p>
            <ActionForm action={leaveSupportAction}>
              <SubmitButton busy="wait" className={CV3.ghost} data-testid="center-support-exit">
                {t("ce.support.exit")}
              </SubmitButton>
            </ActionForm>
          </div>
        </div>
      )}
      <div className={CV3.band}>
        <div className="mx-auto flex max-w-6xl items-center gap-x-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
            <Image src="/brand/memoroots-wordmark-light.svg" alt="memoroots" width={4809} height={924} unoptimized className="h-auto w-32" />
            {name && (
              <p className="min-w-0 text-body-v3 text-on-dark" data-testid="center-where">
                <span className="font-semibold break-words">{t("ce.where", { name })}</span>
                {role && <span className="text-on-dark-muted" data-testid="center-role">{` · ${t(role)}`}</span>}
              </p>
            )}
          </div>
          {menu && <AccountMenu initial={menu.initial} centers={menu.centers} current={org?.id ?? null} />}
        </div>
      </div>
      <div className={`mx-auto max-w-6xl px-4 py-6 sm:px-6 ${pills || !items.length ? "" : "lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10"}`}>
        {!pills && items.length > 0 && <SideNav items={items} here={here} t={t} />}
        <main className={`flex min-w-0 flex-col gap-5 ${TABLET_TAP}`}>
          <header className={CV3.header}>
            <h1 className={`${CV3.h1} min-w-0 flex-1 basis-48 break-words`}>{title}</h1>
            {org && org.status !== "active" && <StatusChip status={STATUS.org[org.status]} t={t} />}
            {signedIn && actor?.via === "pin" ? <LogoutButton v3 back="/center/aknc" /> : null}
          </header>
          {pills && (
            <nav className={CV3.tabs} aria-label={t("ce.nav.aria")}>
              {items.map((i) => (
                <Link key={i.section} href={centerHref(i.href, hide)} aria-current={i.section === here ? "page" : undefined} className={`${CV3.tab} ${i.section === here ? CV3.tabOn : CV3.tabOff}`}>
                  {i.section === "archive" && org ? `${t(i.label)} ${(name ?? "").trim()}` : t(i.label)}
                </Link>
              ))}
            </nav>
          )}
          {demo !== null && section && org?.id === AKNC && (
            <Link href={centerHref(section === "families" ? "/center/families" : (items.find((i) => i.section === here)?.href ?? "/center"), !hide)} className={`${CV3.ghost} self-start`}>
              {hide ? "☑ демо скрыты" : "☐ скрыть демо" /* i18n-ok: прежний фильтр АКНЦ, уйдёт вместе со списком семей (Ц5) */}
            </Link>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}

function SideNav({ items, here, t }: { items: NavItem[]; here?: CenterSection; t: T }) {
  const list = (
    <ul className="flex flex-col gap-1">
      {items.map((i) => (
        <li key={i.section}>
          {i.access === "open" ? (
            <Link href={i.href} aria-current={i.section === here ? "page" : undefined} className={`${ITEM} ${i.section === here ? ON : OFF}`}>
              {t(i.label)}
            </Link>
          ) : (
            <span className={`${ITEM} flex-col !items-start justify-center py-1 text-ink-soft`} data-locked={i.access}>
              <span>{t(i.label)}</span>
              <span className="text-sm text-muted">{t(i.access === "shut" ? "ce.nav.shut" : "ce.nav.locked")}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
  const now = items.find((i) => i.section === here);
  return (
    <>
      <nav aria-label={t("ce.nav.aria")} className="hidden lg:block" data-testid="center-nav">
        {list}
      </nav>
      <details className="mb-5 rounded-card-v3 border border-line bg-paper lg:hidden" data-testid="center-nav-phone">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 text-body-v3 font-semibold text-walnut [&::-webkit-details-marker]:hidden">
          <span>{now ? `${t("ce.nav.toggle")}: ${t(now.label)}` : t("ce.nav.toggle")}</span>
          <span aria-hidden>▾</span>
        </summary>
        <nav aria-label={t("ce.nav.aria")} className="border-t border-line p-2">
          {list}
        </nav>
      </details>
    </>
  );
}
