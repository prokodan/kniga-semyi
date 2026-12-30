// П2 (docs/v3/PRINT.md §5): каркас кабинета типографии: чья типография, разделы по праву, состояние партнёра, «Выйти». Разделы, на которые у роли
// нет права, в меню не показываем.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutButton } from "@/app/account/_ui/LogoutButton";
import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { can } from "@/lib/authz/can";
import { myPartners } from "@/lib/authz/print-actor";
import type { PartnerEntry } from "@/lib/authz/server";
import type { PartnerAction, PartnerActorRole } from "@/lib/authz/types";
import type { Key } from "@/lib/i18n/dict/ru";
import { getT } from "@/lib/i18n/server";
import type { PartnerStatus } from "@/lib/print/types";
import { leaveViewAction, switchPartnerAction } from "./actions";

export type PrintSection = "orders" | "tariff" | "money" | "people";

const SECTIONS: readonly { key: PrintSection; href: string; label: Key; need: PartnerAction }[] = [
  { key: "orders", href: "/print", label: "pp.nav.orders", need: "print_view" },
  { key: "tariff", href: "/print/tariff", label: "pp.nav.tariff", need: "print_tariff" },
  { key: "money", href: "/print/money", label: "pp.nav.money", need: "print_settle" },
  { key: "people", href: "/print/people", label: "pp.nav.people", need: "print_people" },
];
const ROLE: Record<PartnerActorRole, Key> = { print_manager: "ce.role.manager", print_staff: "ce.role.staff", print_view: "ce.role.support" };
const STATE: Partial<Record<PartnerStatus, Key>> = { draft: "pp.draft", paused: "pp.paused", closed: "pp.closed" };

interface Props {
  entry: PartnerEntry | null;
  section?: PrintSection;
  /** Заголовок экрана, если он не название раздела (карточка заказа) */
  title?: string;
  children: ReactNode;
}

export async function PrintShell({ entry, section, title, children }: Props) {
  const { t } = await getT();
  const mine = entry ? SECTIONS.filter((s) => can(entry.actor, { action: s.need, partner: entry.partner }) !== "forbidden") : [];
  const open = SECTIONS.find((s) => s.key === section);
  const viewing = entry?.actor.role === "print_view";
  const others = entry && !viewing ? (await myPartners()).seats.filter((s) => s.partner.id !== entry.partner.id) : [];
  const state = entry ? STATE[entry.partner.status] : undefined;
  return (
    <div className={CV3.page} data-design="v3">
      {viewing ? (
        <div role="status" className="border-b-2 border-copper bg-linen" data-testid="print-view-band">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
            <p className="min-w-0 flex-1 basis-64 text-body-v3 text-walnut">{t("pp.view")}</p>
            <ActionForm action={leaveViewAction}>
              <SubmitButton busy="wait" className={CV3.ghost}>
                {t("pp.view.exit")}
              </SubmitButton>
            </ActionForm>
          </div>
        </div>
      ) : null}
      <div className={CV3.band}>
        <div className={CV3.bandInner}>
          <Image src="/brand/memoroots-wordmark-light.svg" alt="memoroots" width={4809} height={924} unoptimized className="h-auto w-32" />
          <p className="min-w-0 text-body-v3 text-on-dark" data-testid="print-where">
            <span className="font-semibold break-words">{entry ? t("pp.where", { name: entry.partner.name }) : t("pp.title")}</span>
            {entry ? <span className="text-on-dark-muted">{` · ${t(ROLE[entry.actor.role])}`}</span> : null}
          </p>
        </div>
      </div>
      <main className={CV3.main} data-print-cabinet={section ?? "door"}>
        <header className={CV3.header}>
          <h1 className={`${CV3.h1} min-w-0 flex-1 basis-48 break-words`}>{title ?? t(open?.label ?? "pp.title")}</h1>
        </header>
        {mine.length > 1 ? (
          <nav aria-label={t("pp.title")} className={CV3.tabs}>
            {mine.map((s) => (
              <Link key={s.key} href={s.href} aria-current={s.key === section ? "page" : undefined} className={`${CV3.tab} ${s.key === section ? CV3.tabOn : CV3.tabOff}`}>
                {t(s.label)}
              </Link>
            ))}
          </nav>
        ) : null}
        {state ? (
          <p role="status" className="rounded-card-v3 border border-gold bg-linen px-4 py-3 text-walnut" data-testid="print-state" data-state={entry!.partner.status}>
            {t(state)}
            {entry!.partner.status === "paused" && entry!.partner.pauseReason ? <span className="block text-ink-soft">{entry!.partner.pauseReason}</span> : null}
          </p>
        ) : null}
        {children}
        {viewing ? null : (
          <footer className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3 border-t border-line pt-5">
            {others.length ? (
              <ActionForm action={switchPartnerAction} className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-end" data-testid="print-switch">
                <label className="flex min-w-0 flex-col gap-1 text-walnut">
                  {t("pp.switch")}
                  <select name="partner" className={CV3.input}>
                    {others.map((s) => (
                      <option key={s.partner.id} value={s.partner.id}>
                        {s.partner.name}
                      </option>
                    ))}
                  </select>
                </label>
                <SubmitButton busy="open" className={`${CV3.ghost} self-start`}>
                  {t("pp.open")}
                </SubmitButton>
              </ActionForm>
            ) : null}
            <LocaleSwitcher />
            {entry ? (
              <div className="w-full sm:ml-auto sm:w-48">
                <EntryV3Provider>
                  <LogoutButton />
                </EntryV3Provider>
              </div>
            ) : null}
          </footer>
        )}
      </main>
    </div>
  );
}

/** Пустой раздел: чего здесь нет и когда появится. */
export async function PrintEmpty({ text }: { text?: string }) {
  const { t } = await getT();
  return (
    <p className={CV3.empty} data-testid="print-empty">
      {text ?? t("pp.empty")}
    </p>
  );
}
