// Л2e (#1306): общая рамка страниц «Языки» — заголовок, навигация «Обзор · Решения · Песочница», сообщение действия.
import Link from "next/link";
import { Notice } from "@/components/admin/ui";

const link = "flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm";

export function Shell(props: { title: string; sub?: string; msg?: string; tone?: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:px-6" data-testid="admin-languages">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка · языки</p>
          <h1 className="font-serif text-2xl">{props.title}</h1>
          {props.sub ? <p className="text-sm text-ink-soft">{props.sub}</p> : null}
        </div>
        <nav className="flex flex-wrap gap-2" aria-label="Языки">
          <Link href="/admin/languages" className={link}>
            Обзор
          </Link>
          <Link href="/admin/languages/decisions" className={link}>
            Решения
          </Link>
          <Link href="/admin/languages/sandbox" className={link}>
            Песочница
          </Link>
          <Link href="/admin" className={link}>
            Пульт
          </Link>
        </nav>
      </header>
      {props.msg ? <Notice tone={props.tone === "err" ? "err" : "ok"}>{props.msg}</Notice> : null}
      {props.children}
    </main>
  );
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
