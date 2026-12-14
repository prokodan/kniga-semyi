import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { getFamilyByToken } from "@/lib/db/access";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { designV3 } from "@/lib/flags/preview";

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
  // Д2d (флаг design_v3): вид v3 — каркас EntryShellV3; ветки, форма и data-testid те же
  const v3 = await designV3();
  const note = v3 ? ENTRY_V3.note : "rounded-card border border-line bg-paper-deep p-4 text-ink";
  const backCls = v3 ? `self-start ${ENTRY_V3.link}` : "min-h-12 py-3 text-ink-soft underline underline-offset-4";
  const form = <EmailCodeForm purpose="claim" token={token} next="/account" skip={{ href: back, label: "Вернуться к книге" }} />;
  const body = (
    <>
      {!a.ok ? (
        <p className={note}>Вход по почте пока не работает. Книга открывается по ссылке, как раньше.</p>
      ) : mine ? (
        <p className={note} data-testid="claim-mine">
          Эта книга уже в вашем аккаунте.
        </p>
      ) : notice?.hasOwner ? (
        <p className={note} data-testid="claim-has-owner">
          У этой книги уже есть владелец{notice.masked ? ` (${notice.masked})` : ""}. Попросите его пригласить вас.
        </p>
      ) : v3 ? (
        <div className={ENTRY_V3.block}>{form}</div>
      ) : (
        form
      )}
      <a href={back} className={backCls}>
        К книге
      </a>
    </>
  );
  const lead = "Владелец видит книгу в своём кабинете и один может удалить её или передать другому. Ссылка для родных работает как раньше.";
  if (v3) {
    return (
      <EntryShellV3 eyebrow="Книга семьи" title="Сохранить книгу в аккаунт" lead={lead}>
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
        <h1 className="font-serif text-3xl leading-tight">Сохранить книгу в аккаунт</h1>
        <p className="text-ink-soft">
          Владелец видит книгу в своём кабинете и один может удалить её или передать другому. Ссылка для родных работает как раньше.
        </p>
      </header>
      {body}
    </main>
  );
}
