// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §7.1, §12.2): «Передать семье» — три способа и то, что получилось: код на экране, карточка, ссылка.
// Старая книга АКНЦ без строки передаётся так же: строку заводит само действие, открытие страницы ничего не создаёт (§3.5).
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { bookNumber } from "@/components/center/books/BookCard";
import { CopyLink } from "@/components/center/handover/CopyLink";
import { RevokeForm } from "@/components/center/handover/RevokeForm";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { requestOrigin } from "@/lib/auth/server";
import { qrSvg } from "@/lib/book/qr";
import { centerPage } from "@/lib/centers/gate";
import { cardDays, isLive, linkDays, MAX_MAILS, takePath } from "@/lib/centers/handover";
import { loadBook } from "@/lib/centers/list";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { siteUrl } from "@/lib/hosting";
import { getT } from "@/lib/i18n/server";
import type { OrgHandoverRow } from "@/lib/types";
import { createAction, mailAction } from "./actions";
import { isGoodHandNote, isHandNote } from "./notes";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ch.hand.title"), robots: { index: false, follow: false }, referrer: "no-referrer" });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TEXT = "text-body-v3 text-walnut";
const SOFT = "text-body-v3 text-ink-soft";
const TEXT_LINK = "inline-flex min-h-12 items-center text-body-v3 text-ink-soft underline-offset-4 hover:underline";

export default async function HandoverPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  const entry = await centerPage("org_books");
  const { id } = await params;
  const b = UUID.test(id) ? await loadBook(entry.org.id, id) : null;
  if (!b) notFound();
  const { r } = await searchParams;
  const { t } = await getT();
  const card = `/center/books/${b.familyId}`;
  const store = requireHandoverStore();
  const atCenter = b.status !== "family" && b.status !== "closed" && !b.hasOwner;
  const view = atCenter ? await store.latest(entry.org.id, b.familyId) : null;
  const live = view && isLive(view.row) ? view.row : null;
  // без новости смотреть здесь нечего: ответ семье, закрытая и чужая книга живут на карточке
  if (!r && (!atCenter || live?.status === "waiting")) redirect(card);
  const linked = atCenter && !live ? await store.linked(entry.org.id, b.familyId) : [];
  const note = isHandNote(r) ? r : null;

  return (
    <CenterShell title={t("ch.hand.title")} tab="books" demoToggle={false}>
      <nav>
        <Link href={card} className={TEXT_LINK} data-testid="hand-back">
          {t("ch.hand.back")}
        </Link>
      </nav>
      <p className="text-lg font-semibold break-words text-walnut">
        {live && view!.books.length > 1 ? view!.books.map((x) => x.name).join(", ") : (b.name ?? bookNumber(b, t))}
      </p>
      {note ? (
        <p
          role={isGoodHandNote(note) ? "status" : "alert"}
          className={isGoodHandNote(note) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error}
          data-testid="hand-note"
          data-note={note}
        >
          {t(`ch.hand.r.${note}`)}
        </p>
      ) : null}

      {!atCenter || live?.status === "waiting" ? null : live ? (
        <Live familyId={b.familyId} row={live} tz={entry.org.tz} />
      ) : (
        <ActionForm action={createAction} className="flex flex-col gap-5" data-testid="hand-ways">
          <input type="hidden" name="book" value={b.familyId} />
          <p className={SOFT}>{t("ch.hand.lead")}</p>
          {linked.length ? (
            <fieldset className={CV3.card} data-testid="hand-linked">
              <legend className="sr-only">{t("ch.hand.linked")}</legend>
              <p className={CV3.h2}>{t("ch.hand.linked")}</p>
              <p className={SOFT}>{t("ch.hand.linked.text")}</p>
              {linked.map((x) => (
                <label key={x.orgBookId} className="flex min-h-12 cursor-pointer items-center gap-3 text-lg text-walnut">
                  <input type="checkbox" name="with" value={x.familyId!} defaultChecked className="size-6 shrink-0 accent-copper" />
                  {x.name} · {t("cb.book.no", { n: x.number })}
                </label>
              ))}
            </fieldset>
          ) : null}
          <div className="grid gap-5 lg:grid-cols-3">
            {(
              [
                ["tablet", "now", 0],
                ["card", "card", cardDays],
                ["link", "link", linkDays],
              ] as const
            ).map(([kind, w, n]) => (
              <section key={kind} className={CV3.card} aria-labelledby={`way-${w}`}>
                <h2 id={`way-${w}`} className={CV3.h2}>
                  {t(`ch.hand.way.${w}`)}
                </h2>
                <p className={`${SOFT} flex-1`}>{t(`ch.hand.way.${w}.text`, { n })}</p>
                <SubmitButton busy="create" name="kind" value={kind} className={kind === "tablet" ? CV3.btn : CV3.ghost} data-testid={`hand-make-${kind}`}>
                  {t(`ch.hand.way.${w}.btn`)}
                </SubmitButton>
              </section>
            ))}
          </div>
        </ActionForm>
      )}
    </CenterShell>
  );
}

