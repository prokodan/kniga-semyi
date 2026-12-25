import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { ownBooks, peopleOf } from "@/lib/account/rod-books";
import { idOf, narrowing, soft, titlesOf } from "@/app/account/rod/_lib/desk";
import { SecondRod } from "@/app/account/rod/_ui/parts";
import { cardOf, rodScreens } from "@/app/account/rod/_lib/server";
import { rodCls, RodNotice, RodShell, RodWarning } from "@/app/account/rod/_ui/shell";
import { accountsOn, currentAccount } from "@/lib/auth/server";
import { enterInviteRegion } from "@/lib/db/rod";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { rodBuilt } from "@/lib/rod/shown";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { requestAction } from "./actions";

export const dynamic = "force-dynamic";
/** Одно и то же для любой ссылки — действующей, чужой, погашенной: превью в мессенджере ничего не выдаёт. */
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("rod.guest.title")} · ${t("brand")}`, description: t("rod.guest.text"), robots: { index: false, follow: false } };
}

// Р5в (флаг rod_v1, docs/v3/ROD.md §6, §8.1, §8.2, §10.1): ссылка-приглашение в Род. Ни имён, ни древа, ни названия книги
// пригласившего здесь нет — и в коде страницы тоже: сервер знает о ссылке одно, «действует / нет». Чужая, отозванная,
// использованная и просроченная — один и тот же экран. Без входа — «Продолжить»: обычный старт книги, потом снова сюда.
type Params = Promise<{ token: string }>;
type Search = Promise<{ r?: string; step?: string; family?: string }>;

export default async function RodInvitePage({ params, searchParams }: { params: Params; searchParams: Search }) {
  if (!accountsOn() || !rodBuilt()) notFound();
  const { token } = await params;
  const sp = await searchParams;
  // книга пригласившего на хосте другого региона — туда: и своя книга, и запрос должны быть там же
  await toFamilyRegion(token, `/rod/${token}`);
  await enterInviteRegion(token);
  const { t, tp } = await getT();
  const v3 = await designV3();
  const c = rodCls(v3);
  const [s, me] = await Promise.all([rodScreens(), currentAccount()]);

  // Ф3: Род этому человеку не открыт (или не открыт пригласившему — решает inviteActive) — «ссылка не работает», без имён
  if (!s || !(await s.inviteActive(token))) {
    return (
      <RodShell v3={v3} brand={t("brand")} title={t("rod.gone.title")} lead={t("rod.gone.text")} testId="rod-gone">
        <Link href={me && s ? "/account/rod" : "/"} className={c.secondary}>
          {t(me && s ? "rod.title" : "rod.gone.home")}
        </Link>
      </RodShell>
    );
  }

  const books = me ? await ownBooks(me) : [];
  if (!me || !books.length) {
    return (
      <RodShell v3={v3} brand={t("brand")} title={t("rod.guest.title")} lead={t("rod.guest.text")} testId="rod-guest">
        <p className={c.note}>{t("rod.guest.what")}</p>
        <Link href={`/start?rod=${token}`} className={c.primary} data-testid="rod-continue">
          {t("rod.guest.next")}
        </Link>
        {!me && (
          <Link href={`/login?next=${encodeURIComponent(`/rod/${token}`)}`} className={c.secondary} data-testid="rod-login">
            {t("rod.guest.have")}
          </Link>
        )}
      </RodShell>
    );
  }

  // своя же ссылка: книга другого региона здесь «не ваша» — это не ошибка
  const mine = (await Promise.all(books.map((b) => s.invites({ accountId: me.accountId, familyId: b.family_id }).catch(() => [])))).some((list) => list.some((v) => v.token === token));
  if (mine) {
    return (
      <RodShell v3={v3} brand={t("brand")} title={t("rod.guest.title")} lead={t("rod.guest.text")} testId="rod-own">
        <p className={c.note}>{t("rod.mine")}</p>
        <Link href="/account/rod" className={c.primary}>
          {t("rod.mine.go")}
        </Link>
      </RodShell>
    );
  }

  // §8.7 (Р5г): книга уже в другом Роде — прежде чем проситься, говорим, что там скроется. О пригласившем и здесь ни слова
  const joining = sp.step === "second" ? books.find((b) => b.family_id === idOf(sp.family)) : undefined;
  const second = joining && (await soft("Роды книги не прочитались", () => narrowing(s, joining.family_id), null)); // i18n-ok
  if (joining && second?.rods.length) {
    const titles = titlesOf(second.rods, await soft("древо не собралось", () => peopleOf(joining), []), t); // i18n-ok
    return (
      <RodShell v3={v3} brand={t("brand")} title={t("rod.guest.title")} testId="rod-second-step">
        <RodNotice r={sp.r} t={t} c={c} />
        <ActionForm action={requestAction} className={c.card}>
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="family" value={joining.family_id} />
          <input type="hidden" name="second" value="1" />
          <p className={`${c.text} break-words`}>
            <b>{t("rod.book", { name: joining.name })}</b>
          </p>
          <SecondRod rods={second.rods} lost={second.lost} titles={titles} t={t} tp={tp} c={c} />
          <RodWarning who="guest" t={t} c={c} />
          <SubmitButton busy="send" className={c.primary} data-testid="rod-send">
            {t("rt.second.join")}
          </SubmitButton>
          <Link href="/account/rod" className={c.secondary} data-testid="rod-skip">
            {t("rt.second.skip")}
          </Link>
        </ActionForm>
      </RodShell>
    );
  }

  const card = await cardOf(me, me.accountId);
  return (
    <RodShell v3={v3} brand={t("brand")} title={t("rod.guest.title")} lead={t("rod.req.lead")} testId="rod-request">
      <RodNotice r={sp.r} t={t} c={c} />
      <ActionForm action={requestAction} className={c.card}>
        <input type="hidden" name="token" value={token} />
        {books.length > 1 ? (
          <fieldset className="flex flex-col gap-3">
            <legend className={`${c.text} pb-2`}>{t("rod.req.book")}</legend>
            {books.map((b) => (
              <label key={b.family_id} className={c.option}>
                <input type="radio" name="family" value={b.family_id} required className={c.mark} />
                <span className="min-w-0 break-words">{b.name}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <input type="hidden" name="family" value={books[0]!.family_id} />
        )}
        <div className={c.inset} data-testid="rod-sees">
          <p>{t("rod.req.sees")}</p>
          <p className="break-words">
            {books.length === 1 && (
              <>
                <b>{t("rod.book", { name: books[0]!.name })}</b>
                <br />
              </>
            )}
            {card.name ?? t("rod.ask.noname")}
            <br />
            {card.masked}
          </p>
        </div>
        <RodWarning who="guest" t={t} c={c} />
        <SubmitButton busy="send" className={c.primary} data-testid="rod-send">
          {t("rod.req.do")}
        </SubmitButton>
      </ActionForm>
    </RodShell>
  );
}
