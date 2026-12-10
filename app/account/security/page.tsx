import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { deviceRu, sessionLine } from "../_lib/sessions";
import { ChangeEmailForm } from "./_ui/ChangeEmailForm";
import { LogoutAllButton } from "./_ui/LogoutAllButton";
import { SessionButton } from "./_ui/SessionButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Безопасность · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

// S1в (#978, флаг accounts_v1): безопасность аккаунта — «Мои сессии» (устройства, выйти на одном или везде), смена почты (код на
// прежний и на новый адрес) и подсказка про опасные действия (удаление и экспорт книги — только владелец и код не старше 10 минут).
// Почта — только маской; IP и полного User-Agent в базе нет.
export default async function SecurityPage() {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account/security");
  const [masked, sessions, bouncedAt] = await Promise.all([
    me.service.maskedEmail(me.accountId),
    me.service.sessions(me),
    me.service.emailBouncedAt(me.accountId).catch(() => null),
  ]);
  const now = new Date();
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-8 px-5 py-10">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
          ← Мои книги
        </Link>
        <h1 className="font-serif text-3xl leading-tight">Безопасность</h1>
        {masked && <p className="text-ink-soft" data-testid="security-email">Ваша почта: {masked}</p>}
      </header>

      {bouncedAt && (
        // Т7а (#1036): почтовый сервер отклонил адрес насовсем — письма (кроме кодов) не шлём, пока почта не заработает
        <section role="alert" className="flex flex-col gap-2 rounded-card border border-danger/40 bg-paper-deep p-5" data-testid="email-bounced">
          <h2 className="font-serif text-xl text-ink">Почта не принимает письма — смените адрес</h2>
          <p className="text-ink">
            Почтовый сервер вернул наше письмо: такого ящика нет или он закрыт. Пока это так, мы не присылаем на него уведомления о книге —
            только коды для входа. Укажите другую почту ниже — или, если ящик снова работает, просто войдите по коду ещё раз.
          </p>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="sessions-h">
        <h2 id="sessions-h" className="font-serif text-2xl">Мои сессии</h2>
        <p className="text-ink-soft">Устройства, на которых вы вошли в аккаунт. Не узнаёте одно из них — выйдите на нём.</p>
        <ul className="flex flex-col gap-3" data-testid="sessions">
          {sessions.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5" data-testid={s.current ? "session-current" : "session"}>
              <div className="flex flex-col gap-1">
                <p className="font-serif text-xl text-ink">
                  {deviceRu(s.device)}
                  {s.current && <span className="ml-2 rounded-button bg-paper-deep px-2 py-1 font-sans text-sm text-ink-soft">это устройство</span>}
                </p>
                <p className="text-sm text-muted">{sessionLine(s, now)}</p>
              </div>
              {!s.current && <SessionButton id={s.id} label={deviceRu(s.device)} />}
            </li>
          ))}
        </ul>
        <LogoutAllButton />
        {/* Ф1 (staging 11.12): «Выйти везде» закрывает аккаунт, а книгу по ссылке семьи открывает любой, у кого есть ссылка (так задумано) */}
        <p className="text-sm text-ink-soft" data-testid="logout-all-links-note">
          «Выйти везде» закрывает только вход в аккаунт. Ссылки книг продолжают работать — по ним родные открывают книгу без почты и
          кода. Если ссылка попала не к тем людям, выпустите новую: «Мои книги» → «Оплата, архив и удаление» → «Ссылка для родных».
          Старая ссылка сразу перестанет открывать книгу.
        </p>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="email-h">
        <h2 id="email-h" className="font-serif text-2xl">Почта аккаунта</h2>
        <p className="text-ink-soft">На неё приходят коды для входа. После смены мы выйдем из аккаунта на остальных устройствах.</p>
        <ChangeEmailForm />
      </section>

      <section className="flex flex-col gap-2 rounded-card border border-line bg-paper-deep p-5" aria-labelledby="danger-h">
        <h2 id="danger-h" className="font-serif text-2xl">Опасные действия</h2>
        <p className="text-ink">Удаление книги, архив для скачивания и передача книги — только владелец и только с кодом из письма не старше 10 минут.</p>
        <p className="text-sm text-ink-soft" data-testid="reauth-state">
          {me.fresh
            ? "Вы только что подтвердили вход кодом — можно действовать. Подтверждение действует 10 минут."
            : "Перед таким действием мы попросим код ещё раз — он придёт на вашу почту."}
        </p>
        <p className="text-sm text-ink-soft">Удалить книгу или собрать архив можно в кабинете книги: «Мои книги» → «Оплата, архив и удаление».</p>
      </section>
    </main>
  );
}
