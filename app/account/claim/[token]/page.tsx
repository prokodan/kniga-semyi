import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { getFamilyByToken } from "@/lib/db/access";
import { toFamilyRegion } from "@/lib/regions/redirect";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Сохранить книгу · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

// S1б (флаг accounts_v1): «Сделать меня владельцем» для книги, открытой по ссылке (Р8: почта плательщика → почта из
// контакта → первый вошедший). Код на почту обязателен даже тем, кто уже вошёл: он подтверждает ящик.
export default async function ClaimPage({ params }: { params: Promise<{ token: string }> }) {
  if (!accountsOn()) notFound();
  const { token } = await params;
  await toFamilyRegion(token, `/account/claim/${token}`); // А2г-2 (#982): аккаунт — в регионе семьи, привязка — на его хосте
  const view = await getFamilyByToken(token);
  if (!view) notFound();
  const a = authService();
  const notice = a.ok ? await a.service.ownerNotice(view.family.id).catch(() => null) : null;
  const me = await currentAccount();
  const mine = Boolean(me && notice?.hasOwner && (await me.service.role(view.family.id, me.accountId)) === "owner");
  const back = `/f/${token}`;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
        <h1 className="font-serif text-3xl leading-tight">Сохранить книгу в аккаунт</h1>
        <p className="text-ink-soft">
          Владелец видит книгу в своём кабинете и один может удалить её или передать другому. Ссылка для родных работает как раньше.
        </p>
      </header>
      {!a.ok ? (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink">Вход по почте пока не работает. Книга открывается по ссылке, как раньше.</p>
      ) : mine ? (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="claim-mine">
          Эта книга уже в вашем аккаунте.
        </p>
      ) : notice?.hasOwner ? (
        <p className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="claim-has-owner">
          У этой книги уже есть владелец{notice.masked ? ` (${notice.masked})` : ""}. Попросите его пригласить вас.
        </p>
      ) : (
        <EmailCodeForm purpose="claim" token={token} next="/account" skip={{ href: back, label: "Вернуться к книге" }} />
      )}
      <a href={back} className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
        К книге
      </a>
    </main>
  );
}
