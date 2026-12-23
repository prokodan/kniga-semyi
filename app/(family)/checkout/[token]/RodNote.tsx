// Р6б (флаг rod_discount, docs/v3/ROD.md §11): скидка и зачёт Рода словами — экран оплаты, «Тариф и покупки», язык, аудиокнига.
// Почему скидки нет, не пишем никогда: причина может говорить о чужой семье (lib/payments/rod/view.ts её и не отдаёт).
import { intlLocale } from "@/app/account/_lib/labels";
import { cardCls } from "@/components/ui/Card";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import type { Locale } from "@/lib/i18n/locales";
import type { T } from "@/lib/i18n/translate";
import { formatKzt } from "@/lib/payments/plans";
import { CREDIT_CONFIRM_MS, ROD_LIMIT } from "@/lib/payments/rod/rules";
import type { RodCreditNote, RodView } from "@/lib/payments/rod/view";

const DAY = 86_400_000;
const day = (iso: string, locale: Locale) => new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "Asia/Almaty", day: "numeric", month: "long" }).format(new Date(iso));

export function RodNote({ rod, t, locale, v3, only = "all" }: { rod: RodView | null; t: T; locale: Locale; v3: boolean; /** credit — экраны допов: о скидке на книгу там не говорим */ only?: "all" | "credit" }) {
  if (!rod) return null;
  const book = only === "all" && (rod.rod || rod.waiting !== null);
  if (!book && !rod.note) return null;
  const strong = v3 ? "text-walnut" : "text-ink";
  return (
    <>
      {book ? (
        <div role="note" data-testid="rod-discount" data-state={rod.rod ? "on" : "waiting"} className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink-soft", "border-gold/50")}>
          {rod.rod ? (
            <>
              <strong className={strong}>{t("pay.rod.on", { pct: rod.rod.pct })}</strong>
              <p>{t("pay.rod.onNote")}</p>
            </>
          ) : (
            <>
              <p className={strong}>{t("pay.rod.waiting", { pct: rod.waiting! })}</p>
              <p>{t("pay.rod.waitingNote", { days: CREDIT_CONFIRM_MS / DAY, limit: ROD_LIMIT })}</p>
            </>
          )}
        </div>
      ) : null}
      {rod.note ? (
        <div role="note" data-testid="rod-credit" data-state={rod.note.kind} className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink-soft", "border-gold/50")}>
          <strong className={strong}>{t("pay.rod.creditTitle", { price: formatKzt(rod.note.kzt) })}</strong>
          <p>{creditText(rod.note, t, locale)}</p>
        </div>
      ) : null}
    </>
  );
}

function creditText(n: RodCreditNote, t: T, locale: Locale): string {
  if (n.kind === "frozen") return t("pay.rod.creditFrozen");
  if (n.kind === "busy") return t("pay.rod.creditBusy");
  const when = n.date ? t(n.kind === "pending" ? "pay.rod.creditFrom" : "pay.rod.creditUntil", { date: day(n.date, locale) }) : null;
  return [when, t("pay.rod.creditUse")].filter(Boolean).join(" ");
}

/** Строка «Зачёт Рода −…» над ценой допа и «платить нечего», когда зачёт покрыл всё. */
export function RodCreditLine({ creditKzt, kzt, t }: { creditKzt: number; kzt: number; t: T }) {
  if (creditKzt <= 0) return null;
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="flex items-baseline justify-between gap-3" data-testid="rod-credit-line">
        <span className="text-ink-soft">{t("pay.rod.credit")}</span>
        <span className="whitespace-nowrap text-jade">−{formatKzt(creditKzt)}</span>
      </p>
      {kzt === 0 ? <p className="text-ink-soft">{t("pay.rod.free")}</p> : null}
    </div>
  );
}
