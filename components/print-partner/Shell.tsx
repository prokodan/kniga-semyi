// П0 (docs/v3/PRINT.md §5): каркас кабинета типографии — дальше его ведёт П2. Разделы, на которые у роли нет права, в меню не показываем.
import Link from "next/link";
import type { ReactNode } from "react";
import { can } from "@/lib/authz/can";
import type { PartnerEntry } from "@/lib/authz/server";
import type { PartnerAction } from "@/lib/authz/types";
import type { Key } from "@/lib/i18n/dict/ru";
import { getT } from "@/lib/i18n/server";

export type PrintSection = "orders" | "tariff" | "money" | "people";

const SECTIONS: readonly { key: PrintSection; href: string; label: Key; need: PartnerAction }[] = [
  { key: "orders", href: "/print", label: "pp.nav.orders", need: "print_view" },
  { key: "tariff", href: "/print/tariff", label: "pp.nav.tariff", need: "print_tariff" },
  { key: "money", href: "/print/money", label: "pp.nav.money", need: "print_settle" },
  { key: "people", href: "/print/people", label: "pp.nav.people", need: "print_people" },
];

export async function PrintShell({ entry, section, children }: { entry: PartnerEntry | null; section?: PrintSection; children: ReactNode }) {
  const { t } = await getT();
  const mine = entry ? SECTIONS.filter((s) => can(entry.actor, { action: s.need, partner: entry.partner }) !== "forbidden") : [];
  const open = SECTIONS.find((s) => s.key === section);
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6" data-print-cabinet={section ?? "door"}>
      <header className="flex flex-col gap-1 border-b border-line pb-4">
        <p className="text-ink-soft">{entry ? `${t("pp.title")} · ${entry.partner.name}` : t("pp.title")}</p>
        <h1 className="font-serif text-3xl">{t(open?.label ?? "pp.title")}</h1>
      </header>
      {entry?.actor.role === "print_view" ? (
        <p role="status" className="rounded-card border border-line p-4">
          {t("pp.view")}
        </p>
      ) : null}
      {mine.length > 0 ? (
        <nav aria-label={t("pp.title")} className="flex flex-wrap gap-2">
          {mine.map((s) => (
            <Link key={s.key} href={s.href} aria-current={s.key === section ? "page" : undefined} className={`press flex min-h-12 items-center rounded-button border border-line px-5 font-semibold ${s.key === section ? "underline" : ""}`}>
              {t(s.label)}
            </Link>
          ))}
        </nav>
      ) : null}
      {children}
    </main>
  );
}

/** Заготовка раздела: П2 и П7 ставят на это место своё. */
export async function PrintEmpty() {
  const { t } = await getT();
  return <p className="rounded-card border border-line p-6 text-ink-soft">{t("pp.empty")}</p>;
}
