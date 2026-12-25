// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §7.1–§7.3, §12): «Забрать книгу». Сюда ведут код на планшете, карточка и ссылка. На экране имя
// рассказчика и одно действие; ни рассказов, ни фото, ни номера: код мог попасть к чужому. Открытие страницы ничего не меняет — мессенджеры
// открывают ссылки сами; книгу забирает только нажатие вошедшего человека.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { LogoutButton } from "@/app/account/_ui/LogoutButton";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService, currentAccount } from "@/lib/auth/server";
import { markOpened, NAME_MAX, openTake, type TakeState } from "@/lib/centers/handover";
import { movedLinkUrl } from "@/lib/centers/moved";
import { centersForMe } from "@/lib/centers/shown";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import { showAnswerAction, takeAction } from "./actions";

export const dynamic = "force-dynamic";
/** Одно и то же для любого кода: превью в мессенджере не выдаёт ни имени, ни того, действует ли код. */
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("ch.take.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

const OVER = { busy: "busy", used: "used", refused: "refused", expired: "expired", gone: "gone" } as const satisfies Partial<Record<TakeState, string>>;
const isOver = (s: TakeState): s is keyof typeof OVER => Object.hasOwn(OVER, s);

export default async function TakePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ r?: string }> }) {
  if (!(await centersForMe())) notFound();
  const { token } = await params;
  const { r } = await searchParams;
  const [me, { t }] = await Promise.all([currentAccount(), getT()]);
  const { state, view } = await openTake(token, me?.accountId ?? null);
  if (state === "gone") {
    const url = await movedLinkUrl("org_handovers", token, `/take/${token}`); // #1819: центр теперь в другом регионе
    if (url) redirect(url);
  }
  const email = me ? ((await me.service.maskedEmail(me.accountId).catch(() => null)) ?? "—") : null;

  if (isOver(state) || !view) {
    const s = isOver(state) ? state : "gone";
    return (
      <EntryShellV3 title={t(`ch.take.${s}.title`)} lead={t(`ch.take.${s}.text`)} testId={`take-${s}`}>
        {s === "used" && !me ? (
          <Link href={`/login?next=${encodeURIComponent(`/take/${token}`)}`} className={ENTRY_V3.primary} data-testid="take-login">
            {t("ch.take.login")}
          </Link>
        ) : (
          <Link href="/" className={ENTRY_V3.secondary}>
            {t("ch.take.home")}
          </Link>
        )}
      </EntryShellV3>
    );
  }

  if (state === "waiting")
    return (
      <EntryShellV3 title={t("ch.take.waiting.title")} lead={t("ch.take.waiting.text", { email: email ?? "—" })} testId="take-waiting">
        <Link href="/" className={ENTRY_V3.secondary}>
          {t("ch.take.home")}
        </Link>
      </EntryShellV3>
    );

  const many = view.books.length > 1;
  if (state === "mine") {
    const mine = view.books.filter((b) => b.familyId);
    const ask = (await Promise.all(mine.map((b) => requireHandoverStore().showUnasked(b.familyId!)))).some(Boolean);
    const center = view.org.name;
    return (
      <EntryShellV3 title={t(many ? "ch.take.mine.title.many" : "ch.take.mine.title")} lead={t(many ? "ch.take.mine.lead.many" : "ch.take.mine.lead", { center })} testId="take-mine">
        {r === "saved" ? (
          <p role="status" className={ENTRY_V3.note}>
            {t("ch.take.show.saved")}
          </p>
        ) : null}
        {mine.map((b, i) => (
          <Link key={b.orgBookId} href={`/account/books/${b.familyId}`} className={i || ask ? ENTRY_V3.secondary : ENTRY_V3.primary} data-testid="take-open">
            {many ? t("ch.take.open.of", { name: b.name }) : t("ch.take.open")}
          </Link>
        ))}
        {ask ? <ShowQuestions token={token} center={center} need={r === "show"} t={t} /> : null}
      </EntryShellV3>
    );
  }

  await markOpened(token);
  const now = view.row.kind === "tablet";
  const names = view.books.map((b) => b.name).join(", ");
  return (
    <EntryShellV3 title={t(many ? "ch.take.title.many" : "ch.take.title", { name: names })} lead={t(many ? "ch.take.lead.many" : "ch.take.lead")} testId="take">
      {r === "err" || r === "need_name" ? (
        <p role="alert" className={ENTRY_V3.error}>
          {t(`ch.take.${r}`)}
        </p>
      ) : null}
      <p className={ENTRY_V3.soft}>{t("ch.take.what")}</p>
      {!me ? (
        authService().ok ? (
          <section className={ENTRY_V3.block}>
            <p className={ENTRY_V3.text}>{t("ch.take.mail")}</p>
            <EmailCodeForm purpose="login" next={`/take/${token}`} />
          </section>
        ) : (
          <p className={ENTRY_V3.note}>{t("ch.take.unavailable")}</p>
        )
      ) : (
        <>
          <ActionForm action={takeAction} className={ENTRY_V3.block} data-testid="take-form">
            <input type="hidden" name="token" value={token} />
            <p className={ENTRY_V3.text}>{t("ch.take.as", { email: email ?? "—" })}</p>
            {now ? null : (
              <>
                <label className={ENTRY_V3.label}>
                  {t("ch.take.name")}
                  <input name="name" required maxLength={NAME_MAX} autoComplete="name" className={ENTRY_V3.field} data-testid="take-name" />
                  <span className={ENTRY_V3.hint}>{t("ch.take.name.hint")}</span>
                </label>
                <p className={ENTRY_V3.soft}>{t("ch.take.check")}</p>
              </>
            )}
            <SubmitButton busy="open" className={ENTRY_V3.primary} data-testid="take-go">
              {t(now ? (many ? "ch.take.go.many" : "ch.take.go") : "ch.take.send")}
            </SubmitButton>
          </ActionForm>
          <details>
            <summary className="flex min-h-12 cursor-pointer items-center px-2 text-ink-soft underline underline-offset-4">{t("ch.take.other")}</summary>
            <LogoutButton />
          </details>
        </>
      )}
    </EntryShellV3>
  );
}

/** §7.2, шаг 6: два вопроса о показе, ничего не отмечено. */
function ShowQuestions({ token, center, need, t }: { token: string; center: string; need: boolean; t: T }): ReactNode {
  return (
    <ActionForm action={showAnswerAction} className={ENTRY_V3.block} data-testid="take-show">
      <input type="hidden" name="token" value={token} />
      <h2 className={ENTRY_V3.h3}>{t("ch.take.show.title", { center })}</h2>
      <p className={ENTRY_V3.soft}>{t("ch.take.show.text")}</p>
      {need ? (
        <p role="alert" className={ENTRY_V3.error}>
          {t("ch.take.show.need")}
        </p>
      ) : null}
      {(["staff", "screen"] as const).map((w) => (
        <fieldset key={w} className="flex flex-col gap-2">
          <legend className="pb-2 font-semibold text-walnut">{t(`ch.take.show.${w}`)}</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["yes", "no"] as const).map((v) => (
              <label key={v} className={ENTRY_V3.option}>
                <input type="radio" name={w} value={v} required className={ENTRY_V3.mark} />
                {t(`ch.take.show.${v}`)}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <SubmitButton busy="wait" className={ENTRY_V3.primary}>
        {t("ch.take.show.save")}
      </SubmitButton>
    </ActionForm>
  );
}
