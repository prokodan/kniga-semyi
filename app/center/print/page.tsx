// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §8.6, §12.2): «Печать» — заявки центра и где сейчас каждая книга. Новая заявка начинается в карточке
// готовой книги. Кому и куда везти видно, пока заявка в работе: потом адрес стёрт.
import type { Metadata } from "next";
import Link from "next/link";
import { DeskNote } from "@/components/center/help/Note";
import { Confirm } from "@/components/center/money/Confirm";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { centerPage } from "@/lib/centers/gate";
import { deliveryOf } from "@/lib/centers/print";
import { ordersOfPrints } from "@/lib/centers/print-orders";
import { STATUS } from "@/lib/centers/status";
import { requireCareStore } from "@/lib/db/centers/care";
import { getT } from "@/lib/i18n/server";
import { cancelPrintAction } from "./actions";
import { isGood, isPrintNote } from "./notes";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("ce.nav.print"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";

export default async function PrintPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { org } = await centerPage("org_money");
  const [{ r }, { t, tp, locale }, orders] = await Promise.all([searchParams, getT(), requireCareStore().prints(org.id)]);
  // П6: заказ в общей очереди — наш и типографии; центру из него нужно одно: доплачивать за толстую книгу не придётся
  const led = await ordersOfPrints(orders.map((p) => p.id));
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: org.tz }).format(new Date(at));

  return (
    <CenterShell title={t("ce.nav.print")} tab="print" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("cd.p.lead")}</p>
      {isPrintNote(r) ? <DeskNote note={r} good={isGood(r)} text={t(`cd.p.r.${r}`)} /> : null}

      {orders.length === 0 ? (
        <div className="flex flex-col gap-3">
          <p className={CV3.empty} data-testid="print-empty">
            {t("cd.p.empty")}
          </p>
          <Link href="/center/books" className={`${CV3.btn} self-start`}>
            {t("cd.p.books")}
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="print-list">
          {orders.map((p) => {
            const to = deliveryOf(p);
            return (
              <li key={p.id} className={CV3.card} data-print={p.status}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold text-walnut">
                    {t("cd.p.book", { n: p.bookNumber })} <span className="font-normal text-ink-soft">· {t("cd.p.of", { date: day(p.created_at) })}</span>
                  </h2>
                  <span className="text-lg text-walnut">{tp("cd.p.copies", p.copies)}</span>
                </div>
                <StatusChip status={STATUS.print[p.status]} t={t} />
                {led.get(p.id)?.over_package ? (
                  <p className={SMALL} data-testid="print-long">
                    {t("pc.long")}
                  </p>
                ) : null}
                {to ? (
                  <address className="wrap-anywhere text-walnut not-italic">
                    {to.name}
                    {to.phone ? `, ${to.phone}` : ""}
                    <span className={`block ${SMALL}`}>{to.address}</span>
                  </address>
                ) : p.delivery_enc === "" ? (
                  <p className={SMALL}>{t("cd.p.erased")}</p>
                ) : null}
                {p.status === "new" ? (
                  <Confirm
                    open={t("cd.p.cancel")}
                    text={t(org.billing === "free" ? "cd.p.cancel.free" : "cd.p.cancel.text", { n: p.bookNumber })}
                    yes={t("cd.p.cancel.yes")}
                    id={p.id}
                    action={cancelPrintAction}
                    testId="print-cancel"
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </CenterShell>
  );
}
