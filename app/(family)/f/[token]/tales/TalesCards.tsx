"use client";
// D1 (флаг book_nav): карточки «Сказки и истории» — стиль «Переплёт» (холст, артборды 1–2): шапка 56 px с «назад»,
// карточка радиус 16, тонкая линия, без тени. «Что внутри» раскрывается плавно (grid-template-rows 0fr → 1fr, 240 мс,
// стрелка поворачивается); prefers-reduced-motion — без анимации. Названия — сказочными шрифтами своих продуктов
// (история — Pangolin / Gaegu, сказка — Kurale / Gowun Batang), те же файлы, что в PDF.
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { TaleFontFaces, taleFontFamily } from "@/components/tale/TaleBase";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";
import { thresholdVars, type TaleThreshold } from "@/lib/tale/types";

export interface LittleCard {
  /** Подарок открыт (книга целиком / доп с книгой) или сказка 1.0 без флага little_story */
  open: boolean;
  /** История уже написана */
  ready: boolean;
  href: string;
  /** Разделов книги, где все обязательные темы рассказаны или пропущены; null — не знаем */
  sectionsDone: number | null;
  sectionsTotal: number;
  recordHref: string;
}

export interface Tale2Card {
  /** Сказка оформлена (демо-покупка) */
  open: boolean;
  price: number;
  threshold: TaleThreshold | null;
  href: string;
  /** #1901: оплачена вместе с книгой, материала пока мало */
  paid?: boolean;
  /** Карточка «Сказка» в допах — покупка только там */
  buyHref: string;
  /** Ф2 (флаг payments_v2): покупка — на экране «Тариф и покупки» */
  shop?: boolean;
}

const card = "overflow-hidden rounded-2xl border border-line bg-paper";
const primary =
  "flex min-h-12 items-center justify-center gap-2 rounded-button bg-seal px-6 py-3 text-lg font-semibold text-paper transition-transform duration-[120ms] active:scale-[.98] active:bg-seal-dark motion-reduce:transition-none";
const outline =
  "flex min-h-12 items-center justify-center rounded-button border border-line px-6 py-3 text-ink transition-transform duration-[120ms] active:scale-[.98] motion-reduce:transition-none";

function Lock() {
  const { t: tt } = useT();
  return (
    <span className="flex items-center gap-1 text-sm text-muted">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
      {tt("tale.cards.locked")}
    </span>
  );
}

const Badge = ({ children }: { children: ReactNode }) => <span className="rounded-full border border-jade px-3 py-0.5 text-sm text-jade">{children}</span>;

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

