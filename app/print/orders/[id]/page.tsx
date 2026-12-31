// П2 (docs/v3/PRINT.md §5–§6): карточка заказа типографии: что печатаем, следующий шаг, файлы, адрес, переписка, история. Чужой заказ — 404.
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AddressCard } from "@/components/print-partner/AddressCard";
import { PrintEmpty, PrintShell } from "@/components/print-partner/Shell";
import { SurchargeBlock } from "@/components/print-settle/SurchargeBlock";
import { CV3 } from "@/components/center/v3";
import { ActionForm, RepeatKey, SubmitButton } from "@/components/ui/form";
import { can } from "@/lib/authz/can";
import type { PartnerAction } from "@/lib/authz/types";
import { printOrders } from "@/lib/db/print/orders";
import type { Key } from "@/lib/i18n/dict/ru";
import { getT } from "@/lib/i18n/server";
import { movesFor, NEXT_STEP, PRINT_TERMS, type PrintMove } from "@/lib/print/flow";
import { partnerPage } from "@/lib/print/gate";
import { printChat } from "@/lib/print/messages";
import { deliveryOpen, fileOpen, forPartner } from "@/lib/print/orders";
import { isPartnerId } from "@/lib/print/partners";
import { MESSAGE_MAX } from "@/lib/print/partner/desk";
import { deadlineOf, historyFor, type HistoryLine } from "@/lib/print/partner/queue";
import { day, moment, money, STATUS_KEY } from "@/lib/print/partner/show";
import { addressAction, moveAction, sayAction } from "../actions";
import { isGoodNote, isOrderNote, ORDER_NOTES } from "../notes";

export const dynamic = "force-dynamic";

const GOOD = "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut";
const DANGER = "min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger";
const AREA = `${CV3.input} min-h-28 py-3`;
const SOFT = "text-body-v3 text-ink-soft";
type Main = "accept" | "file_ok" | "start_print" | "ready" | "send" | "deliver" | "reprint";
const SIDE_MOVES = ["file_problem", "defect", "decline"] as const;
type SideMove = (typeof SIDE_MOVES)[number];
/** Шаги, которых в «состояниях» нет: у перехода своё слово. */
const EVENT_KEY: Readonly<Record<string, Key>> = { assign: "pp.e.assign", handover: "pp.e.assign", file_fixed: "pp.e.file_fixed", reprint: "pp.e.reprint" };

