import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/core";
import { accountsOn, authService, currentAccount, googleOn } from "@/lib/auth/server";
import { EmailCodeForm } from "../_ui/EmailCodeForm";
import { GoogleButton } from "../_ui/GoogleButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Вход · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** S1г: почему вход через Google не прошёл (/api/auth/google/* → /login?google=<вид>). Без подробностей и без почты. */
const GOOGLE_NOTE: Record<string, string> = {
  cancelled: "Вход через Google отменён. Можно войти кодом на почту.",
  expired: "Вход через Google занял слишком много времени или страницу открыли заново. Попробуйте ещё раз.",
  unverified: "Google не подтвердил эту почту. Войдите кодом на почту — пришлём шесть цифр.",
  failed: "Не получилось войти через Google. Попробуйте ещё раз или войдите кодом на почту.",
  unavailable: "Вход через Google сейчас не работает. Войдите кодом на почту.",
  rate_limited: "Слишком много попыток входа. Попробуйте через несколько минут.",
  no_family: "Ссылка книги не подошла. Откройте книгу ещё раз по ссылке из сообщения.",
};

// S1б (флаг accounts_v1): вход по коду на почту — одно поле «Почта» → шесть цифр. Вход = регистрация.
// S1г: «Войти через Google» — только если заданы GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET (googleOn).
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; google?: string }> }) {
  if (!accountsOn()) notFound();
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await currentAccount()) redirect(next);
  const ready = authService().ok;
  const google = ready && googleOn();
  const googleNote = sp.google ? (GOOGLE_NOTE[sp.google] ?? GOOGLE_NOTE.failed) : null;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
        <h1 className="font-serif text-3xl leading-tight">Вход</h1>
        <p className="text-ink-soft">Пароль не нужен: пришлём на почту код из шести цифр. Если вы у нас впервые — аккаунт появится сам.</p>
      </header>
      {googleNote && (
        <p role="status" className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="auth-google-note">
          {googleNote}
        </p>
      )}
      {ready ? (
        <>
          <EmailCodeForm purpose="login" next={next} />
          {google && (
            <div className="flex flex-col gap-3" data-testid="auth-google-block">
              <p className="text-center text-sm text-muted">или</p>
              <GoogleButton next={next} />
            </div>
          )}
        </>
      ) : (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="auth-unavailable">
          Вход по почте пока не работает. Откройте книгу по ссылке из сообщения — она работает как раньше.
        </p>
      )}
      <p className="text-sm text-muted">Ссылка на книгу, которую вам прислали родные, открывается и без входа.</p>
    </main>
  );
}
