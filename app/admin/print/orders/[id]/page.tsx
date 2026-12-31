// П3 (docs/v3/PRINT.md §6): карточка заказа печати — где книга, что нажать дальше, передать, отменить с возвратом, брак, переписка, история.
// Деньги — только с правом print_money: поддержка видит всё, кроме цен.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { randomUUID } from "node:crypto";
import type { ReactNode } from "react";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, btnCls, btnGhostCls, fmtTime, inputCls, Notice, Section } from "@/components/admin/ui";
import { AdminOrderSurcharges } from "@/components/print-settle/AdminOrder";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { printAdmin } from "@/lib/db/print/admin";
import { printOrders } from "@/lib/db/print/orders";
import { formatKzt } from "@/lib/payments/plans";
import { isFresh, quiet } from "@/lib/print/admin/gate";
import { deadline, lateBy } from "@/lib/print/admin/overdue";
import { statusTone } from "@/lib/print/admin/status-tone";
import { whoWas } from "@/lib/print/admin/who";
import { country, dateOf, EVENT, KIND, MOVE, STATUS, sum } from "@/lib/print/admin/words";
import { printFiles } from "@/lib/print/file";
import { cancellable, movesFor, NEXT_STEP, type PrintMove } from "@/lib/print/flow";
import { printStaffPage } from "@/lib/print/gate";
import { printChat } from "@/lib/print/messages";
import type { PrintOrderRow } from "@/lib/print/orders";
import { isPartnerId } from "@/lib/print/partners";
import { printPayments, printPricing } from "@/lib/print/price";
import { Fact, Field } from "../../prices/_ui/parts";
import { cancelAction, moveAction, sayAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Заказ печати · админка · Книга семьи", robots: { index: false, follow: false } };

/** Что будет, если нажать. Нет строки — обычный следующий шаг, без вопроса. */
const ASK: Readonly<Partial<Record<PrintMove, string>>> = {
  take: "Партнёру заказ не уйдёт: печатаем и отправляем сами. Адрес — в прежней очереди «Печать».",
  handover: "Прежний партнёр заказ больше не увидит, новый получит его как новый. Цена семьи не изменится.",
  decline: "Заказ уйдёт в «Проблемы», дальше решаем мы. Нажимайте, только если партнёр сам отказался.",
  file_problem: "Заказ встанет в «Проблемы», пока не исправим файл.",
  start_print: "После этого отменить печать и вернуть за неё деньги нельзя.",
  defect: "Книгу перепечатают. Семья второй раз не платит.",
  reprint: "Книга снова пойдёт в печать. Семья второй раз не платит.",
};
const YES: Readonly<Partial<Record<PrintMove, string>>> = { take: "Да, печатаем сами", handover: "Да, передать", decline: "Да, отказался", file_problem: "Да, остановить", start_print: "Да, в печати", defect: "Да, это брак", reprint: "Да, перепечатать" };
/** Кто из этих шагов обычно ходит сам: мы нажимаем, если партнёр позвонил. */
const PARTNER_STEPS: ReadonlySet<PrintMove> = new Set<PrintMove>(["accept", "decline", "file_ok", "file_problem", "start_print", "ready", "send", "deliver"]);

function Move({ order, move, children, main = false, busy }: { order: PrintOrderRow; move: PrintMove; children?: ReactNode; main?: boolean; busy?: "send" }) {
  const fields = { id: order.id, rev: String(order.rev), key: randomUUID(), move };
  const ask = ASK[move];
  if (ask) {
    return (
      <Confirm action={moveAction} fields={fields} label={MOVE[move]} yes={YES[move] ?? MOVE[move]} question={<span>{ask}</span>} testId={`move-${move}`}>
        {children}
      </Confirm>
    );
  }
  return (
    <ActionForm action={moveAction} className="flex flex-col items-start gap-3" data-testid={`move-${move}`}>
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {children}
      <SubmitButton busy={busy} className={main ? btnCls : btnGhostCls}>
        {MOVE[move]}
      </SubmitButton>
    </ActionForm>
  );
}

const Reason = ({ hint = "Её увидит партнёр, и она останется в истории." }: { hint?: string }) => (
  <Field label="Причина" hint={hint}>
    <input name="reason" required maxLength={300} autoComplete="off" className={inputCls} />
  </Field>
);

export default async function AdminPrintOrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Search }) {
  const staff = await printStaffPage("print_orders");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isPartnerId(id)) notFound();
  const orders = printOrders();
  const got = orders ? await quiet("заказ печати", async () => ({ order: await orders.get(id), events: await orders.events(id) })) : null;
  if (got && !got.order) notFound();
  if (!got?.order || !orders) {
    return (
      <SuperShell title="Заказ печати" ok={one(sp.ok)} err={one(sp.err)}>
        <Notice tone="err">Заказ сейчас не прочитать. Обновите страницу через минуту.</Notice>
      </SuperShell>
    );
  }
  const { order: o, events } = got;
  const seesMoney = staff.kind === "superadmin";
  const now = new Date();
  const moves = movesFor(o.status, "us").filter((m) => m !== "cancel");
  const needPartner = moves.includes("assign") || moves.includes("handover");
  const pricing = printPricing();
  const chat = printChat();
  const [cards, assignees, money, messages, who] = await Promise.all([
    quiet("партнёры", async () => (await printAdmin()?.partners()) ?? []),
    needPartner && pricing ? quiet("кому отдать", () => pricing.assignees(id)) : null,
    seesMoney ? quiet("деньги заказа", () => orders.money(id)) : null,
    chat && o.partner_id ? quiet("переписка", () => chat.list(id, o.partner_id ?? "")) : null,
    whoWas(),
  ]);
  const names = new Map((cards ?? []).map((c) => [c.partner.id, c.partner.name]));
  const partner = o.partner_id ? (names.get(o.partner_id) ?? "закрыт") : null;
  const late = lateBy(o, now);
  const due = deadline(o);
  const others = (assignees ?? []).filter((a) => a.partnerId !== o.partner_id);
  const main = o.partner_id ? null : (NEXT_STEP[o.status] ?? null);
  const steps = moves.filter((m) => m !== "assign" && m !== "handover" && m !== "take" && m !== "defect" && m !== "reprint" && m !== "file_fixed");
  const lastReason = [...events].reverse().find((e) => e.to === o.status && e.reason)?.reason ?? null;
  const stopped = o.status === "file_problem" || o.status === "declined" || o.status === "defect";

  const stepOf = (m: PrintMove) => (
    <Move key={m} order={o} move={m} main={m === main} {...(m === "send" ? { busy: "send" as const } : {})}>
      {m === "send" ? (
        <>
          <Field label="Трек-номер" hint="Семья получит его письмом">
            <input name="tracking" required maxLength={60} autoComplete="off" className={inputCls} />
          </Field>
          <Field label="Служба доставки">
            <input name="carrier" maxLength={60} autoComplete="off" className={inputCls} />
          </Field>
        </>
      ) : m === "decline" || m === "file_problem" ? (
        <Reason />
      ) : null}
    </Move>
  );
  const pickPartner = (
    <Field label="Кому">
      <select name="partner" required className={inputCls}>
        {others.map((a) => (
          <option key={a.partnerId} value={a.partnerId}>
            {a.name}
            {seesMoney && a.sum !== null && a.currency ? `, ${sum(a.sum, a.currency)}` : ""}
            {a.leadDays ? `, срок ${a.leadDays} раб. дн.` : ""}
          </option>
        ))}
      </select>
    </Field>
  );

  return (
    <SuperShell title={`Заказ № ${o.number}`} ok={one(sp.ok)} err={one(sp.err)}>
      <Link href="/admin/print" className="inline-flex min-h-12 items-center text-ink-soft underline underline-offset-4">
        Все заказы
      </Link>

      <Section title="Где книга">
        <div className="flex flex-col items-start gap-2" data-testid="order-state" data-status={o.status}>
          <Badge tone={statusTone(o.status)}>{STATUS[o.status]}</Badge>
          {late && due ? (
            <p className="font-medium text-danger">{late === "accept" ? `Партнёр не принял заказ до ${fmtTime(due.toISOString())}. Напишите ему или передайте другому.` : `Книгу обещали отправить до ${fmtTime(due.toISOString())}.`}</p>
          ) : due ? (
            <p className="text-ink-soft">
              {o.status === "new" ? "Партнёр должен принять до" : "Отправить до"} {fmtTime(due.toISOString())}.
            </p>
          ) : null}
          {stopped && lastReason ? <p className="text-ink">Причина: {lastReason}</p> : null}
        </div>
        <dl>
          <Fact name="Книга">
            «{KIND[o.kind]}», {o.copies} экз.
          </Fact>
          <Fact name="Страниц">{o.pages ? `${o.pages}: ч/б ${o.pages_bw ?? 0}, цветных ${o.pages_color ?? 0}, с\u00a0фото ${o.pages_photo ?? 0}` : "файл ещё собирается"}</Fact>
          <Fact name="Страна">{country(o.country)}</Fact>
          <Fact name="Чей заказ">{o.source === "center" ? "центра" : "семьи"}{o.demo ? ", пробный" : ""}</Fact>
          <Fact name="Партнёр">
            {partner && o.partner_id ? (
              seesMoney ? (
                <Link href={`/admin/print/partners/${o.partner_id}`} className="underline underline-offset-4">
                  {partner}
                </Link>
              ) : (
                partner
              )
            ) : (
              "нет"
            )}
          </Fact>
          {o.tracking ? <Fact name="Трек-номер">{[o.tracking, o.carrier].filter(Boolean).join(", ")}</Fact> : null}
          {o.reprints ? <Fact name="Перепечаток">{o.reprints}</Fact> : null}
          {o.over_package ? <Fact name="Пакет центра">книга длиннее пакета, центр не доплачивает</Fact> : null}
        </dl>
        {seesMoney && o.file_id ? (
          printFiles() ? (
            <div className="flex flex-wrap gap-2">
              <a href={`/api/admin/print/${o.id}/file/block`} className={btnGhostCls} data-testid="file-block">
                Скачать блок
              </a>
              <a href={`/api/admin/print/${o.id}/file/cover`} className={btnGhostCls}>
                Скачать обложку
              </a>
            </div>
          ) : (
            <p className="text-sm text-muted">Скачать файл отсюда пока нельзя: сборка файла для печати ещё подключается.</p>
          )
        ) : null}
      </Section>

      {moves.length || cancellable(o.status) ? (
        <Section title="Что сделать">
          {needPartner ? (
            !pricing ? (
              <p className="text-ink-soft">Кому отдать заказ, ещё считается: раздел откроется вместе с тарифами.</p>
            ) : others.length ? (
              <Move order={o} move={moves.includes("assign") ? "assign" : "handover"} main={moves.includes("assign")}>
                {pickPartner}
                {moves.includes("handover") ? <Reason /> : null}
              </Move>
            ) : (
              <p className="text-ink-soft" data-testid="no-other">
                {o.partner_id && o.status !== "declined" ? "Передать некому: другого работающего партнёра с тарифом для этой книги нет." : "Отдать некому: нет работающего партнёра с тарифом для этой страны и вида книги."}
              </p>
            )
          ) : null}
          {moves.includes("take") ? <Move order={o} move="take" /> : null}
          {moves.includes("file_fixed") ? (
            <div className="flex flex-col gap-1">
              <Move order={o} move="file_fixed" main />
              <p className="text-sm text-muted">Партнёр проверит заново. Если семья уже подтвердила новый файл, отдадим его; если нет — прежний.</p>
            </div>
          ) : null}
          {moves.includes("reprint") ? <Move order={o} move="reprint" /> : null}
          {moves.includes("defect") ? (
            <Move order={o} move="defect">
              <Reason hint="Что не так с книгой: партнёр увидит и перепечатает." />
            </Move>
          ) : null}
          {steps.length ? (
            o.partner_id ? (
              <details className="disclosure" data-testid="partner-steps">
                <summary className={`press ${btnGhostCls}`}>Отметить за партнёра</summary>
                <div className="disclosure-body mt-3 flex flex-col gap-4 border-l-2 border-line pl-4">
                  <p className="text-ink-soft">Обычно это нажимает партнёр. Отметьте сами, если он позвонил или кабинет у него не открылся.</p>
                  {steps.filter((m) => PARTNER_STEPS.has(m)).map(stepOf)}
                </div>
              </details>
            ) : (
              steps.map(stepOf)
            )
          ) : null}
          {cancellable(o.status) ? (
            o.source === "center" ? (
              <p className="text-ink-soft">Заказ центра отменяют в очереди центров: там же вернётся единица пакета.</p>
            ) : printPayments() ? (
              <Confirm
                action={cancelAction}
                fields={{ id: o.id, rev: String(o.rev), key: randomUUID() }}
                label={MOVE.cancel}
                yes="Да, отменить и вернуть деньги"
                testId="order-cancel"
                question={<span>Печать отменится, семье вернутся деньги за неё. Цифровая книга останется. Вернуть заказ нельзя: семья сможет купить печать заново.</span>}
              >
                <Reason hint="Останется в истории заказа. Партнёр её увидит." />
              </Confirm>
            ) : (
              <p className="text-ink-soft">Отмена с возвратом сейчас недоступна. Верните деньги в карточке семьи: Админка → Семьи.</p>
            )
          ) : o.status === "cancelled" || o.status === "delivered" ? null : (
            <p className="text-sm text-muted">Книга уже в печати: отменить её и вернуть деньги нельзя, брак перепечатаем.</p>
          )}
        </Section>
      ) : null}

      {seesMoney ? (
        <Section title="Деньги" hint="Посчитаны в день оплаты и больше не меняются. Поддержка и партнёр этого раздела не видят.">
          {money ? (
            <dl data-testid="order-money">
              <Fact name="Цена печати">{formatKzt(money.priceKzt)}</Fact>
              {money.discountKzt ? <Fact name="Скидка">−{formatKzt(money.discountKzt)}</Fact> : null}
              {money.creditKzt ? <Fact name="Зачли за цифровую книгу">−{formatKzt(money.creditKzt)}</Fact> : null}
              <Fact name="Семья заплатила">{formatKzt(money.paidKzt)}</Fact>
              <Fact name="Наши расходы">{formatKzt(money.costKzt)}</Fact>
              <Fact name="Наша прибыль">{formatKzt(money.profitKzt)}</Fact>
              {o.partner_sum !== null && o.partner_currency ? <Fact name="Партнёру">{sum(o.partner_sum, o.partner_currency)}</Fact> : null}
            </dl>
          ) : o.partner_sum !== null && o.partner_currency ? (
            <dl data-testid="order-money">
              <Fact name="Партнёру">{sum(o.partner_sum, o.partner_currency)}</Fact>
            </dl>
          ) : (
            <p className="text-ink-soft">{o.source === "center" ? "Печать этого заказа входит в пакет центра." : "Снимка цены у этого заказа нет: его оплатили до живой цены."}</p>
          )}
        </Section>
      ) : null}

      {seesMoney ? <AdminOrderSurcharges orderId={o.id} fresh={isFresh(staff)} /> : null}

      <Section id="chat" title="Переписка с партнёром">
        {!o.partner_id ? (
          <p className="text-ink-soft">Партнёра нет, писать некому.</p>
        ) : !chat ? (
          <p className="text-ink-soft">Переписка ещё подключается.</p>
        ) : (
          <>
            {messages?.length ? (
              <ul className="flex flex-col gap-3" data-testid="print-chat">
                {messages.map((m) => (
                  <li key={m.id} className={`flex max-w-[90%] flex-col rounded-card border border-line p-3 ${m.side === "us" ? "self-end bg-paper-deep" : "self-start"}`}>
                    <span className="break-words whitespace-pre-line text-ink">{m.text}</span>
                    <span className="mt-1 text-sm text-muted">
                      {m.side === "us" ? "Мы" : partner}, {fmtTime(m.at)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink-soft">{messages ? "Сообщений пока нет." : "Переписку сейчас не прочитать. Обновите страницу."}</p>
            )}
            <ActionForm action={sayAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="key" value={randomUUID()} />
              <Field label="Сообщение" hint="Партнёр не знает, чья это книга: имён и телефонов сюда не пишите.">
                <textarea name="text" required rows={3} maxLength={2000} className={`${inputCls} py-3`} />
              </Field>
              <SubmitButton busy="send" className={btnGhostCls}>
                Отправить партнёру
              </SubmitButton>
            </ActionForm>
          </>
        )}
      </Section>

      <Section title="История">
        <ol className="flex flex-col" data-testid="order-events">
          {[...events].reverse().map((e, i) => (
            <li key={`${e.at}-${i}`} className="flex flex-col border-b border-line py-2 last:border-b-0">
              <span className="text-ink">
                {EVENT[e.action] ?? e.action}
                {e.partnerId && (e.action === "assign" || e.action === "handover") ? `: «${names.get(e.partnerId) ?? "закрыт"}»` : ""}
              </span>
              {e.reason ? <span className="text-ink-soft">{e.reason}</span> : null}
              <span className="text-sm text-muted">
                {fmtTime(e.at)}, {who(e.side, e.actor)}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted">Оплачен {dateOf(o.created_at)}.</p>
      </Section>
    </SuperShell>
  );
}
