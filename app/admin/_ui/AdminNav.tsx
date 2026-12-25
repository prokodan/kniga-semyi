"use client";
// 3А: меню админки — 8 разделов на каждой странице. Телефон: «Меню» раскрывает все разделы сразу (обычный <details>, работает и до загрузки
// скриптов), под ним — пункты текущего раздела. С 1024 px — разделы в ряд и под ними пункты текущего. Что показать, решает сервер
// (app/admin/_lib/nav.ts); права всё равно проверяет каждая страница сама.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { activeItem, type NavItem, type NavSection } from "../_lib/nav";

const base = "press flex min-h-12 items-center rounded-button border px-4 text-base";
const tone = (on: boolean) => (on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink");

function Items({ items, current }: { items: readonly NavItem[]; current: NavItem | null }) {
  return items.map((i) => (
    <Link key={i.href} href={i.href} aria-current={i === current ? "page" : undefined} className={`${base} shrink-0 ${tone(i === current)}`}>
      {i.label}
    </Link>
  ));
}

export function AdminNav({ sections }: { sections: NavSection[] }) {
  const path = usePathname();
  const view = useSearchParams().get("view");
  const now = activeItem(sections, path, view);
  const inside = now && now.section.items.length > 1 ? now.section.items : null;
  return (
    <nav aria-label="Разделы админки" data-testid="admin-nav" className="border-b border-line bg-paper">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-2 sm:px-6">
        <details key={`${path}?${view ?? ""}`} className="lg:hidden" data-testid="admin-menu">
          <summary className={`${base} ${tone(false)} justify-between font-semibold`}>
            Меню
            {now ? <span className="font-normal text-ink-soft">{now.section.label}</span> : null}
          </summary>
          <ul className="flex flex-col gap-3 py-3">
            {sections.map((s) => (
              <li key={s.key} className="flex flex-col gap-1">
                {s.items.length > 1 ? <p className="text-ink-soft">{s.label}</p> : null}
                <Items items={s.items} current={now?.item ?? null} />
              </li>
            ))}
          </ul>
        </details>
        <ul className="hidden flex-wrap gap-2 lg:flex">
          {sections.map((s) => (
            <li key={s.key}>
              <Link href={s.items[0]!.href} aria-current={s === now?.section ? "true" : undefined} className={`${base} ${tone(s === now?.section)}`}>
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
        {inside ? (
          <div className="flex gap-2 overflow-x-auto lg:flex-wrap" data-testid="admin-nav-items">
            <Items items={inside} current={now!.item} />
          </div>
        ) : null}
      </div>
    </nav>
  );
}