export default async function PrintOrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string; s?: string }> }) {
  const entry = await partnerPage("print_view");
  const [{ id }, { r, s: asked }, { t, locale }] = await Promise.all([params, searchParams, getT()]);
  if (!isPartnerId(id)) notFound();
  const store = printOrders();
  if (!store) {
    return (
      <PrintShell entry={entry} section="orders">
        <PrintEmpty text={t("pp.down")} />
      </PrintShell>
    );
  }
  const row = await store.get(id, entry.partner.id);
  if (!row) notFound();

  const o = forPartner(row);
  const now = new Date();
  const may = (action: PartnerAction) => can(entry.actor, { action, partner: entry.partner }) === "ok";
  const talk = may("print_chat");
  const [events, talks] = await Promise.all([store.events(id), talk ? (printChat()?.list(id, entry.partner.id) ?? []) : []]);
  const history = historyFor(events, entry.partner.id).reverse();
  const due = deadlineOf(o, now);
  const spec = entry.partner.spec;

  const allowed = movesFor(o.status, "partner").filter((m) => may(m === "accept" ? "print_accept" : "print_work"));
  const next = NEXT_STEP[o.status] as Main | undefined;
  const main = next && allowed.includes(next) ? next : null;
  const nofile = !o.hasFile && (main === "file_ok" || main === "start_print");
  const side = SIDE_MOVES.filter((m) => allowed.includes(m) && !(m === "file_problem" && !o.hasFile));
  const viewing = entry.actor.role === "print_view";
  const wait: Key | null =
    o.status === "file_problem" || o.status === "declined" || o.status === "delivered" || o.status === "cancelled"
      ? `pp.wait.${o.status}`
      : nofile
        ? "pp.wait.nofile"
        : o.status === "new" && entry.partner.status === "paused"
          ? "pp.wait.paused"
          : null;
  // у «проблемы с файлом» есть запасной ход: посмотрели ещё раз, всё в порядке
  const fileFine = o.status === "file_problem" && allowed.includes("file_ok") && o.hasFile;
  const files = o.hasFile && may("print_file") && fileOpen(row, now, PRINT_TERMS.fileKeepDays);
  const hidden = (move: PrintMove) => (
    <>
      <input type="hidden" name="id" value={o.id} />
      <input type="hidden" name="rev" value={o.rev} />
      <input type="hidden" name="move" value={move} />
      <RepeatKey name="key" value={randomUUID()} />
    </>
  );

  const facts: [Key, ReactNode][] = [
    ["pp.f.kind", t(`pp.kind.${o.kind}`)],
    ["pp.f.copies", o.copies],
    ["pp.f.pages", o.pages],
    ["pp.f.bw", o.pagesBw],
    ["pp.f.color", o.pagesColor],
    ["pp.f.photo", o.pagesPhoto],
    ["pp.f.size", t("pp.f.size.v", { w: spec.trimWidthMm, h: spec.trimHeightMm, b: spec.bleedMm })],
    ["pp.f.lead", o.leadDays],
    ["pp.f.sum", o.sum !== null && o.currency ? money(o.sum, o.currency, locale) : null],
    ["pp.f.reprints", o.reprints || null],
    ["pp.f.track", o.tracking ? [o.tracking, o.carrier].filter(Boolean).join(" · ") : null],
  ];

  return (
    <PrintShell entry={entry} section="orders" title={t("pp.order", { n: o.number })}>
      <Link href="/print" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
        {t("pp.back")}
      </Link>
      {isOrderNote(r) ? (
        <p role={isGoodNote(r) ? "status" : "alert"} className={isGoodNote(r) ? GOOD : CV3.error} data-testid="order-note" data-note={r}>
          {t(ORDER_NOTES[r])}
        </p>
      ) : null}

      <section className={CV3.card} aria-labelledby="order-next" data-testid="order-step" data-status={o.status}>
        <h2 id="order-next" className={CV3.h2}>
          {t(STATUS_KEY[o.status])}
        </h2>
        {due ? (
          <p className={due.late ? "font-semibold text-danger" : SOFT} data-testid="order-due">
            {due.late ? `${t("pp.late")} · ` : null}
            {t(`pp.till.${due.what}`, { date: day(due.at, locale) })}
          </p>
        ) : null}
        {wait ? (
          <p className="text-walnut" data-testid="order-wait">
            {t(wait)}
          </p>
        ) : null}
        {main && !nofile ? (
          <>
            <p className="text-walnut">{t(`pp.h.${main}`)}</p>
            {main === "start_print" ? (
              <details>
                <summary className={`${CV3.btn} cursor-pointer list-none self-start`} data-testid="order-main">
                  {t("pp.m.start_print")}
                </summary>
                <ActionForm action={moveAction} className="flex flex-col gap-3 pt-4">
                  {hidden(main)}
                  <SubmitButton busy="save" className={`${CV3.btn} self-start`} data-testid="order-yes">
                    {t("pp.yes.start_print")}
                  </SubmitButton>
                </ActionForm>
              </details>
            ) : (
              <ActionForm action={moveAction} className="flex flex-col gap-4 sm:max-w-md">
                {hidden(main)}
                {main === "send" ? (
                  <>
                    <label className="flex flex-col gap-1 text-walnut">
                      {t("pp.track")}
                      <input name="tracking" required maxLength={60} autoComplete="off" className={CV3.input} />
                    </label>
                    <label className="flex flex-col gap-1 text-walnut">
                      {t("pp.carrier")}
                      <input name="carrier" maxLength={60} autoComplete="off" className={CV3.input} />
                    </label>
                  </>
                ) : null}
                <SubmitButton busy="save" className={`${CV3.btn} self-start`} data-testid="order-main">
                  {t(`pp.m.${main}`)}
                </SubmitButton>
              </ActionForm>
            )}
          </>
        ) : null}
        {fileFine ? (
          <ActionForm action={moveAction}>
            {hidden("file_ok")}
            <SubmitButton busy="save" className={CV3.ghost}>
              {t("pp.m.file_ok")}
            </SubmitButton>
          </ActionForm>
        ) : null}
        {side.map((m) => (
          <SideForm key={m} move={m} label={t(`pp.m.${m}`)} ask={t(`pp.reason.${m}`)} yes={t(m === "decline" ? "pp.yes.decline" : "pp.yes.report")}>
            {hidden(m)}
          </SideForm>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <section className={CV3.card} aria-labelledby="order-facts">
          <h2 id="order-facts" className={CV3.h2}>
            {t("pp.f.facts")}
          </h2>
          <dl className="flex flex-col" data-testid="order-facts">
            {facts
              .filter(([, v]) => v !== null)
              .map(([k, v]) => (
                <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line py-2 last:border-b-0">
                  <dt className="text-ink-soft">{t(k)}</dt>
                  <dd className="font-semibold break-words text-walnut tabular-nums">{v}</dd>
                </div>
              ))}
          </dl>
        </section>

        <div className="flex flex-col gap-5">
          {viewing ? null : (
            <section className={CV3.card} aria-labelledby="order-files" data-testid="order-files">
              <h2 id="order-files" className={CV3.h2}>
                {t("pp.files")}
              </h2>
              {files ? (
                <>
                  <div className="flex flex-wrap gap-3">
                    {(["block", "cover"] as const).map((part) => (
                      <a key={part} href={`/api/print/orders/${o.id}/file/${part}`} download className={CV3.ghost} data-part={part}>
                        {t(`pp.files.${part}`)}
                      </a>
                    ))}
                  </div>
                  <p className={SOFT}>{t("pp.files.note")}</p>
                </>
              ) : (
                <p className={SOFT}>{t(o.status === "new" ? "pp.files.later" : o.hasFile ? "pp.files.closed" : "pp.wait.nofile")}</p>
              )}
              {files && entry.partner.fileNote ? <p className="whitespace-pre-line text-walnut">{entry.partner.fileNote}</p> : null}
            </section>
          )}
          {viewing || o.status === "delivered" || o.status === "declined" || o.status === "cancelled" ? null : (
            <section className={CV3.card} aria-labelledby="order-to">
              <h2 id="order-to" className={CV3.h2}>
                {t("pp.to")}
              </h2>
              {deliveryOpen(o.status) && may("print_delivery") ? (
                <>
                  <p className={SOFT}>{t("pp.to.note")}</p>
                  <AddressCard id={o.id} action={addressAction} />
                </>
              ) : (
                <p className={SOFT}>{t("pp.to.later")}</p>
              )}
            </section>
          )}
        </div>
      </div>

      <SurchargeBlock order={{ id: o.id, status: o.status, currency: o.currency }} partner={{ id: entry.partner.id, currency: entry.partner.currency }} may={talk} note={asked} />

      {talk ? (
        <section id="chat" className={CV3.card} aria-labelledby="order-chat">
          <h2 id="order-chat" className={CV3.h2}>
            {t("pp.chat")}
          </h2>
          {talks.length ? (
            <ul className="flex flex-col gap-3" data-testid="order-chat">
              {talks.map((m) => (
                <li key={m.id} className={`flex max-w-xl flex-col gap-1 rounded-card-v3 border border-line px-4 py-3 ${m.side === "partner" ? "self-end bg-linen" : "self-start bg-paper"}`} data-side={m.side}>
                  <span className="text-sm text-ink-soft">
                    {t(m.side === "partner" ? "pp.you" : "pp.us")} · {moment(m.at, locale)}
                  </span>
                  <span className="break-words whitespace-pre-line text-walnut">{m.text}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={SOFT}>{t("pp.chat.empty")}</p>
          )}
          <ActionForm action={sayAction} className="flex flex-col gap-3">
            <input type="hidden" name="id" value={o.id} />
            <RepeatKey key={talks.at(-1)?.id ?? "first"} name="key" value={randomUUID()} />
            <label className="flex flex-col gap-1 text-walnut">
              {t("pp.chat.text")}
              <textarea name="text" required maxLength={MESSAGE_MAX} className={AREA} />
            </label>
            <SubmitButton busy="send" className={`${CV3.ghost} self-start`} data-testid="order-say">
              {t("pp.chat.send")}
            </SubmitButton>
          </ActionForm>
        </section>
      ) : null}

      <section className={CV3.card} aria-labelledby="order-history">
        <h2 id="order-history" className={CV3.h2}>
          {t("pp.history")}
        </h2>
        <ol className="flex flex-col gap-3" data-testid="order-history">
          {history.map((h, i) => (
            <li key={i} className="flex flex-col border-b border-line pb-3 last:border-b-0 last:pb-0" data-action={h.action}>
              <span className="font-semibold text-walnut">{t(eventKey(h))}</span>
              <span className={SOFT}>
                {t(h.who === "you" ? "pp.you" : "pp.us")} · {moment(h.at, locale)}
              </span>
              {h.reason ? <span className="break-words whitespace-pre-line text-walnut">{h.reason}</span> : null}
            </li>
          ))}
        </ol>
      </section>
    </PrintShell>
  );
}

const eventKey = (h: HistoryLine): Key => EVENT_KEY[h.action] ?? STATUS_KEY[h.to];

/** Побочный шаг: спрятан, просит причину, отдельная кнопка. */
function SideForm({ move, label, ask, yes, children }: { move: SideMove; label: string; ask: string; yes: string; children: ReactNode }) {
  return (
    <details data-testid={`order-${move}`}>
      <summary className="flex min-h-12 cursor-pointer items-center self-start text-danger underline underline-offset-4">{label}</summary>
      <ActionForm action={moveAction} className="flex flex-col gap-3 pt-2 sm:max-w-md">
        {children}
        <label className="flex flex-col gap-1 text-walnut">
          {ask}
          <textarea name="reason" required maxLength={500} className={AREA} />
        </label>
        <SubmitButton busy="send" className={DANGER}>
          {yes}
        </SubmitButton>
      </ActionForm>
    </details>
  );
}
