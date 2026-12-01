import type { Metadata } from "next";
import Link from "next/link";
import { getDemoOrderStore } from "@/app/api/checkout/orders";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { EXTRA_OPTIONS, formatKzt, planOfOrder, SOON_EXTRAS } from "@/lib/payments/plans";
import { LinkNotFound } from "../../_ui/LinkNotFound";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Книга семьи · допы", robots: { index: false, follow: false } };

const TALE = EXTRA_OPTIONS.find((e) => e.id === "tale");
const card = "flex flex-col gap-3 rounded-card bg-paper-deep p-5 shadow-card";
const cta = "button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark";

// /extras/<token> — после демо-оплаты: «оплачено (демо)», сказка для внуков (I8) и «скоро»-карточки.
export default async function ExtrasPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound />;

  const order = await getDemoOrderStore().latestPaid(view.family.id);
  const plan = order ? planOfOrder(order) : undefined;
  const withTale = order?.extras.includes("tale") ?? false;
  // #532: две сказки — две страницы (флаги little_story / tales_v2); без флагов — карточка сказки 1.0 как была
  const ctx = { familyId: view.family.id, labs: view.family.labs };
  const little = flag("little_story", ctx);
  const tale2 = flag("tales_v2", ctx);

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">Книга семьи · 우리 이야기</p>

      {order ? (
        <section className="flex flex-col gap-2 rounded-card border border-jade/40 bg-paper p-5">
          <p className="text-sm tracking-widest text-jade uppercase">Оплачено (демо) · 결제 완료 (데모)</p>
          <h1 className="font-serif text-3xl leading-tight">Спасибо! Книга заказана</h1>
          <p className="text-ink-soft">
            {plan?.fullTitle ?? "Книга"} · {formatKzt(order.amount_kzt)}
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

        {little ? (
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
        ) : null}
        {tale2 ? (
          <article className={card}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-serif text-2xl">Сказка 2.0</p>
              <span className="whitespace-nowrap text-jade">{formatKzt(TALE2_EXTRA_KZT)}</span>
            </div>
            <p className="text-ink-soft">Сказка с героями-зверятами и моралью, в которой угадывается путь рассказчика: 10 страниц, обложка.</p>
            <Link href={`/extras/${token}/tale2`} className={cta}>
              Подробнее о сказке
            </Link>
          </article>
        ) : null}

        {little ? null : (
          <article className="flex flex-col gap-3 rounded-card bg-paper-deep p-5 shadow-card">
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-serif text-2xl">Сказка для внуков</p>
                {TALE && <span className="whitespace-nowrap text-jade">{withTale ? "оплачено (демо)" : formatKzt(TALE.priceKzt)}</span>}
              </div>
              <p className="text-muted" lang="ko">
                손주를 위한 동화
              </p>
            </div>
            <p className="text-ink-soft">Добрая сказка по настоящим рассказам — с иллюстрациями в одном стиле.</p>
            {order ? (
              <Link
                href={`/extras/${token}/tale`}
                className="button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark"
              >
                {withTale ? "Открыть сказку" : "Создать сказку"}
              </Link>
            ) : (
              <p className="text-sm text-muted">Откроется после оплаты (демо).</p>
            )}
          </article>
        )}

        {SOON_EXTRAS.map((s) => (
          <article key={s.id} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-serif text-xl">{s.title}</p>
              <span className="whitespace-nowrap text-ink-soft">
                {formatKzt(s.priceKzt)}
                {s.per ?? ""}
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

      <Link href={`/f/${token}`} className="button flex items-center justify-center rounded-button border border-line px-6 py-3 text-ink">
        ← К книге семьи
      </Link>
    </main>
  );
}
