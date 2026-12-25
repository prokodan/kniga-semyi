// Д2a (#1196, флаг design_v3): главная v3 «Голос в доме» — макет docs/design/v3/source/Home.html (скриншоты screens/home-*.jpg).
// Разделы: первый экран (цитата на трёх языках по кругу + живая волна), «Как история становится книгой» (сцена 9 с, шаги
// подсвечиваются синхронно), «Языки и культуры» (только реестр языков, #1197), «Что внутри книги», приватность, «Цены» и
// «Для центров», вопросы и ответы (как на прежней главной — и JSON-LD для поиска), финальный призыв, подвал.
//
// Правила v3 (README §0): ни одна кнопка и ссылка прежней главной не пропадает — те же адреса, подписи и data-testid
// (опись e2e/ui-inventory); тексты — только факты продукта, цифры — только из кода (цена — каталог, номер главы — блоки карты).
// Серверный компонент: клиентский JS только у шапки, подвала и чипов (готовые компоненты components/ui/v3).
// Движение — CSS-модуль HomeV3.module.css (transform / opacity / filter, prefers-reduced-motion выключает всё).
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PauseOffscreen } from "./PauseOffscreen";
import { Accent, buttonCls, ButtonLink, cardCls, Eyebrow, LangStatusChip, SectionHeading, SiteFooterV3, SiteHeaderV3 } from "@/components/ui/v3";
import { flag } from "@/lib/flags";
import type { FlagName } from "@/lib/flags/registry";
import { formatKzt } from "@/lib/payments/plans";
import { getT } from "@/lib/i18n/server";
import { makeT, type Key } from "@/lib/i18n/translate";
import { faqJsonLd } from "../Faq";
import { faqItems } from "../Landing";
import { HERO_QUOTES, HOW_SAMPLE, langRows, spokenNames } from "./home-v3";
import s from "./HomeV3.module.css";

const STEPS = [1, 2, 3] as const;
const CULTURE = [1, 2, 3, 4] as const;
const INSIDE = [1, 2, 3, 4] as const;

// Задержки полос волны (как в макете) — чтобы полосы дышали вразнобой
const HERO_BARS = [0, -0.2, -0.5, -0.1, -0.7, -0.35, -0.9, -0.15, -0.6, -0.45, -0.8, -0.25, -0.55, -0.05];
const STAGE_BARS = [0, -0.3, -0.6, -0.15, -0.8, -0.45, -0.9, -0.2, -0.7, -0.35];

const WRAP = "mx-auto w-full max-w-v3 px-4 sm:px-8";
const SECTION_Y = "py-16 sm:py-24";
const LINK_DARK = "inline-flex min-h-12 items-center gap-2 text-body-v3 font-semibold text-copper-light underline-offset-4 hover:underline";

interface Props {
  /** «Послушать пример» — страница голоса демо-книги (как на прежней главной); нет — пояснение «скоро» */
  demoListen: string | null;
  /** Самая низкая цена книги из каталога, ₸; null — строка цены без цифры */
  bookFromKzt: number | null;
  /** «Войти» в шапке — только при accounts_v1 */
  loginHref: string | null;
  /** Шифрование файлов семьи действует (files_enc + ключи) — только тогда карточка «Шифрование ключом семьи» */
  encrypted: boolean;
  /** Ц3 (флаг centers_v1): блок центров ведёт к «Подключить центр» и «Войти»; без флага — прежний блок со ссылкой */
  connect?: boolean;
}

function Bars({ delays, tone }: { delays: readonly number[]; tone: "hero" | "stage" }) {
  return (
    <>
      {delays.map((d, i) => (
        <span
          key={i}
          className={`${s.bar} ${tone === "hero" && i >= 10 ? "bg-on-dark-muted/40" : "bg-copper-light"}`}
          style={{ animationDelay: `${d}s` }}
        />
      ))}
    </>
  );
}

/** QR-знак разворота — рисунок, не настоящий код. */
function QrMark({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 21 21" role="img" aria-label={label}>
      <rect width="21" height="21" className="fill-paper" />
      <path
        className="fill-walnut"
        d="M1 1h7v7H1zM13 1h7v7h-7zM1 13h7v7H1zM3 3v3h3V3zM15 3v3h3V3zM3 15v3h3v-3zM10 1h2v2h-2zM10 5h2v4h-2zM9 10h3v2H9zM13 10h2v2h-2zM17 10h3v3h-3zM13 13h3v3h-3zM17 15h3v5h-3zM10 15h2v5h-2zM13 18h3v2h-3z"
      />
    </svg>
  );
}

function DarkCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className={cardCls("dark-outline", "md", `${s.reveal} flex flex-col gap-3`)}>
      <h3 className="font-display text-2xl font-bold text-paper">{title}</h3>
      <p className="text-body-v3 text-on-dark">{children}</p>
    </li>
  );
}

