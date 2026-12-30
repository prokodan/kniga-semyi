// Д3b (флаг design_v3): страница раздела книги v3 — «Глава 2 · Детство» (макет Product, средний телефон). То же содержимое и те
// же действия, что components/book/SectionPage.tsx: «← Оглавление», переключатель языка главы, текст главы, «Послушать главу»,
// рассказы и куски из других рассказов (на их страницах — правка имён и дат, как раньше), «Продолжить запись», «Следующая глава».
// По-новому: переключатель языка — в верхней строке, текст главы — Cormorant 22 px, «Слова нашей семьи» (подчёркнутое слово →
// пояснение), «Послушать главу» — плеер внизу экрана (тёмная плашка с медной кнопкой ▶, прилипает к низу, пока читаете).
// Получает модель и capabilities, в базу не ходит. data-testid, адреса и подписи — те же (спеки раздела и опись e2e/ui-inventory).
import Link from "next/link";
import { chapterVoiceIn } from "@/lib/i18n/tails"; // Ф2 (#1450): подпись голоса главы — на языке интерфейса
import { sectionEyebrow } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView, SectionView } from "@/lib/book/view/types";
import { byStoriesText, fragmentsLabel, storiesLabel } from "@/components/book/section-labels";
import { RU_TX, type TX } from "@/lib/i18n/ru-t";
import { ChapterProgress } from "../ChapterProgress";
import type { SectionAnyText, SectionFast } from "../SectionPage";
import { FragmentsList, StoriesList } from "../StoriesList";
import { ChapterLangProvider, ChapterLangTabs } from "./ChapterLang";
import { ChapterTextV3, type ChapterWordV3 } from "./ChapterTextV3";
import { BOOK_V3 } from "./classes";
import { Forward } from "../Forward";

export function SectionPageV3({
  view,
  section,
  caps,
  next,
  fast,
  words = [],
  any = null,
  extra,
  choose = null,
  tx = RU_TX,
  photo = null,
}: {
  view: BookView;
  section: SectionView;
  caps: BookCapabilities;
  next: SectionView | null;
  fast?: SectionFast | null;
  /** «Слова нашей семьи» этой главы (lib/book/build.ts chapterFamilyWords); пусто — без подчёркиваний */
  words?: ChapterWordV3[];
  /** Л2c (флаг book_any_lang): подписи на языке интерфейса; нет — как раньше */
  any?: SectionAnyText | null;
  /** Л2c: правка абзацев главы семьёй */
  extra?: React.ReactNode;
  /** П1 (steps_forward): «Выбрать книгу» — адрес экрана версий; нет — кнопки нет */
  choose?: string | null;
  /** Л9c: подписи на языке интерфейса (семья); без него — по-русски */
  tx?: TX;
  /** Ф1 (#2166, флаг book_photos_v1): фото главы — под заголовком, над текстом */
  photo?: React.ReactNode;
}) {
  const s = section;
  const hub = view.hrefs.hub ? `${view.hrefs.hub}#toc-${s.key}` : null;
  const nextHref = next ? view.hrefs.section(next.key) : null;
  const langs = s.chapter?.texts.map((x) => x.lang) ?? [];
  return (
    <ChapterLangProvider langs={langs}>
      <main data-testid="section-page" data-status={s.status} className={BOOK_V3.main}>
        {hub || langs.length > 1 ? (
          <nav aria-label={tx.t("listen.chapter")} className={BOOK_V3.topbar}>
            {hub ? (
              <Link href={hub} className={BOOK_V3.back}>
                {tx.t("ch.toc")}
              </Link>
            ) : (
              <span />
            )}
            <ChapterLangTabs />
          </nav>
        ) : null}

        <header className="flex flex-col gap-3">
          <p className={BOOK_V3.eyebrowSeal}>
            {any ? any.eyebrow : sectionEyebrow(s, view.locale)}
          </p>
          <h1 className={BOOK_V3.h1} lang={s.titleLang}>
            {s.ru}
            {s.second ? (
              <span lang={s.secondLang ?? undefined} className="block font-display text-2xl font-semibold text-jade">
                {s.second}
              </span>
            ) : null}
          </h1>
        </header>

        {fast ? <ChapterProgress token={fast.token} section={s.key} initial={fast.view} pollBackoff={fast.pollBackoff ?? false} multi={fast.multi ?? true} /> : null}

        {photo}

        {s.chapter ? (
          <>
            {s.manualCheck && any ? (
              <p role="status" data-testid="manual-check" className={BOOK_V3.inset}>
                {any.check}
              </p>
            ) : null}
            <ChapterTextV3 texts={s.chapter.texts} cards={Boolean(view.ux)} words={words} />
            {s.chapter.byStories.map((l) => (
              <p key={l} className={BOOK_V3.hint}>
                {any?.byStories[l] ?? byStoriesText(l, tx)}
              </p>
            ))}
            {extra}
          </>
        ) : s.status === "assembling" && !fast ? (
          <p className={BOOK_V3.inset}>{tx.t("ch.assembling")}</p>
        ) : s.status === "none" ? (
          <p className={BOOK_V3.inset}>{tx.t("ch.none")}</p>
        ) : null}

        <section aria-label={tx.t("ch.storiesAria")} className="flex flex-col gap-4">
          <StoriesList stories={s.stories} label={storiesLabel(s, caps.canEdit, tx)} t={tx.t} />
          <FragmentsList
            fragments={s.fragments}
            label={fragmentsLabel(s, tx)}
            t={tx.t}
          />
          <StoriesList stories={s.later} label={tx.t("ch.later")} t={tx.t} />
        </section>

        {s.status === "none" && caps.canEdit && view.hrefs.record ? (
          <Link href={view.hrefs.record} className={BOOK_V3.primary}>
            {tx.t("record.continue")}
          </Link>
        ) : null}

        {/* плеер голоса внизу: прилипает к низу экрана, пока читаете главу; ведёт на страницу голосов главы, как раньше */}
        {s.listenHref && s.listenCount > 0 ? (
          <a href={s.listenHref} data-testid="listen-chapter" className={BOOK_V3.player}>
            <span aria-hidden className={BOOK_V3.playerButton}>
              ▶
            </span>
            <span className="flex min-w-0 flex-col">
              <span className={BOOK_V3.playerTitle}>{view.storyteller ? chapterVoiceIn(view.locale ?? "ru", view.storyteller.gender) : tx.t("ch.listenChapter")}</span>
              <span className={BOOK_V3.playerNote}>
                {tx.tp("ch.voices", s.listenCount)}
              </span>
            </span>
          </a>
        ) : null}

        {s.status === "none" ? null : <Forward choose={choose} v3 t={tx.t} />}

        <nav aria-label={tx.t("ch.chaptersAria")} className="mt-2 grid grid-cols-2 gap-3 border-t border-line pt-6">
          {hub ? (
            <Link href={hub} data-testid="back-to-toc" className={BOOK_V3.secondary}>
              {tx.t("ch.toc")}
            </Link>
          ) : (
            <span />
          )}
          {nextHref && next ? (
            <Link href={nextHref} data-testid="next-chapter" className={BOOK_V3.secondary}>
              {tx.t("ch.next")}
            </Link>
          ) : null}
        </nav>
      </main>
    </ChapterLangProvider>
  );
}
