// Л2e (#1306): общая рамка страниц «Языки» — заголовок и сообщение действия. Навигация — общее меню админки (3А).
import { Notice } from "@/components/admin/ui";

export function Shell(props: { title: string; sub?: string; msg?: string; tone?: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:px-6" data-testid="admin-languages">
      <header className="border-b border-line pb-3">
        <h1 className="font-serif text-2xl">{props.title}</h1>
        {props.sub ? <p className="text-sm text-ink-soft">{props.sub}</p> : null}
      </header>
      {props.msg ? <Notice tone={props.tone === "err" ? "err" : "ok"}>{props.msg}</Notice> : null}
      {props.children}
    </main>
  );
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
