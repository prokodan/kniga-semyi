// Р5в (флаг rod_v1): общий вид экранов приглашения — каркас, классы (прежние и design_v3), предупреждение с «Понимаю», ответ
// после нажатия. Всё работает без JavaScript: формы и ссылки.
import type { ReactNode } from "react";
import Link from "next/link";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import type { T } from "@/lib/i18n/translate";
import { GOOD, NOTICE, noticeOf, rulesNow } from "../_lib/server";

const LEGACY = {
  card: "flex scroll-mt-4 flex-col gap-4 rounded-card border border-line bg-paper p-5",
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  inset: "flex flex-col gap-3 rounded-card bg-paper-deep p-4 text-ink",
  text: "text-ink",
  soft: "text-ink-soft",
  h2: "font-serif text-2xl",
  h3: "font-serif text-xl text-ink",
  label: "flex flex-col gap-2 text-ink",
  field: "min-h-12 w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink focus:border-ink focus:outline-none",
  option: "flex min-h-12 cursor-pointer items-center gap-3 rounded-card border border-line bg-paper px-4 py-3 text-ink has-[:checked]:border-ink",
  mark: "size-5 shrink-0",
  check: "flex min-h-12 cursor-pointer items-center gap-3 text-ink",
  checkbox: "size-6 shrink-0",
  primary: "flex min-h-12 w-full items-center justify-center rounded-button bg-seal px-6 py-3 text-center font-semibold text-paper",
  secondary: "flex min-h-12 w-full items-center justify-center rounded-button border border-line bg-paper px-6 py-3 text-center text-ink",
};
const V3: typeof LEGACY = {
  card: ENTRY_V3.card,
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  inset: `flex flex-col gap-3 ${ENTRY_V3.inset}`,
  text: ENTRY_V3.text,
  soft: ENTRY_V3.soft,
  h2: ENTRY_V3.h2,
  h3: ENTRY_V3.h3,
  label: ENTRY_V3.label,
  field: ENTRY_V3.field,
  option: ENTRY_V3.option,
  mark: ENTRY_V3.mark,
  check: "flex min-h-12 cursor-pointer items-center gap-3 text-walnut",
  checkbox: "size-6 shrink-0 accent-copper",
  primary: ENTRY_V3.primary,
  secondary: ENTRY_V3.secondary,
};
export type RodCls = typeof LEGACY;
export const rodCls = (v3: boolean): RodCls => (v3 ? V3 : LEGACY);

export function RodShell({ v3, brand, title, lead, back, account, testId, children }: { v3: boolean; brand: string; title: string; lead?: string; back?: { href: string; label: string }; /** экран кабинета: дверь аккаунта в шапке */ account?: string; testId: string; children: ReactNode }) {
  if (v3) {
    return (
      <EntryShellV3 eyebrow={brand} title={title} lead={lead} back={back} aside={account ? <AccountPageNav next={account} /> : null} testId={testId}>
        {children}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid={testId}>
      <header className="flex flex-col gap-2">
        {back && (
          <Link href={back.href} className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
            {back.label}
          </Link>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm tracking-widest text-muted uppercase">{brand}</p>
          <LocaleSwitcher />
        </div>
        <h1 className="font-serif text-3xl leading-tight">{title}</h1>
        {lead && <p className="text-ink-soft">{lead}</p>}
      </header>
      {children}
    </main>
  );
}

export function RodNotice({ r, t, c }: { r: string | undefined; t: T; c: RodCls }) {
  const n = noticeOf(r);
  if (!n) return null;
  const good = GOOD.has(n);
  return (
    <p role={good ? "status" : "alert"} className={good ? c.note : c.error} data-testid="rod-notice" data-result={n}>
      {t(NOTICE[n])}
    </p>
  );
}

/** Предупреждение (§6, шаг 2) и галочка «Понимаю»: без неё сервер дальше не пустит. who — кто читает: зовущий или приглашённый. */
export function RodWarning({ who, t, c }: { who: "host" | "guest"; t: T; c: RodCls }) {
  return (
    <>
      <div className={c.inset} data-testid="rod-warning">
        <p>{t(who === "host" ? "rod.warn.host" : "rod.warn.guest")}</p>
        {rulesNow().map((k) => (
          <p key={k} className={c.soft}>
            {t(k)}
          </p>
        ))}
      </div>
      <label className={c.check}>
        <input type="checkbox" name="ok" value="1" required className={c.checkbox} data-testid="rod-ok" />
        {t("rod.ok")}
      </label>
    </>
  );
}
