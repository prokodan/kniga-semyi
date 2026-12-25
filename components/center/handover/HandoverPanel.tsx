// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §7, §12.2): «Передать семье» в карточке книги. Семья ждёт ответа — это главное на карточке:
// кто просит и «Да, это семья». Код уже сделан — до какого дня он действует и «Отозвать». Иначе — одна кнопка. Команде
// в админском режиме карточки книг не открываются совсем. Закрытую книгу отсюда не передать — её поднимает команда (§15).
import Link from "next/link";
import { CV3 } from "@/components/center/v3";
import type { BookSlotProps } from "@/components/center/slots";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { answerAction } from "@/app/center/books/[id]/handover/actions";
import { authService } from "@/lib/auth/server";
import { eraseOn } from "@/lib/centers/erase";
import { claimantOf, isLive } from "@/lib/centers/handover";
import { CENTER } from "@/lib/centers/settings";
import { handoverStore } from "@/lib/db/centers/handover";
import { getT } from "@/lib/i18n/server";
import { RevokeForm } from "./RevokeForm";

const TEXT = "text-body-v3 text-walnut";
const SOFT = "text-body-v3 text-ink-soft";

export async function HandoverPanel({ entry, book, progress }: BookSlotProps) {
  const familyId = book.family_id;
  if (!familyId || book.custody === "closed") return null;
  const { t, locale } = await getT();
  const day = (at: string | number) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: entry.org.tz }).format(new Date(at));
  const time = (at: string) => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: entry.org.tz }).format(new Date(at));

  if (book.custody === "family")
    return book.handed_at ? (
      <p className={SOFT} data-testid="hand-given">
        {t("ch.hand.given", { date: day(book.handed_at) })}
      </p>
    ) : null;

  const erased = await eraseOn(familyId).catch(() => null);
  if (erased)
    return (
      <p role="status" className={CV3.error} data-testid="book-erasing">
        {t("ch.erase.on", { date: day(erased.getTime()) })}
      </p>
    );

  const view = (await handoverStore()?.latest(entry.org.id, familyId)) ?? null;
  const row = view && isLive(view.row) ? view.row : null;
  const state = row?.status === "waiting" ? "waiting" : row ? "open" : "none";
  const page = `/center/books/${familyId}/handover`;
  const auth = authService();
  const who = state === "waiting" && row ? await claimantOf(row, auth.ok ? auth.service : null) : null;

  return (
    <section className={CV3.card} aria-labelledby="book-hand" data-testid="hand-panel" data-state={state}>
      <h2 id="book-hand" className={CV3.h2}>
        {t("ch.hand.title")}
      </h2>
      {row && who ? (
        <>
          <p className={`${TEXT} text-lg font-semibold break-words`} data-testid="hand-wants">
            {t(view!.books.length > 1 ? "ch.hand.wants.many" : "ch.hand.wants", {
              n: view!.books.map((b) => b.number).join(", "),
              name: who.name ?? t("ch.hand.noname"),
              email: who.email ?? t("ch.hand.nomail"),
            })}
          </p>
          <p className={SOFT}>{t("ch.hand.wants.text", { date: day(Date.parse(row.claimed_at ?? row.created_at) + CENTER.handover.endDays * 86_400_000) })}</p>
          <ActionForm action={answerAction} className="flex flex-wrap gap-3">
            <input type="hidden" name="book" value={familyId} />
            <input type="hidden" name="handover" value={row.id} />
            <SubmitButton busy="save" name="yes" value="yes" className={CV3.btn} data-testid="hand-yes">
              {t("ch.hand.yes")}
            </SubmitButton>
            <SubmitButton busy="save" name="yes" value="no" className={CV3.ghost} data-testid="hand-no">
              {t("ch.hand.no")}
            </SubmitButton>
          </ActionForm>
        </>
      ) : row && state === "open" ? (
        <>
          <p className={TEXT}>{t(`ch.hand.live.${row.kind}`, { time: time(row.expires_at), date: day(row.expires_at) })}</p>
          {row.opened_at ? <p className={SOFT}>{t("ch.hand.seen")}</p> : null}
          <Link href={page} className={`${CV3.btn} self-start`} data-testid="hand-see">
            {t("ch.hand.see")}
          </Link>
          <RevokeForm familyId={familyId} handoverId={row.id} t={t} />
        </>
      ) : state === "none" ? (
        <>
          <p className={SOFT}>{t("ch.hand.lead")}</p>
          {progress.stories === 0 ? <p className={SOFT}>{t("ch.hand.empty")}</p> : null}
          {view?.row.status === "expired" || (view?.row.status === "open" && !row) ? <p className={SOFT}>{t("ch.hand.expired")}</p> : null}
          <Link href={page} className={`${CV3.btn} self-start`} data-testid="hand-go">
            {t("ch.hand.go")}
          </Link>
        </>
      ) : null}
    </section>
  );
}
