// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §8.6): заявка на печать одной книги. Сюда ведёт «Заказать печать» из карточки готовой книги
// (?book=<строка книги>). Нет печатных книг на балансе — вместо формы одно действие: купить.
import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { DeskNote } from "@/components/center/help/Note";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { centerPage } from "@/lib/centers/gate";
import { printOffer } from "@/lib/centers/invoices";
import { COPIES_MAX, printableBook } from "@/lib/centers/print";
import { UUID } from "@/lib/db/centers/care";
import { requireMoneyStore } from "@/lib/db/centers/money";
import { getT } from "@/lib/i18n/server";
import { formatKzt } from "@/lib/payments/plans";
import { orderPrintAction, printAddAction } from "../actions";
import { isGood, isPrintNote } from "../notes";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("cd.p.title"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";

export default async function PrintNewPage({ searchParams }: { searchParams: Promise<{ book?: string; r?: string }> }) {
  const { org } = await centerPage("org_money");
  const [{ book: raw, r }, { t, tp }] = await Promise.all([searchParams, getT()]);
  const free = org.billing === "free";
  const [book, balance] = await Promise.all([raw && UUID.test(raw) ? printableBook(org.id, raw) : null, free ? null : requireMoneyStore().balance(org.id)]);
  const left = free ? COPIES_MAX : (balance?.find((b) => b.unit === "print")?.available ?? 0);
  // А2: печатных на балансе нет — за уже записанную книгу центр доплачивает разницу
  const offer = book && left === 0 ? await printOffer(org.id, book.id) : null;

  return (
    <CenterShell title={t("cd.p.title")} tab="print" demoToggle={false}>
      {isPrintNote(r) ? <DeskNote note={r} good={isGood(r)} text={t(`cd.p.r.${r}`)} /> : null}
      {!book ? (
        <div className="flex flex-col gap-3">
          <p className={CV3.empty} data-testid="print-pick">
            {t("cd.p.pick")}
          </p>
          <Link href="/center/books" className={`${CV3.btn} self-start`}>
            {t("cd.p.books")}
          </Link>
        </div>
      ) : left === 0 ? (
        <section className={CV3.card} data-testid="print-none">
          <h2 className={CV3.h2}>{t("cd.p.book", { n: book.number })}</h2>
          {offer?.kind === "add" ? (
            <ActionForm action={printAddAction} className="flex flex-col gap-3" data-testid="print-add">
              <p className="text-lg text-walnut">{t("cd.p.add", { add: formatKzt(offer.add.addKzt) })}</p>
              <p className="text-walnut">{t("cd.p.add.why", { print: formatKzt(offer.add.printKzt), paid: formatKzt(offer.add.paidKzt) })}</p>
              <input type="hidden" name="key" value={randomUUID()} />
              <input type="hidden" name="book" value={book.id} />
              <input type="hidden" name="seen" value={offer.add.addKzt} />
              <SubmitButton busy="add" className={`${CV3.btn} self-start`}>
                {t("cd.p.add.go")}
              </SubmitButton>
              <p className={SMALL}>{t("cd.p.add.what")}</p>
            </ActionForm>
          ) : offer?.kind === "wait" ? (
            <>
              <p className="text-lg text-walnut" data-testid="print-add-wait">
                {t("cd.p.add.wait", { n: offer.invoice.number, sum: formatKzt(offer.invoice.total_kzt) })}
              </p>
              <Link href="/center/balance" className={`${CV3.btn} self-start`}>
                {t("cd.p.add.open")}
              </Link>
            </>
          ) : (
            <>
              <p className="text-lg text-walnut">{t("cd.p.none")}</p>
              <Link href="/center/balance/buy" className={`${CV3.btn} self-start`}>
                {t("cd.p.buy")}
              </Link>
              <p className={SMALL}>{t("cm.b.buy.hint")}</p>
            </>
          )}
        </section>
      ) : (
        <ActionForm action={orderPrintAction} className={CV3.card} data-testid="print-form">
          <h2 className={CV3.h2}>{t("cd.p.book", { n: book.number })}</h2>
          {free ? null : <p className="text-walnut">{tp("cd.p.left", left)}</p>}
          <input type="hidden" name="id" value={randomUUID()} />
          <input type="hidden" name="book" value={book.id} />
          <label className="flex flex-col gap-1 text-walnut">
            {t("cd.p.f.copies")}
            <input name="copies" type="number" inputMode="numeric" required min={1} max={Math.min(COPIES_MAX, left)} defaultValue={1} className={`${CV3.input} max-w-40`} />
          </label>
          <label className="flex flex-col gap-1 text-walnut">
            {t("cd.p.f.name")}
            <input name="name" required maxLength={120} autoComplete="off" className={CV3.input} />
          </label>
          <label className="flex flex-col gap-1 text-walnut">
            {t("cd.p.f.phone")}
            <input name="phone" type="tel" maxLength={40} autoComplete="off" className={CV3.input} />
          </label>
          <label className="flex flex-col gap-1 text-walnut">
            {t("cd.p.f.address")}
            <textarea name="address" required maxLength={400} rows={3} autoComplete="off" className={`${CV3.input} py-3`} />
          </label>
          <SubmitButton busy="send" className={`${CV3.btn} self-start`}>
            {t("cd.p.go")}
          </SubmitButton>
          {free ? null : <p className={SMALL}>{t("cd.p.what")}</p>}
          <p className={SMALL}>{t(free ? "cd.p.free" : "cd.p.pays")}</p>
        </ActionForm>
      )}
    </CenterShell>
  );
}
