// Ц2: каркас админки центров — заголовок, разделы, сообщение из адреса. Разделы: один список на меню и заготовки.
import Link from "next/link";
import type { ReactNode } from "react";
import { SuperShell } from "../../_ui/SuperShell";

export const CENTER_ADMIN = [
  { key: "list", href: "/admin/centers", label: "Центры" },
  { key: "requests", href: "/admin/centers/requests", label: "Заявки" },
  { key: "invoices", href: "/admin/centers/invoices", label: "Счета" },
  { key: "print", href: "/admin/centers/print", label: "Печать" },
  { key: "help", href: "/admin/centers/help", label: "Обращения" },
] as const;
export type CenterAdminTab = (typeof CENTER_ADMIN)[number]["key"];

export function CentersShell({ title, tab, ok, err, children }: { title: string; tab: CenterAdminTab; ok?: string; err?: string; children: ReactNode }) {
  return (
    <SuperShell title={title} ok={ok} err={err}>
      <nav aria-label="Центры" className="flex flex-wrap gap-2" data-testid="admin-centers-nav">
        {CENTER_ADMIN.map((i) => (
          <Link
            key={i.key}
            href={i.href}
            aria-current={i.key === tab ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-button border px-4 ${i.key === tab ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`}
          >
            {i.label}
          </Link>
        ))}
      </nav>
      {children}
    </SuperShell>
  );
}

/** Заготовка раздела: что здесь будет. Страницу целиком перепишет чат, который ведёт раздел (docs/v3/CENTERS.md §14.3). */
export function SoonAdmin({ text }: { text: string }) {
  return (
    <p className="rounded-card border border-line bg-paper p-4 text-ink-soft" data-testid="admin-centers-soon">
      Раздел скоро откроется. {text}
    </p>
  );
}