/** «Что внутри»: высота 0 → авто через grid-template-rows, 240 мс; стрелка поворачивается вместе. */
function Inside({ items }: { items: string[] }) {
  const { t: tt } = useT();
  const [open, setOpen] = useState(false);
  const id = useId();
  const motion = "duration-[240ms] ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none";
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-12 w-full items-center justify-between border-t border-line bg-paper-deep px-5 text-ink-soft"
      >
        {tt("tale.cards.inside")}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
          className={`transition-transform ${motion} ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div
        id={id}
        data-testid="tale-inside"
        data-open={open}
        aria-hidden={!open}
        className={`grid bg-paper-deep transition-[grid-template-rows,opacity] ${motion} ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">
          <ul className="list-disc px-5 pb-4 pl-10 text-sm leading-relaxed text-ink-soft">
            {items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

export function TalesCards({ familyName, hubHref, ko, little, tale2, readOnly = false }: { familyName: string; hubHref: string; ko: boolean; little: LittleCard; tale2: Tale2Card | null; readOnly?: boolean }) {
  const { t: tt } = useT();
  const pct = little.sectionsDone === null ? 0 : Math.round((little.sectionsDone / Math.max(little.sectionsTotal, 1)) * 100);
  const th = tale2?.threshold;
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <TaleFontFaces set="little" />
      <TaleFontFaces set="tale2" />
      <header className="flex h-14 items-center gap-2 border-b border-line px-4">
        <Link href={hubHref} aria-label={tt("tale.back.book")} className="flex h-11 w-11 items-center justify-center rounded-full text-ink">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </Link>
        <span className="truncate font-medium text-ink-soft">{tt("tale.cards.bookOf", { name: familyName })}</span>
      </header>

      <main data-testid="tales-page" className="mx-auto flex w-full max-w-xl flex-col gap-6 px-5 pt-6 pb-8">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm tracking-widest text-muted uppercase">{tt("tale.cards.forGrand")}</p>
          <h1 className="font-serif text-3xl leading-tight font-semibold">{tt("tale.cards.title")}</h1>
          <p lang="ko" className="text-lg text-muted" style={{ fontFamily: taleFontFamily("tale2", "ko") }}>
            동화와 이야기
          </p>
          <p className="mt-1 text-ink-soft">{tt("tale.cards.lead")}</p>
        </div>

        <article data-testid="card-little" className={card}>
          <div className="flex flex-col gap-2 px-5 pt-5 pb-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-jade">{tt("tale.cards.littleTag")}</span>
              {little.open ? little.ready ? <Badge>{tt("tale.cards.ready")}</Badge> : null : <Lock />}
            </div>
            <h2 className="text-3xl leading-tight" style={{ fontFamily: taleFontFamily("little", "ru") }}>
              {tt("tale.little.title")}
            </h2>
            {ko ? (
              <p lang="ko" className="text-xl leading-tight text-muted" style={{ fontFamily: taleFontFamily("little", "ko") }}>
                가장 어린 손주를 위한 이야기
              </p>
            ) : null}
            <p className="text-ink-soft">{tt("tale.cards.littleBlurb")}</p>
          </div>
          {little.open ? (
            <div className="px-5 pb-4">
              <Link href={little.href} className={primary}>
                {tt("tale.cards.openLittle")}
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2 px-5 pb-4">
              <p className="text-sm text-ink-soft">{tt("tale.cards.littleLocked")}</p>
              {little.sectionsDone !== null ? (
                <div className="flex items-center gap-3">
                  <div
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"
                    role="progressbar"
                    aria-label={tt("tale.cards.sections")}
                    aria-valuemin={0}
                    aria-valuemax={little.sectionsTotal}
                    aria-valuenow={little.sectionsDone}
                  >
                    <div className="h-full rounded-full bg-jade" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-sm whitespace-nowrap text-ink-soft">
                    {tt("tale.cards.sectionsOf", { done: little.sectionsDone, total: little.sectionsTotal })}
                  </span>
                </div>
              ) : null}
              {readOnly ? null : (
                <Link href={little.recordHref} className={`${outline} mt-1`}>
                  {tt("tale.cards.continue")}
                </Link>
              )}
            </div>
          )}
          <Inside
            items={[
              tt("tale.cards.little.i1"),
              tt("tale.cards.little.i2"),
              tt("tale.cards.little.i3"),
              tt("tale.cards.little.i4"),
            ]}
          />
        </article>

        {tale2 ? (
          <article data-testid="card-tale2" className={card}>
            <div className="flex flex-col gap-2 px-5 pt-5 pb-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-seal">{tt("tale.cards.tale2Tag", { price: formatKzt(tale2.price) })}</span>
                {tale2.open ? <Badge>{tt("tale.cards.done")}</Badge> : <Lock />}
              </div>
              <h2 className="text-4xl leading-tight" style={{ fontFamily: taleFontFamily("tale2", "ru") }}>
                {tt("tale.tale2.title")}
              </h2>
              {ko ? (
                <p lang="ko" className="text-lg text-muted" style={{ fontFamily: taleFontFamily("tale2", "ko") }}>
                  동화
                </p>
              ) : null}
              <p className="text-ink-soft">{tt("tale.cards.tale2Blurb")}</p>
            </div>
            {tale2.open ? (
              <div className="px-5 pb-4">
                <Link href={tale2.href} className={primary}>
                  {tt("tale.openTale")}
                </Link>
              </div>
            ) : readOnly ? (
              <p data-testid="tale-reader-none" className="px-5 pb-4 text-ink-soft">
                {tt("tale.reader.none")}
              </p>
            ) : tale2.paid && th ? (
              <p data-testid="tale-paid-later" className="px-5 pb-4 text-ink">
                {tt("tale.extras.paidLater")} {tt("api.tale.threshold", thresholdVars(th))}
              </p>
            ) : (
              <div className="flex flex-col gap-2 px-5 pb-4">
                <p className="text-sm text-ink-soft">
                  {th && !th.open
                    ? tt(tale2.shop ? "tale.cards.later.shop" : "tale.cards.later.extras", { need: th.needStories, sections: th.needSections, have: th.stories })
                    : tale2.shop
                      ? tt("tale.cards.now.shop", { shop: tt("plan.title") })
                      : tt("tale.cards.now.extras")}
                </p>
                <Link href={tale2.buyHref} className={primary}>
                  {tale2.shop ? tt("tale.cards.buy.shop") : tt("tale.cards.buy.extras")}
                  <Arrow />
                </Link>
              </div>
            )}
            <Inside
              items={[tt("tale.cards.tale2.i1"), tt("tale.cards.tale2.i2"), tt("tale.cards.tale2.i3"), tt("tale.cards.tale2.i4")]}
            />
          </article>
        ) : null}

        <p className="text-center text-sm text-ink-soft">{tt("tale.cards.footer")}</p>
      </main>
    </div>
  );
}
