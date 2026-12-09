import type { Metadata } from "next";
import Link from "next/link";
import { getDemoOrderStore } from "@/app/api/checkout/orders";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { B2B_KZT_PER_STORY } from "@/lib/payments";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { CheckoutForm } from "./CheckoutForm";
import { ContinueRecording } from "./ContinueRecording";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { EXTRA_OPTIONS, formatKzt, PLANS, planOfOrder, SOON_EXTRAS } from "@/lib/payments/plans";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · выбор книги", robots: { index: false, follow: false } };

// /checkout/<token> — выбор «цифра / печать» по ценам финмодели и допов → «оплачено (демо)».
export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { token } = await params;
  // #488: оплату начали из интервью (стена после «Корней», флаг book_assembler) — после оплаты сразу назад к записи
  const fromRecord = (await searchParams).from === "record";
  const recordHref = fromRecord ? `/record/${token}` : undefined;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;

  // #556: с хорошим голосом нажатие «Продолжить запись» заранее разблокирует звук для первого вопроса
  const voice = flag("question_voice", { familyId: view.family.id, labs: view.family.labs ?? null });
  const paid = await getDemoOrderStore().latestPaid(view.family.id);
  const paidPlan = paid ? planOfOrder(paid) : undefined;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">Книга семьи · 우리 이야기</p>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">Какой будет ваша книга?</h1>
        <p className="text-ink-soft">{view.family.name}</p>
      </div>

      <p role="note" className={cardCls("deep", "md", "text-ink-soft", "border-gold/50")}>
        <strong className="text-ink">Это демонстрация оплаты.</strong> Деньги не списываются, данные карты не нужны — после
        нажатия заказ сразу будет отмечен «оплачено (демо)».
      </p>

      {paid && (
        <section className={cardCls("paper", "md", "flex flex-col gap-3", "border-jade/40")}>
          <p className="font-serif text-xl">
            Оплачено (демо) ✓ · {paidPlan?.fullTitle ?? "книга"} · {formatKzt(paid.amount_kzt)}
          </p>
          {recordHref && (
            <ContinueRecording
              href={recordHref}
              voice={voice}
              className={buttonCls("primary", "lg", `button w-full ${MAIN}`)}
            />
          )}
          <Link
            href={`/extras/${token}`}
            className={
              recordHref
                ? buttonCls("secondary", "md", "w-full")
                : buttonCls("secondary", "lg", "button w-full", "border-jade/60")
            }
          >
            К допам →
          </Link>
        </section>
      )}

      <CheckoutForm token={token} plans={PLANS} extras={EXTRA_OPTIONS} soon={SOON_EXTRAS} {...(recordHref ? { recordHref, voice } : {})} />

      <p className="border-t border-line pt-5 text-sm text-muted">
        Для Алматинского корейского национального центра: {formatKzt(B2B_KZT_PER_STORY)} за записанную историю старейшины.
      </p>
    </main>
  );
}