export async function HomeV3({ demoListen, bookFromKzt, loginHref, encrypted, connect = false }: Props) {
  const { t, locale } = await getT();
  const faq = faqItems(t);
  const on = (name: FlagName) => flag(name);
  const rows = langRows(on);
  const spoken = spokenNames(on);
  const privacy: { title: Key; text: Key }[] = [
    ...(encrypted ? [{ title: "v3home.privacy.enc.title", text: "v3home.privacy.enc.text" } as const] : []),
    { title: "v3home.privacy.link.title", text: "v3home.privacy.link.text" },
    { title: "v3home.privacy.consent.title", text: "v3home.privacy.consent.text" },
  ];

  return (
    <div data-testid="home-v3" className="bg-walnut-deep text-paper">
      <PauseOffscreen />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(faq) }} />
      <SiteHeaderV3 loginHref={loginHref} />

      <main>
        {/* ── Первый экран ── */}
        <section data-motion-area="on" aria-labelledby="hero-title" className="relative overflow-hidden">
          <div aria-hidden="true" className={s.glow} />
          <div className={`${WRAP} relative grid items-center gap-10 pt-8 pb-16 sm:pt-12 sm:pb-24 lg:grid-cols-2 lg:gap-16`}>
            <div className="flex min-w-0 flex-col gap-6">
              <SectionHeading
                level="h1"
                tone="dark"
                id="hero-title"
                eyebrow={t("v3home.hero.eyebrow")}
                title={
                  <>
                    {t("v3home.hero.title")} <Accent tone="dark">{t("v3home.hero.accent")}</Accent>
                  </>
                }
                lead={t("v3home.hero.lead")}
              />
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/start" size="lg" tone="dark" className="w-full sm:w-auto">
                  {t("home.cta")}
                </ButtonLink>
                <ButtonLink href="#how" variant="secondary" size="lg" tone="dark" className="w-full sm:w-auto">
                  {t("v3home.hero.how")}
                </ButtonLink>
              </div>
              <p className="text-body-v3 text-on-dark-muted">{t("home.noSignup")}</p>
              <p className="text-body-v3 text-on-dark-muted">
                {t("v3home.hero.spoken")}{" "}
                {spoken.map((l, i) => (
                  <span key={l.code}>
                    {i > 0 && " · "}
                    <span lang={l.lang}>{l.name}</span>
                  </span>
                ))}
              </p>
            </div>

            <figure aria-label={t("v3home.hero.quotes")} className="min-w-0 rounded-card-v3 border border-line-dark bg-walnut p-6 shadow-card sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="text-body-v3 text-on-dark-muted">{t("v3home.hero.telling")}</span>
                <span className="text-eyebrow font-semibold uppercase text-copper-light">
                  <span aria-hidden="true">● </span>
                  {t("v3home.hero.rec")}
                </span>
              </div>
              <div aria-hidden="true" className={`${s.wave} mt-4 mb-6 h-16`}>
                <Bars delays={HERO_BARS} tone="hero" />
              </div>
              <div className={s.quotes}>
                {HERO_QUOTES.map((q) => (
                  <blockquote key={q.lang} className={`${s.quote} flex flex-col gap-2`}>
                    <p className="text-eyebrow font-semibold uppercase text-on-dark-muted">
                      {t(q.kind === "book" ? "v3home.hero.book" : "v3home.hero.story")} · <span lang={q.lang}>{q.name}</span>
                    </p>
                    <p lang={q.lang} className={q.lang === "ko" ? "font-serif text-2xl leading-normal" : "font-display text-3xl leading-tight font-semibold"}>
                      {q.text}
                    </p>
                  </blockquote>
                ))}
              </div>
            </figure>
          </div>
        </section>

        {/* ── Как история становится книгой ── */}
        <section id="how" data-motion-area="on" aria-labelledby="how-title" className={`scroll-mt-4 border-t border-line-dark ${SECTION_Y}`}>
          <div className={`${WRAP} flex flex-col gap-10`}>
            <SectionHeading
              tone="dark"
              id="how-title"
              className={s.reveal}
              eyebrow={t("v3home.how.eyebrow")}
              title={t("v3home.how.title")}
              lead={t("v3home.how.lead")}
            />
            <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
              {/* Сцена — иллюстрация того, что описывают шаги справа; для чтения с экрана хватает шагов */}
              <div aria-hidden="true" className={`${s.stage} rounded-card-v3 border border-line-dark bg-walnut`}>
                <div className={`${s.scene} ${s.scene1} gap-6`}>
                  <div className={`${s.wave} ${s.sceneWave}`}>
                    <Bars delays={STAGE_BARS} tone="stage" />
                  </div>
                  <p className="text-base text-on-dark-muted">{t("v3home.how.question", { q: HOW_SAMPLE.question[locale] ?? HOW_SAMPLE.question.ru })}</p>
                </div>
                <div className={`${s.scene} ${s.scene2}`}>
                  <p lang="ru" className={`${s.words} font-display text-3xl leading-snug font-semibold sm:text-4xl`}>
                    {HOW_SAMPLE.words.map((w, i) => (
                      <span
                        key={i}
                        className={`${s.word} ${i === HOW_SAMPLE.words.length - 1 ? "text-copper-pale" : ""}`}
                        style={{ animationDelay: `${(i * 0.12).toFixed(2)}s` }}
                      >
                        {w}
                      </span>
                    ))}
                  </p>
                </div>
                <div className={s.spreadScene}>
                  <div lang="ru" className={`${s.page} ${s.pageLeft} bg-paper text-walnut`}>
                    <span className={`${s.pageKicker} text-seal`}>{makeT("ru")("v3home.how.chapter", { n: String(HOW_SAMPLE.chapterNo), block: HOW_SAMPLE.blockRu })}</span>
                    <span className={`${s.pageTitle} font-display font-bold`}>{HOW_SAMPLE.titleRu}</span>
                    <span className={`${s.pageText} font-display text-ink-soft`}>{HOW_SAMPLE.textRu}</span>
                  </div>
                  <div lang="ko" className={`${s.page} ${s.pageRight} bg-linen text-walnut`}>
                    <span className={`${s.pageKicker} text-jade`}>
                      제{HOW_SAMPLE.chapterNo}장 · {HOW_SAMPLE.blockKo}
                    </span>
                    <span className={`${s.pageTitle} font-serif`}>{HOW_SAMPLE.titleKo}</span>
                    <span className={`${s.pageText} font-serif text-ink-soft`}>{HOW_SAMPLE.textKo}</span>
                    <span className={`${s.qr} text-muted`}>
                      <QrMark label={t("v3home.how.voice")} />
                      <span lang="ru">{t("v3home.how.voice")}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-8">
                <ol className="flex flex-col gap-4">
                  {STEPS.map((n) => (
                    <li key={n} className={s.step}>
                      <span aria-hidden="true" className={`${s.stepMark} bg-copper-light`} />
                      <h3 className="font-display text-3xl font-bold text-paper">{t(`v3home.how.${n}.title`)}</h3>
                      <p className="mt-1 text-body-v3 text-on-dark">{t(`v3home.how.${n}.text`)}</p>
                    </li>
                  ))}
                </ol>
                {demoListen ? (
                  <div className="flex flex-col gap-2">
                    <ButtonLink href={demoListen} variant="secondary" tone="dark" className="w-full sm:w-fit" data-testid="demo-listen">
                      {t("home.voice.listen")}
                    </ButtonLink>
                    <p className="text-body-v3 text-on-dark-muted">{t("home.voice.demoNote")}</p>
                  </div>
                ) : (
                  <p className="text-body-v3 text-on-dark-muted">{t("home.voice.soon")}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── Языки и культуры: строки и статусы — только из реестра языков ── */}
        <section id="langs" aria-labelledby="languages-title" className={`scroll-mt-4 bg-linen text-walnut ${SECTION_Y}`}>
          <div className={`${WRAP} flex flex-col gap-10`}>
            <SectionHeading
              id="languages-title"
              className={s.reveal}
              eyebrow={t("v3home.langs.eyebrow")}
              title={t("v3home.langs.title")}
              lead={t("v3home.langs.lead")}
            />
            <ul aria-label={t("v3home.langs.table")} className={cardCls("light", "none", `${s.reveal} divide-y divide-line`)}>
              {rows.map((r) => (
                <li key={r.code} data-lang={r.code} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-6">
                  <span lang={r.lang} className="font-display text-2xl font-bold">
                    {r.name}
                  </span>
                  <span className="flex flex-wrap gap-2">
                    {r.chips.map((c) => (
                      <LangStatusChip key={c.part} part={c.part} status={c.status} />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CULTURE.map((n) => (
                <li key={n} className={cardCls("light", "md", `${s.reveal} flex flex-col gap-3`)}>
                  <h3 className="font-display text-2xl font-bold">{t(`v3home.langs.${n}.title`)}</h3>
                  <p className="text-body-v3 text-ink-soft">{t(`v3home.langs.${n}.text`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Что внутри книги ── */}
        <section aria-labelledby="inside-title" className={`bg-paper text-walnut ${SECTION_Y}`}>
          <div className={`${WRAP} grid items-center gap-10 md:grid-cols-2 lg:gap-16`}>
            <div className={`${s.photo} ${s.reveal} mx-auto w-full max-w-md rounded-card-v3 bg-linen`}>
              <Image src="/brand/book-blank.jpg" alt={t("v3home.book.photo")} fill sizes="(min-width: 768px) 28rem, 100vw" className="object-cover" />
              <div aria-hidden="true" className={`${s.cover} text-walnut`}>
                <Image src="/brand/kniga-semyi-emblem.svg" alt="" width={96} height={96} unoptimized className={s.coverEmblem} />
                <span className={`${s.coverTitle} font-display font-bold`}>{t("v3home.book.cover")}</span>
                <span className={`${s.coverSub} font-display font-medium italic text-muted`}>{t("brand")}</span>
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-8">
              <SectionHeading id="inside-title" eyebrow={t("v3home.book.eyebrow")} title={t("v3home.book.title")} />
              <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {INSIDE.map((n) => (
                  <li key={n} className="flex flex-col gap-1 border-t border-line pt-4">
                    <h3 className="text-body-v3 font-semibold">{t(`v3home.book.${n}.title`)}</h3>
                    <p className="text-body-v3 text-ink-soft">{t(`v3home.book.${n}.text`)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Приватность ── */}
        <section aria-labelledby="privacy-title" className={SECTION_Y}>
          <div className={`${WRAP} flex flex-col gap-10`}>
            <SectionHeading tone="dark" id="privacy-title" className={s.reveal} eyebrow={t("v3home.privacy.eyebrow")} title={t("v3home.privacy.title")} />
            <ul className={`grid gap-4 ${privacy.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
              {privacy.map((p) => (
                <DarkCard key={p.title} title={t(p.title)}>
                  {t(p.text)}
                </DarkCard>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Цены и центры ── */}
        <section aria-label={`${t("v3home.price.eyebrow")} · ${t("v3home.centers.eyebrow")}`} className="bg-walnut py-12 sm:py-16">
          <div className={`${WRAP} grid gap-4 md:grid-cols-2`}>
            <div className={cardCls("dark", "lg", `${s.reveal} flex flex-col gap-3`)}>
              <Eyebrow tone="dark">{t("v3home.price.eyebrow")}</Eyebrow>
              <h2 className="font-display text-3xl leading-tight font-bold sm:text-4xl" data-testid="home-v3-price">
                {bookFromKzt ? t("v3home.price.line", { price: formatKzt(bookFromKzt) }) : t("v3home.price.free")}
              </h2>
              <Link href="/pricing" className={LINK_DARK}>
                {t("home.price.link")} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className={cardCls("dark", "lg", `${s.reveal} flex flex-col gap-3`)}>
              <Eyebrow tone="dark">{t("v3home.centers.eyebrow")}</Eyebrow>
              <h2 className="font-display text-3xl leading-tight font-bold sm:text-4xl">{t(connect ? "cs.home.title" : "v3home.centers.title")}</h2>
              <p className="text-body-v3 text-on-dark">{t(connect ? "cs.home.text" : "v3home.centers.text")}</p>
              {connect && (
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap" data-testid="home-v3-centers">
                  <Link href="/centers/start" className={buttonCls("primary", "md", "dark")}>
                    {t("cs.connect")}
                  </Link>
                  <Link href="/center" className={buttonCls("secondary", "md", "dark")}>
                    {t("cs.login")}
                  </Link>
                </div>
              )}
              <Link href="/centers" className={LINK_DARK}>
                {t("v3home.centers.link")} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Вопросы и ответы — как на прежней главной (и JSON-LD FAQPage выше) ── */}
        <section aria-labelledby="faq-title" className={SECTION_Y}>
          <div className={`${WRAP} flex flex-col gap-8`}>
            <SectionHeading tone="dark" id="faq-title" className={s.reveal} title={t("home.faq.title")} />
            <div className="flex max-w-3xl flex-col divide-y divide-line-dark rounded-card-v3 border border-line-dark">
              {faq.map((f) => (
                <details key={f.q} className="group px-5 sm:px-6">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-body-v3 font-semibold text-paper [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden="true" className="inline-block text-copper-light group-open:rotate-45 motion-safe:transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 text-body-v3 text-on-dark">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Финальный призыв ── */}
        <section aria-labelledby="final-title" className={`border-t border-line-dark ${SECTION_Y}`}>
          <div className={`${WRAP} flex flex-col items-center gap-6 text-center`}>
            <h2 id="final-title" className={`${s.reveal} font-display text-display-2 font-bold`}>
              {t("v3home.final.title")}
            </h2>
            <p className="max-w-2xl text-lead text-on-dark">{t("home.final.text")}</p>
            <ButtonLink href="/start" size="lg" tone="dark" className="w-full sm:w-auto">
              {t("home.final.cta")}
            </ButtonLink>
          </div>
        </section>
      </main>

      <SiteFooterV3 />
    </div>
  );
}
