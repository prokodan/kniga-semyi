import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ActionForm, RepeatKey, SubmitButton } from "@/components/ui/form";
import { requireAccount } from "@/lib/auth/server";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { isPersonId } from "@/lib/tree/family-layer";
import { personLine } from "@/lib/tree/family-view";
import { kinText } from "@/lib/tree/i18n";
import { enterFamilyRegion } from "@/lib/voices/server";
import { ownBooks, peopleOf } from "@/lib/account/rod-books";
import { rodScreens, said, siteOrigin } from "../_lib/server";
import { titlesOf } from "../_lib/desk";
import { InviteCard } from "../_ui/InviteCard";
import { Reauth } from "../_ui/Reauth";
import { rodCls, RodNotice, RodShell, RodWarning } from "../_ui/shell";
import { createInviteAction } from "../actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("rod.invite")} · ${t("brand")}`, robots: { index: false, follow: false } };
}

// Р5в (флаг rod_v1, docs/v3/ROD.md §6, §8.1): пригласить родню за три шага — «Через кого вы родня?» → предупреждение и «Понимаю» →
// ссылка на 14 дней. Шаги — адреса этой страницы: «Назад» браузера работает, JavaScript не нужен. Ссылку показываем по id
// приглашения (?made=), самого токена в адресе и журналах кабинета нет.
type Search = Promise<{ book?: string; person?: string; step?: string; made?: string; r?: string; reauth?: string }>;

export default async function InvitePage({ searchParams }: { searchParams: Search }) {
  const s = await rodScreens();
  if (!s) notFound();
  const sp = await searchParams;
  const bookId = isPersonId(sp.book) ? sp.book.toLowerCase() : null;
  const personId = isPersonId(sp.person) ? sp.person.toLowerCase() : null;
  const home = `/account/rod/invite?book=${bookId}`;
  const here = sp.step === "2" && personId ? `${home}&person=${personId}&step=2` : home;
  const me = await requireAccount(bookId ? here : "/account/rod");
  const book = (await ownBooks(me)).find((b) => b.family_id === bookId);
  if (!book || !bookId) notFound();
  await enterFamilyRegion(bookId);
  const { t, locale } = await getT();
  const v3 = await designV3();
  const c = rodCls(v3);
  const people = await peopleOf(book).catch((e: unknown) => (console.warn(`[rod] древо не собралось: ${said(e)}`), null));
  const shell = (step: number, title: string, lead: string | undefined, back: string, body: React.ReactNode) => (
    <RodShell v3={v3} brand={t("rod.step", { n: step })} title={title} lead={lead} back={{ href: back, label: `← ${t("rod.title")}` }} account="/account/rod" testId={`rod-step-${step}`}>
      <RodNotice r={people ? sp.r : "fail"} t={t} c={c} />
      {body}
    </RodShell>
  );

  if (sp.made) {
    const invite = (await s.invites({ accountId: me.accountId, familyId: bookId })).find((v) => v.id === sp.made);
    if (!invite) redirect("/account/rod");
    const through = people?.find((p) => p.personId === invite.anchorPerson)?.name ?? null;
    return shell(3, t("rod.s3.title"), t("rod.s3.text"), "/account/rod", (
      <>
        <InviteCard family={bookId} id={invite.id} link={`${await siteOrigin()}/rod/${invite.token}`} through={through} expiresAt={invite.expiresAt} locale={locale} t={t} c={c} />
        <Link href="/account/rod" className={c.secondary}>
          {t("rod.s3.done")}
        </Link>
      </>
    ));
  }

  const chosen = people?.find((p) => p.personId === personId);
  if (sp.step === "2" && chosen) {
    // случай 11: книга уже в Роде — новую семью зовут в него или в «Отдельный Род»
    const rods = await s.forBook(bookId);
    const titles = titlesOf(rods, people ?? [], t);
    return shell(2, t("rod.s2.title"), t("rod.inv.through", { name: chosen.name }), home, me.fresh ? (
      <ActionForm action={createInviteAction} className={c.card}>
        <input type="hidden" name="family" value={bookId} />
        <input type="hidden" name="person" value={chosen.personId} />
        <RepeatKey name="key" value={randomUUID()} />
        {rods.length > 0 && (
          <fieldset className="flex flex-col gap-3" data-testid="rod-where">
            <legend className={`${c.text} pb-2`}>{t("rt.where.invite")}</legend>
            {[...rods.map((r) => ({ id: r.rodId, name: titles[r.rodId] })), { id: "new", name: t("rt.where.new") }].map((o) => (
              <label key={o.id} className={c.option}>
                <input type="radio" name="rod" value={o.id} required defaultChecked={rods.length === 1 && o.id !== "new"} className={c.mark} />
                <span className="min-w-0 break-words">{o.name}</span>
              </label>
            ))}
          </fieldset>
        )}
        <RodWarning who="host" t={t} c={c} />
        <SubmitButton busy="create" className={c.primary} data-testid="rod-get">
          {t("rod.s2.do")}
        </SubmitButton>
      </ActionForm>
    ) : (
      <Reauth next={here} t={t} c={c} />
    ));
  }

  return shell(1, t("rod.s1.title"), t("rod.s1.text"), "/account/rod", !people ? null : !people.length ? (
    <p className={c.note} data-testid="rod-nobody">
      {t("rod.s1.empty")}
    </p>
  ) : (
    <form method="get" action="/account/rod/invite" className={c.card}>
      <input type="hidden" name="book" value={bookId} />
      <input type="hidden" name="step" value="2" />
      <label className={c.label}>
        <span className="break-words">{t("rod.s1.who", { name: book.name })}</span>
        <select name="person" required defaultValue={chosen?.personId ?? ""} className={c.field} data-testid="rod-person">
          <option value="" disabled>
            {t("fl.pick.choose")}
          </option>
          {people.map((p) => (
            <option key={p.personId} value={p.personId}>
              {personLine(p, p.narrator ? t("fl.narrator") : p.label && kinText({ ru: p.label }, locale))}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className={c.primary} data-testid="rod-next">
        {t("fl.pick.next")}
      </button>
    </form>
  ));
}
