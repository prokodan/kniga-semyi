// 2А: карточка на странице книги сразу после оплаты — «Спасибо» и дополнения; банк ещё не ответил — «ждём подтверждения»,
// чтобы семья не платила второй раз. Вид — те же классы, что у «Книга создана» рядом (BookHubPage).
import Link from "next/link";
import type { T } from "@/lib/i18n/translate";
import { formatKzt } from "@/lib/payments/plans";
import type { PaidCardView } from "@/lib/payments/paid-card";

export function PaidCard({ token, view, t, cls }: { token: string; view: PaidCardView; t: T; cls: { card: string; title: string; soft: string; button: string } }) {
  const paid = view.state === "paid";
  return (
    <section role="status" data-testid="hub-paid" data-state={view.state} className={cls.card}>
      <h2 className={cls.title}>{t(paid ? "pay.hub.thanks" : "pay.hub.wait")}</h2>
      <p className={cls.soft}>
        {view.title} · {formatKzt(view.amountKzt)}
      </p>
      {paid && view.demo ? <p className={cls.soft}>{t("tale.extras.demo")}</p> : null}
      <p className={cls.soft}>{t(paid ? "pay.hub.moreNote" : "pay.hub.waitNote")}</p>
      {paid ? (
        <Link href={`/checkout/${token}/plan`} data-testid="hub-paid-more" className={cls.button}>
          {t("pay.hub.more")}
        </Link>
      ) : null}
    </section>
  );
}
