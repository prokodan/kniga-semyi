// S2е (флаг landing_v3): главная. Тексты — тёплые, на «вы»; бренд «Книга семьи»; без корейской привязки в главном
// сообщении (корё-сарам — один из примеров), без имён реальных семей (только демо-книга).
// Только серверные компоненты и CSS: клиентского JS нет, картинок нет — быстрый первый экран на мобильном интернете.
import Link from "next/link";
import { cardCls, buttonCls, MAIN } from "@/components/ui";
import { formatKzt } from "@/lib/payments/plans";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import { Faq, faqJsonLd, type FaqItem } from "./Faq";

/** Вопросы и ответы главной на языке интерфейса (I1): те же 6 пар, что и раньше. */
export function faqItems(t: T): FaqItem[] {
  return ([1, 2, 3, 4, 5, 6] as const).map((n) => ({ q: t(`home.faq.${n}.q`), a: t(`home.faq.${n}.a`) }));
}

interface Props {
  /** Ссылка «Послушать пример» (публичная страница голоса демо-книги) — нет ссылки, нет кнопки */
  demoListen: string | null;
  /** Цена «от», ₸ — из каталога; null — блок цен без цифры */
  fromKzt: number | null;
}

export async function Landing({ demoListen, fromKzt }: Props) {
  const { t } = await getT();
  const faq = faqItems(t);
  const steps = ([1, 2, 3] as const).map((n) => ({ n: String(n), title: t(`home.how.${n}.title`), text: t(`home.how.${n}.text`) }));
  const who = ([1, 2, 3, 4] as const).map((n) => t(`home.who.${n}`));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(faq) }} />
      <section className="flex flex-col gap-5 pt-4">
        <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{t("brand")}</h1>
        <p className="font-serif text-2xl leading-snug text-ink">{t("home.tagline")}</p>
        <p className="text-elder text-ink-soft">
          {t("home.lead")}
        </p>
        <Link href="/start" className={buttonCls("primary", "lg", `${MAIN} w-full sm:w-fit`)}>
          {t("home.cta")}
        </Link>
        <p className="text-sm text-muted">{t("home.noSignup")}</p>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-4">
        <h2 id="how" className="font-serif text-3xl">
          {t("home.how.title")}
        </h2>
        <ol className="flex flex-col gap-3">
          {steps.map((s) => (
            <li key={s.n} className={cardCls("paper", "md", "site-rise flex gap-4")}>
              <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-seal font-serif text-xl text-paper">
                {s.n}
              </span>
              <div>
                <h3 className="font-serif text-xl">{s.title}</h3>
                <p className="text-ink-soft">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="voice" className={cardCls("deep", "lg", "site-rise flex flex-col gap-3")}>
        <h2 id="voice" className="font-serif text-3xl">
          {t("home.voice.title")}
        </h2>
        <p className="text-ink-soft">
          {t("home.voice.text")}
        </p>
        {demoListen ? (
          <>
            <Link href={demoListen} className={buttonCls("secondary", "lg", "w-full sm:w-fit")} data-testid="demo-listen">
              {t("home.voice.listen")}
            </Link>
            <p className="text-sm text-muted">{t("home.voice.demoNote")}</p>
          </>
        ) : (
          <p className="text-sm text-muted">{t("home.voice.soon")}</p>
        )}
      </section>

      <section aria-labelledby="who" className="flex flex-col gap-4">
        <h2 id="who" className="font-serif text-3xl">
          {t("home.who.title")}
        </h2>
        <ul className="flex flex-col gap-2">
          {who.map((w) => (
            <li key={w} className="site-rise flex gap-3 text-ink-soft">
              <span aria-hidden="true" className="mt-3 size-2 shrink-0 rounded-full bg-jade" />
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="price" className={cardCls("paper", "lg", "site-rise flex flex-col gap-3")}>
        <h2 id="price" className="font-serif text-3xl">
          {t("home.price.title")}
        </h2>
        <p className="text-ink-soft">
          {fromKzt ? t("home.price.from", { price: formatKzt(fromKzt) }) : t("home.price.noFrom")} {t("home.price.rest")}
        </p>
        <Link href="/pricing" className={buttonCls("secondary", "md", "w-full sm:w-fit")}>
          {t("home.price.link")}
        </Link>
      </section>

      <section aria-labelledby="faq" className="flex flex-col gap-4">
        <h2 id="faq" className="font-serif text-3xl">
          {t("home.faq.title")}
        </h2>
        <Faq items={faq} />
      </section>

      <section className="site-rise flex flex-col gap-4 pb-4">
        <h2 className="font-serif text-3xl">{t("home.final.title")}</h2>
        <p className="text-ink-soft">{t("home.final.text")}</p>
        <Link href="/start" className={buttonCls("primary", "lg", "w-full sm:w-fit")}>
          {t("home.final.cta")}
        </Link>
      </section>
    </>
  );
}
