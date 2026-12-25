import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { requireAccount } from "@/lib/auth/server";
import type { MyFamily } from "@/lib/auth/store";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import type { RodService } from "@/lib/rod/service";
import { enterFamilyRegion } from "@/lib/voices/server";
import { ownBooks, peopleOf } from "@/lib/account/rod-books";
import { deskOf, type BookDesk } from "./_lib/desk";
import { askerOf, rodScreens, said, siteOrigin, type Asker, type Me } from "./_lib/server";
import { BookRod } from "./_ui/BookRod";
import { InviteCard } from "./_ui/InviteCard";
import { Reauth } from "./_ui/Reauth";
import { rodCls, RodNotice, RodShell, RodWarning } from "./_ui/shell";
import { acceptWarningAction, confirmAction, declineAction } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("rod.title")} · ${t("brand")}`, robots: { index: false, follow: false } };
}

// Р5в (флаг rod_v1, docs/v3/ROD.md §6, §8.1–§8.3): «Ваш Род» — по каждой своей книге: кто просится («Да, это наши»), свой
// запрос, действующие ссылки, «Пригласить родню». До подтверждения о просящих — только название книги, имя сокращённо и почта
// маской. Р5г: у каждого Рода — вход в древо и настройки, вопросы и подсказки родни (_ui/BookRod.tsx): имена чужих людей там — только
// те, что и на древе. Видит только владелец.
type Search = Promise<{ r?: string; reauth?: string }>;

interface BookState {
  book: MyFamily;
  desk: BookDesk;
  askers: Asker[];
  waiting: boolean;
  warned: boolean;
  invites: { id: string; token: string; expiresAt: string; through: string | null }[];
}

async function stateOf(s: RodService, me: Me & Parameters<typeof deskOf>[1], book: MyFamily, t: T): Promise<BookState | null> {
  const by = { accountId: me.accountId, familyId: book.family_id };
  await enterFamilyRegion(by.familyId);
  try {
    const [desk, requests, waiting, warned, invites] = await Promise.all([deskOf(s, me, book, t), s.requests(by), s.waiting(by.familyId), s.warned(by.familyId), s.invites(by)]);
    // «через кого» — человек своей же книги; древо не собралось — ссылка всё равно на экране
    const people = invites.length ? await peopleOf(book).catch(() => []) : [];
    return {
      book,
      desk,
      askers: (await Promise.all(requests.map((q) => askerOf(me, q.familyId)))).filter((a) => a !== null),
      waiting: waiting.length > 0,
      warned,
      invites: invites.map((v) => ({ id: v.id, token: v.token, expiresAt: v.expiresAt, through: people.find((p) => p.personId === v.anchorPerson)?.name ?? null })),
    };
  } catch (e) {
    console.warn(`[rod] книга не прочиталась: ${said(e)}`);
    return null;
  }
}

export default async function RodPage({ searchParams }: { searchParams: Search }) {
  const s = await rodScreens();
  if (!s) notFound();
  const me = await requireAccount("/account/rod");
  const sp = await searchParams;
  const { t, tp, locale } = await getT();
  const v3 = await designV3();
  const c = rodCls(v3);
  const books: BookState[] = [];
  let failed = false;
  // по очереди: у каждой книги свой регион данных, а он один на запрос
  for (const b of await ownBooks(me)) {
    const st = await stateOf(s, me, b, t);
    if (st) books.push(st);
    else failed = true;
  }
  const origin = books.some((b) => b.invites.length) ? await siteOrigin() : "";

  return (
    <RodShell v3={v3} brand={t("brand")} title={t("rod.title")} lead={t("rod.lead")} back={{ href: "/account", label: t("an.back") }} account="/account/rod" testId="account-rod">
      <RodNotice r={failed && !sp.r ? "fail" : sp.r} t={t} c={c} />
      {sp.reauth && <Reauth next="/account/rod" t={t} c={c} />}
      {!books.length && !failed && (
        <section className={c.card} data-testid="rod-none">
          <p className={c.text}>{t("rod.none")}</p>
          <Link href="/start" className={c.primary}>
            {t("rod.start")}
          </Link>
        </section>
      )}
      {books.map(({ book, desk, askers, waiting, warned, invites }) => (
        <section key={book.family_id} className={c.card} data-testid="rod-book" data-family={book.family_id}>
          <h2 className={`${c.h2} break-words`}>{t("rod.book", { name: book.name })}</h2>
          {!desk.rods.length && !waiting && !desk.away && <p className={c.soft}>{t("rod.alone")}</p>}
          {askers.map((a) => (
            <div key={a.familyId} className={c.inset} data-testid="rod-ask">
              <h3 className={c.h3}>{t("rod.ask.title")}</h3>
              <p className="break-words">
                <b>{t("rod.book", { name: a.book })}</b>
                <br />
                {a.name ?? t("rod.ask.noname")}
                <br />
                {a.masked}
              </p>
              <p className={c.soft}>{t("rod.ask.note")}</p>
              <ActionForm action={confirmAction} className="flex flex-col gap-3">
                <input type="hidden" name="family" value={book.family_id} />
                <input type="hidden" name="guest" value={a.familyId} />
                {!warned && <RodWarning who="host" t={t} c={c} />}
                <SubmitButton busy="wait" className={c.primary} data-testid="rod-yes">
                  {t("rod.ask.yes")}
                </SubmitButton>
              </ActionForm>
              <ActionForm action={declineAction}>
                <input type="hidden" name="family" value={book.family_id} />
                <input type="hidden" name="guest" value={a.familyId} />
                <SubmitButton busy="wait" className={c.secondary} data-testid="rod-no">
                  {t("rod.ask.no")}
                </SubmitButton>
              </ActionForm>
            </div>
          ))}
          <BookRod family={book.family_id} desk={desk} locale={locale} t={t} tp={tp} c={c} />
          {waiting && (
            <div className={c.inset} data-testid="rod-waiting">
              <h3 className={c.h3}>{t("rod.wait.title")}</h3>
              <p>{t("rod.wait.text")}</p>
              {!warned && (
                <ActionForm action={acceptWarningAction} className="flex flex-col gap-3" data-testid="rod-renew">
                  <p>{t("rod.wait.renew")}</p>
                  <input type="hidden" name="family" value={book.family_id} />
                  <RodWarning who="guest" t={t} c={c} />
                  <SubmitButton busy="wait" className={c.primary}>
                    {t("rod.wait.accept")}
                  </SubmitButton>
                </ActionForm>
              )}
            </div>
          )}
          {invites.map((v) => (
            <InviteCard key={v.id} family={book.family_id} id={v.id} link={`${origin}/rod/${v.token}`} through={v.through} expiresAt={v.expiresAt} locale={locale} t={t} c={c} />
          ))}
          <Link href={`/account/rod/invite?book=${book.family_id}`} className={askers.length || invites.length || desk.rods.length ? c.secondary : c.primary} data-testid="rod-new">
            {t("rod.invite")}
          </Link>
        </section>
      ))}
    </RodShell>
  );
}