async function Live({ familyId, row, tz }: { familyId: string; row: OrgHandoverRow; tz: string }) {
  const { t, locale } = await getT();
  const path = takePath(row.id);
  const url = path ? `${requestOrigin(await headers()) ?? siteUrl() ?? ""}${path}` : null;
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: tz }).format(new Date(row.expires_at));
  const until = t(`ch.hand.live.${row.kind}`, { time: fmt({ hour: "2-digit", minute: "2-digit" }), date: fmt({ day: "numeric", month: "long" }) });
  return (
    <section className={CV3.card} data-testid="hand-live" data-kind={row.kind}>
      <p className={TEXT}>{until}</p>
      {row.opened_at ? <p className={SOFT}>{t("ch.hand.seen")}</p> : null}
      {url && row.kind === "tablet" ? (
        <>
          <h2 className={CV3.h2}>{t("ch.hand.scan")}</h2>
          <div className="w-full max-w-xs self-center bg-paper p-2 text-walnut-deep" data-testid="hand-qr" dangerouslySetInnerHTML={{ __html: await qrSvg(url, t("ch.kiosk.qr")) }} />
          <p className={SOFT}>{t("ch.hand.scan.text")}</p>
        </>
      ) : null}
      {url && row.kind === "card" ? (
        <>
          <a href={`/api/center/handover/${familyId}`} target="_blank" rel="noreferrer" className={`${CV3.btn} self-start`} data-testid="hand-print">
            {t("ch.hand.print")}
          </a>
          <p className={SOFT}>{t("ch.hand.print.text")}</p>
        </>
      ) : null}
      {url && row.kind === "link" ? (
        <>
          <div className="flex flex-col gap-3 sm:max-w-xl">
            <a href={`https://wa.me/?text=${encodeURIComponent(t("ch.hand.wa.text", { url }))}`} target="_blank" rel="noopener noreferrer" className={CV3.btn} data-testid="hand-wa">
              WhatsApp
            </a>
            <CopyLink url={url} />
          </div>
          <ActionForm action={mailAction} className="flex flex-col gap-3 sm:max-w-xl" data-testid="hand-mail">
            <input type="hidden" name="book" value={familyId} />
            <input type="hidden" name="handover" value={row.id} />
            <label className="flex flex-col gap-2 text-walnut">
              {t("ch.hand.mail")}
              <input name="email" type="email" required maxLength={254} autoComplete="off" className={CV3.input} />
            </label>
            <SubmitButton busy="send" className={CV3.ghost}>
              {t("ch.hand.mail.btn")}
            </SubmitButton>
            <p className={SOFT}>{t("ch.hand.mail.text", { n: MAX_MAILS })}</p>
          </ActionForm>
        </>
      ) : null}
      <RevokeForm familyId={familyId} handoverId={row.id} t={t} />
    </section>
  );
}
