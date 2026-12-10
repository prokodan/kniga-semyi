import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/core";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { EmailCodeForm } from "../_ui/EmailCodeForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Вход · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

// S1б (флаг accounts_v1): вход по коду на почту — одно поле «Почта» → шесть цифр. Вход = регистрация.
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (!accountsOn()) notFound();
  const next = safeNext((await searchParams).next);
  if (await currentAccount()) redirect(next);
  const ready = authService().ok;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
        <h1 className="font-serif text-3xl leading-tight">Вход</h1>
        <p className="text-ink-soft">Пароль не нужен: пришлём на почту код из шести цифр. Если вы у нас впервые — аккаунт появится сам.</p>
      </header>
      {ready ? (
        <EmailCodeForm purpose="login" next={next} />
      ) : (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="auth-unavailable">
          Вход по почте пока не работает. Откройте книгу по ссылке из сообщения — она работает как раньше.
        </p>
      )}
      <p className="text-sm text-muted">Ссылка на книгу, которую вам прислали родные, открывается и без входа.</p>
    </main>
  );
}
