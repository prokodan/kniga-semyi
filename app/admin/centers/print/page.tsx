// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §8.6, §12.5): заявки центров на печать и следующий шаг у каждой. Адрес виден, пока заявка в работе.
// 3А: «Печать» — один список на всех: сверху заказы семей (S3d, флаг payments_v2; раньше стояли в «Семьях»), ниже — центры. Страница открыта
// и с выключенным centers_v1: без центров остаются только семьи.
// П6 (флаг print_partners_v1): заказы ведёт общая очередь /admin/print. Здесь остаются адреса заявок и их отмена; у заявки — ссылка на её заказ.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { btnCls, Notice, Section } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { StatusChip } from "@/components/center/StatusChip";
import { centersOn } from "@/lib/centers/on";
import { deliveryOf } from "@/lib/centers/print";
import { ordersOfFamilies, ordersOfPrints, syncCenterPrints } from "@/lib/centers/print-orders";
import { STATUS } from "@/lib/centers/status";
import { countRu } from "@/lib/centers/units-ru";
import { allowed } from "@/lib/authz/server";
import { requireCareStore, type TeamPrint } from "@/lib/db/centers/care";
import { PRINT_NEXT } from "@/lib/db/centers/care/rules";
import { makeT } from "@/lib/i18n/translate";
import { printQueueWithDeliveries } from "@/lib/payments/delivery-server";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { printPartnersOn } from "@/lib/print/on";
import type { PrintOrderRow } from "@/lib/print/orders";
import type { PrintStatus } from "@/lib/types";
import { PrintQueue } from "../../families/_ui/PrintQueue";
import { printDeliveredAction, printStageAction } from "../../families/print-action";
import { one, SuperShell, type Search } from "../../_ui/SuperShell";
import { printStatusAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Печать · админка · Книга семьи", robots: { index: false, follow: false } };

const PAGE = "/admin/centers/print";
const day = (at: string) => new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", timeZone: "Asia/Almaty" }).format(new Date(at));
const t = makeT("ru");

const NEXT: Partial<Record<PrintStatus, string>> = { printing: "Отдать в печать", sent: "Отметить «Отправлена»", handed: "Отметить «Вручена»" };

function after(p: TeamPrint, to: PrintStatus): string {
  const units = countRu("print", p.copies);
  if (to === "printing") return p.free ? "У центра нет баланса: о стоимости договоритесь до печати. Отменить заявку после этого нельзя." : `С баланса центра спишется: ${units}. Отменить заявку после этого нельзя.`;
  if (to === "sent") return "Руководителю уйдёт письмо, что книга в пути.";
  return "Заявка закончится, адрес доставки сотрётся.";
}

/** П6: заявку ведёт заказ общей очереди — шаги там, чтобы одну книгу не отметили в двух местах. */
function Led({ o }: { o: PrintOrderRow }) {
  return (
    <div className="flex flex-col items-start gap-1" data-testid="print-led" data-order={o.number}>
      <Link href={`/admin/print/orders/${o.id}`} className={btnCls}>
        Открыть заказ № {o.number}
      </Link>
      <p className="text-sm text-ink-soft">Отметки «в печати», «отправлена» и «вручена» — в этом заказе. Заявка меняется вместе с ним.</p>
      {o.over_package ? <p className="text-sm">Дороже пакета: {o.pages ? `в книге ${o.pages} стр.` : "книга длиннее"}. Центр не доплачивает, разница наша.</p> : null}
    </div>
  );
}

function Order({ p, led }: { p: TeamPrint; led: PrintOrderRow | undefined }) {
  const to = deliveryOf(p);
  const next = PRINT_NEXT[p.status].find((s) => s !== "cancelled");
  const label = next && NEXT[next];
  return (
    <li className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4" data-print={p.status}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">
          {p.orgName} · книга № {p.bookNumber}
        </h3>
        <span>
          {countRu("print", p.copies)} · от {day(p.created_at)}
        </span>
      </div>
      <StatusChip status={STATUS.print[p.status]} t={t} />
      {to ? (
        <p className="wrap-anywhere">
          {to.name}
          {to.phone ? `, ${to.phone}` : ""}
          <span className="block text-ink-soft">{to.address}</span>
        </p>
      ) : (
        <p className="text-ink-soft">{p.delivery_enc === "" ? "Адрес удалён: заявка закончена." : "Адрес не читается: нет ключа шифрования этого региона."}</p>
      )}
      {p.bookGone && p.status === "new" ? <Notice tone="err">Книги у центра больше нет: её забрала семья, её отвязали или центр закрылся. Печатать нельзя, отмените заявку.</Notice> : null}
      {led ? (
        <Led o={led} />
      ) : next && label && !(p.bookGone && next === "printing") ? (
        <ActionForm action={printStatusAction} className="flex flex-col gap-1">
          <input type="hidden" name="id" value={p.id} />
          <input type="hidden" name="to" value={next} />
          <SubmitButton busy="save" className={`${btnCls} self-start`}>
            {label}
          </SubmitButton>
          <p className="text-sm text-ink-soft">{after(p, next)}</p>
        </ActionForm>
      ) : null}
      {p.status === "new" ? (
        <details>
          <summary className="flex min-h-12 cursor-pointer items-center text-danger underline underline-offset-4">Отменить заявку</summary>
          <ActionForm action={printStatusAction} className="flex flex-col gap-3 pt-2">
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="to" value="cancelled" />
            <p>{p.free ? "Печатать не будем." : `Печатать не будем. На баланс центра вернётся: ${countRu("print", p.copies)}.`} Руководителю уйдёт письмо, адрес сотрётся.</p>
            <SubmitButton busy="save" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
              Отменить заявку
            </SubmitButton>
          </ActionForm>
        </details>
      ) : null}
    </li>
  );
}

const List = ({ items, id, led }: { items: TeamPrint[]; id: string; led: Map<string, PrintOrderRow> }) => (
  <ul className="flex flex-col gap-3" data-testid={id}>
    {items.map((p) => (
      <Order key={p.id} p={p} led={led.get(p.id)} />
    ))}
  </ul>
);

export default async function Page({ searchParams }: { searchParams: Search }) {
  if (!(await allowed("staff", { action: "orgs_help" }))) redirect("/admin");
  const store = centersOn() ? requireCareStore() : null;
  if (store) await syncCenterPrints(); // флаг print_partners_v1 выключен — ничего не делает
  const none: TeamPrint[] = [];
  const [sp, fresh, printing, sent, all, families] = await Promise.all([
    searchParams,
    store?.teamPrints("new", 200) ?? none,
    store?.teamPrints("printing", 200) ?? none,
    store?.teamPrints("sent", 200) ?? none,
    store?.teamPrints(null, 100) ?? none,
    paymentsV2()
      ? printQueueWithDeliveries(serverPayments().store, 50).catch((e: unknown) => {
          console.error("[admin] печать семей:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
          return "broken" as const;
        })
      : null,
  ]);
  const open = [...fresh, ...printing, ...sent];
  const familyOrders = families && families !== "broken" ? families.orders.map((o) => o.id) : [];
  const [led, familyLed] = await Promise.all([ordersOfPrints(open.map((p) => p.id)), ordersOfFamilies(familyOrders)]);
  const rest = all.filter((p) => PRINT_NEXT[p.status].length === 0);
  return (
    <SuperShell title="Печать" ok={one(sp.ok)} err={one(sp.err)}>
      {printPartnersOn() ? (
        <Notice tone="info">
          Все заказы — семей и центров — теперь в одной очереди:{" "}
          <Link href="/admin/print" className="font-semibold underline underline-offset-4">
            Заказы партнёрам
          </Link>
          . Здесь остались адреса, отмена заявок центров и печать семей, оплаченная до общей очереди.
        </Notice>
      ) : null}
      {families === "broken" ? (
        <Notice tone="err">Заказы семей не прочитались. Обновите страницу через минуту.</Notice>
      ) : families ? (
        <PrintQueue {...families} led={familyLed} returnTo={PAGE} stageAction={printStageAction} deliveredAction={printDeliveredAction} />
      ) : null}
      {store ? (
        <>
          <Section title="Печать для центров: в работе" hint="Новая → в печати → отправлена → вручена. Назад вернуть нельзя.">
            {open.length ? <List items={open} id="prints-open" led={led} /> : <Notice tone="info">Заявок в работе нет. Заявку отправляет руководитель центра из карточки готовой книги.</Notice>}
          </Section>
          {rest.length > 0 ? (
            <Section title="Печать для центров: законченные">
              <List items={rest} id="prints-done" led={led} />
            </Section>
          ) : null}
        </>
      ) : null}
      {families || store ? null : <Notice tone="info">Печать ещё не включена: заказов здесь пока не бывает.</Notice>}
    </SuperShell>
  );
}
