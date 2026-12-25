// А5-1: каркас экранов суперадминки — заголовок и сообщения ok / err из адреса.
import type { ReactNode } from "react";
import { Notice } from "@/components/admin/ui";

export function SuperShell({ title, ok, err, children }: { title: string; ok?: string; err?: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">{title}</h1>
        </div>
      </header>
      {ok ? <Notice tone="ok">{ok}</Notice> : null}
      {err ? <Notice tone="err">{err}</Notice> : null}
      {children}
    </main>
  );
}

export type Search = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
