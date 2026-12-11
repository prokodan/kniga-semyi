import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { acceptInviteAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Приглашение · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-center font-mono text-elder tracking-widest text-ink uppercase";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark";

// Т9 (#1080, флаг accounts_v1): адрес из письма-приглашения. Сначала вход по своей почте (код входа), потом код приглашения —
// и книга в «Мои книги» с ролью «соавтор». Ссылки с токеном семьи в письме нет: без входа по почте приглашённого код бесполезен.
export default async function InvitePage({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account/invite");
  const [masked, sp] = await Promise.all([me.service.maskedEmail(me.accountId), searchParams]);
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="invite-page">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
          ← Мои книги
        </Link>
        <h1 className="font-serif text-3xl leading-tight">Приглашение в книгу</h1>
        <p className="text-ink-soft">
          Введите код из письма-приглашения. Он подходит только к почте, на которую пришёл{masked ? ` — сейчас вы вошли как ${masked}` : ""}.
        </p>
      </header>
      {sp.err && (
        <p role="alert" className="rounded-card border border-danger/40 bg-paper p-4 text-danger" data-testid="invite-accept-err">
          {sp.err}
        </p>
      )}
      <form action={acceptInviteAction} className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
        <label className="flex flex-col gap-2 text-ink">
          Код приглашения
          <input
            name="code"
            required
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            placeholder="K7QH-M2XP"
            className={field}
            data-testid="invite-code"
          />
        </label>
        <button type="submit" className={primary} data-testid="invite-accept">
          Принять приглашение
        </button>
      </form>
      <p className="text-sm text-muted">Пришло на другую почту? Выйдите и войдите с ней — код приглашения привязан к адресу.</p>
    </main>
  );
}
