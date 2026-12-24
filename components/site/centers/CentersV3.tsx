// Д2c (флаг design_v3): /centers по макету docs/design/v3/source/Centers.html. Тексты, зависящие от продукта, — copy.ts.
// Ц3 (флаг centers_v1): connect — слова «Подключить центр» и «Войти»; с ними это главные кнопки, а прежние — ссылками ниже.
// Все действия прежней страницы на месте (общая шапка сайта, «Связаться с нами», разделы и документы в подвале).
import Link from "next/link";
import type { ReactNode } from "react";
import { Accent, buttonCls, Card, SectionHeading, SiteFooterV3, SiteHeaderV3 } from "@/components/ui/v3";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";
import { centerCopy, type CenterFacts } from "./copy";
import styles from "./centers.module.css";
import { Shelf } from "./Shelf";

/** Кнопки центра: слова на языке читателя, адреса здесь. */
export interface ConnectWords {
  start: string;
  login: string;
  hint: string;
}

const QUIET = "inline-flex min-h-12 items-center text-body-v3 text-on-dark underline underline-offset-4";
const WRAP = "mx-auto max-w-v3 px-4 py-16 sm:px-8 lg:py-28";

function Rise({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.rise} ${className}`}>{children}</div>;
}

export function CentersV3({ facts, showLogin, connect }: { facts: CenterFacts; showLogin: boolean; connect?: ConnectWords }) {
  const copy = centerCopy(facts);
  return (
    <div data-testid="centers-v3" className="bg-walnut-deep text-paper">
      <SiteHeaderV3 loginHref={showLogin ? "/login" : null} current="/centers" extra={connect ? { href: "/centers/start", label: "cs.connect" } : { href: "#contact", label: "v3.centers.discuss" }} />
      <main className="overflow-hidden">
        <section className="relative mx-auto flex max-w-v3 flex-col gap-10 px-4 pt-8 pb-14 sm:px-8 lg:flex-row lg:items-center lg:gap-16 lg:pt-16 lg:pb-28">
          <div aria-hidden="true" className={`pointer-events-none absolute -top-10 -left-24 aspect-square w-3/5 rounded-full ${styles.glow}`} />
          <div className="relative flex min-w-0 flex-col gap-6 lg:flex-1">
            <SectionHeading
              level="h1"
              tone="dark"
              eyebrow="Для национальных центров и общин"
              title={
                <>
                  Живой архив голосов <Accent tone="dark">вашей общины</Accent>
                </>
              }
              lead="Старшие записывают истории дома или прямо в центре. Семьи получают книги, а из записей на киоске центр — только с согласия семей — собирает архив, который можно показать в фойе."
            />
            {connect && (
              <div className="flex flex-col gap-3" data-testid="centers-connect">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link href="/centers/start" className={buttonCls("primary", "lg", "dark")}>
                    {connect.start}
                  </Link>
                  <Link href="/center" className={buttonCls("secondary", "lg", "dark")}>
                    {connect.login}
                  </Link>
                </div>
                <p className="max-w-prose text-body-v3 text-on-dark">{connect.hint}</p>
              </div>
            )}
            <div className={connect ? "flex flex-wrap gap-x-6" : "flex flex-col gap-3 sm:flex-row sm:flex-wrap"}>
              <a href="#contact" className={connect ? QUIET : buttonCls("primary", "lg", "dark")}>
                Обсудить подключение
              </a>
              <a href="#how" className={connect ? QUIET : buttonCls("secondary", "lg", "dark")}>
                Как это устроено
              </a>
            </div>
            <p className="text-sm text-on-dark-muted">Первый партнёр — Алматинский корейский национальный центр (АКНЦ).</p>
          </div>
          <div className="relative min-w-0 lg:flex-1">
            <Shelf label={copy.shelfLabel} caption={copy.shelfCaption} />
          </div>
        </section>

        <section id="how" aria-labelledby="gets" className="bg-linen text-walnut">
          <div className={WRAP}>
            <Rise>
              <SectionHeading id="gets" title="Что получает центр" />
            </Rise>
            <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {copy.gets.map((c) => (
                <Card as="li" key={c.title} className={`flex flex-col gap-3 ${styles.rise}`}>
                  <h3 className="font-display text-3xl leading-tight font-bold">{c.title}</h3>
                  <p className="text-body-v3 text-ink-soft">{c.text}</p>
                </Card>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="steps" className={WRAP}>
          <Rise>
            <SectionHeading id="steps" tone="dark" title="Запуск за три шага" />
          </Rise>
          <ol className="mt-9 grid gap-6 md:grid-cols-3">
            {copy.steps.map((s, i) => (
              <li key={s.title} className={`border-t-2 border-copper-light pt-5 ${styles.rise}`}>
                <span aria-hidden="true" className="font-display text-6xl leading-none font-semibold text-copper-light">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
                <p className="mt-1 text-body-v3 text-on-dark">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="bg-walnut text-center">
          <div className={`${WRAP} flex flex-col items-center gap-6`}>
            <Rise className="flex justify-center">
              <SectionHeading
                id="contact-title"
                tone="dark"
                className="items-center"
                title="Соберём голоса вашей общины вместе"
                lead="Напишите — покажем киоск и кабинет на примере АКНЦ."
              />
            </Rise>
            <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
              <a href={`mailto:${SUPPORT_EMAIL}`} className={buttonCls("primary", "lg", "dark", "w-full sm:w-auto")}>
                {SUPPORT_EMAIL}
              </a>
              <Link href="/contacts" className={buttonCls("secondary", "lg", "dark", "w-full sm:w-auto")}>
                Связаться с нами
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooterV3 />
      <p className="mx-auto max-w-v3 px-4 pb-8 text-sm text-on-dark-muted sm:px-8">Документы пока в черновиках — ждут юриста.</p>
    </div>
  );
}
