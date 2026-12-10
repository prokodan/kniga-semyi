import type { Metadata } from "next";
import Link from "next/link";
import { getDemoOrderStore } from "@/app/api/checkout/orders";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { formatKzt, planOfOrder, soonExtrasFor } from "@/lib/payments/plans";
import { loadPriceBook, paidBookView, paymentsV2, serverPayments, soonFrom } from "@/lib/payments/server";
import { getTaleView, type TaleView } from "@/lib/tale";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { TaleBuy } from "./TaleBuy";
import { toFamilyRegion } from "@/lib/regions/redirect";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · допы", robots: { index: false, follow: false } };

const card = "flex flex-col gap-3 rounded-card bg-paper-deep p-5 shadow-card";
const cta = "button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark";

// /extras/<token> — после демо-оплаты: «оплачено (демо)», сказка для внуков (I8) и «скоро»-карточки.
export default async function ExtrasPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ tale?: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/extras/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;

  // S1а (флаг payments_v2): «Оплачено» — из orders / entitlements, цены — из prices; без флага — demo_orders и константы
  const v2 = paymentsV2();
  const priceBook = v2 ? await loadPriceBook(serverPayments().store) : null;
  const legacyOrder = v2 ? null : await getDemoOrderStore().latestPaid(view.family.id);
  const order = v2
    ? await paidBookView(view.family.id)
    : legacyOrder && { title: planOfOrder(legacyOrder)?.fullTitle ?? "Книга", amountKzt: legacyOrder.amount_kzt };
  // #532: две сказки — две страницы («История для самых маленьких» — у всех, «Сказка» — флаг tales_v2)
  const ctx = { familyId: view.family.id, labs: view.family.labs, source: view.family.source };
  const tale2 = flagFor("tales_v2", ctx);
  const tale2Price = priceBook?.amounts["extra.tale2"] ?? TALE2_EXTRA_KZT;
  // D1: «Сказка» покупается здесь — «Оформить · 6 900 ₸»; после покупки плашка и «К сказке»
  // #825: древо и казахский уже в книге семьи — не предлагать их как «скоро» (чат 2C-7: древо у всех)
  const soon = priceBook ? soonFrom(priceBook, { tree: true, kk: flagFor("lang_kk", ctx) }) : soonExtrasFor({ tree: true, kk: flagFor("lang_kk", ctx) });
  const t2: TaleView | null =
    tale2 ? await getTaleView(view.family.id, "tale2").catch((e: unknown) => (console.warn(`[extras] сказка: ${e instanceof Error ? e.message : e}`), null)) : null;
  const t2Open = Boolean(t2?.access?.open);
  const t2Threshold = t2?.threshold ?? null;
  const justBought = t2Open && (await searchParams).tale === "ok";

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">Книга семьи · 우리 이야기</p>

      {justBought ? (
        <section role="status" data-testid="tale-bought" className="flex flex-col gap-3 rounded-2xl border border-jade bg-paper p-4">
          <p className="text-ink">
            <b className="font-semibold">Сказка оформлена (демо).</b> Её можно написать прямо сейчас.
          </p>
          <Link href={`/extras/${token}/tale2`} className={cta}>
            К сказке →
          </Link>
        </section>
      ) : null}

      {order ? (
        <section className="flex flex-col gap-2 rounded-card border border-jade/40 bg-paper p-5">
          <p className="text-sm tracking-widest text-jade uppercase">Оплачено (демо) · 결제 완료 (데모)</p>
          <h1 className="font-serif text-3xl leading-tight">Спасибо! Книга заказана</h1>
          <p className="text-ink-soft">
            {order.title} · {formatKzt(order.amountKzt)}
          </p>
          <p className="text-sm text-muted">Это демонстрация: деньги не списывались, данные карты не запрашивались.</p>
        </section>
      ) : (
        <section className="flex flex-col gap-3 rounded-card bg-paper-deep p-5">
          <h1 className="font-serif text-3xl leading-tight">Допы к книге</h1>
          <p className="text-ink-soft">Сначала выберите книгу — после оплаты (демо) здесь откроются допы.</p>
          <Link
            href={`/checkout/${token}`}
            className="button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark"
          >
            Выбрать книгу
          </Link>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl">Допы</h2>

        <article className={card}>
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-serif text-2xl">История для самых маленьких</p>
            <span className="whitespace-nowrap text-jade">подарок</span>
          </div>
          <p className="text-ink-soft">Наш подарок, когда книга записана целиком: настоящая история простыми словами, 4 страницы с картинками.</p>
          <Link href={`/extras/${token}/little-story`} className={cta}>
            Открыть подарок
          </Link>
        </article>
        {tale2 ? (
          <article id="tale" className={`${card} scroll-mt-4`}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-serif text-2xl">Сказка</p>
              <span className="whitespace-nowrap text-jade">{t2Open ? "оформлено" : formatKzt(tale2Price)}</span>
            </div>
            <p className="text-ink-soft">
              Детям от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль.
            </p>
            {t2Open ? (
              <Link href={`/extras/${token}/tale2`} className={cta}>
                Открыть сказку
              </Link>
            ) : (
              <>
                {t2 && t2Threshold?.open !== false ? <TaleBuy token={token} price={t2.access?.priceKzt ?? tale2Price} doneHref={`/extras/${token}?tale=ok`} /> : null}
                {t2Threshold && !t2Threshold.open ? (
                  <p className="text-ink-soft">
                    Оформить можно, когда в книге будет {t2Threshold.needStories} историй из {t2Threshold.needSections} разделов (сейчас — {t2Threshold.stories}).
                  </p>
                ) : null}
                <Link
                  href={`/extras/${token}/tale2`}
                  className="button flex min-h-12 items-center justify-center rounded-button border border-line px-6 py-3 text-ink"
                >
                  Подробнее о сказке
                </Link>
              </>
            )}
          </article>
        ) : null}

        {soon.map((s) => (
          <article key={s.id} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-serif text-xl">{s.title}</p>
              <span className="whitespace-nowrap text-ink-soft">
                {formatKzt(s.priceKzt)}
                {s.per ?? ""}
                {s.alt ? ` · ${formatKzt(s.alt.priceKzt)}${s.alt.per}` : ""}
              </span>
            </div>
            <p className="text-sm text-muted" lang="ko">
              {s.titleKo}
            </p>
            <p className="text-ink-soft">{s.note}</p>
            <span className="self-start rounded-button bg-paper-deep px-3 py-1 text-sm text-muted">скоро</span>
          </article>
        ))}
      </section>

      <Link href={`/f/${token}/tales`} className="button flex min-h-12 items-center justify-center rounded-button border border-line px-6 py-3 text-ink">
        ← Сказки и истории
      </Link>
      <Link href={`/f/${token}`} className="button flex items-center justify-center rounded-button border border-line px-6 py-3 text-ink">
        ← К книге семьи
      </Link>
    </main>
  );
}
