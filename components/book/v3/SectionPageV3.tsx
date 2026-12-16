// Д3b (флаг design_v3): страница раздела книги v3 — «Глава 2 · Детство» (макет Product, средний телефон). То же содержимое и те
// же действия, что components/book/SectionPage.tsx: «← Оглавление», переключатель языка главы, текст главы, «Послушать главу»,
// рассказы и куски из других рассказов (на их страницах — правка имён и дат, как раньше), «Продолжить запись», «Следующая глава».
// По-новому: переключатель языка — в верхней строке, текст главы — Cormorant 22 px, «Слова нашей семьи» (подчёркнутое слово →
// пояснение), «Послушать главу» — плеер внизу экрана (тёмная плашка с медной кнопкой ▶, прилипает к низу, пока читаете).
// Получает модель и capabilities, в базу не ходит. data-testid, адреса и подписи — те же (спеки раздела и опись e2e/ui-inventory).
import Link from "next/link";
import { chapterVoiceCaption } from "@/lib/book/narrator";
import { STATUS_LABEL } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView, SectionView } from "@/lib/book/view/types";
import { ChapterProgress } from "../ChapterProgress";
import type { SectionAnyText, SectionFast } from "../SectionPage";
import { FragmentsList, StoriesList } from "../StoriesList";
import { ChapterLangProvider, ChapterLangTabs } from "./ChapterLang";
import { ChapterTextV3, type ChapterWordV3 } from "./ChapterTextV3";
import { BOOK_V3 } from "./classes";

const LANG_NAME: Partial<Record<string, string>> = { ko: "корейский (한국어)", kk: "казахский (қазақша)" };
const LANG_TEXT: Partial<Record<string, string>> = { ko: "корейский текст", kk: "казахский текст" };

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function SectionPageV3({
  view,
  section,
  caps,
  next,
  fast,
  words = [],
  any = null,
  extra,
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
}) {
  const s = section;
  const hub = view.hrefs.hub ? `${view.hrefs.hub}#toc-${s.key}` : null;
  const nextHref = next ? view.hrefs.section(next.key) : null;
  const langs = s.chapter?.texts.map((t) => t.lang) ?? [];
  const own = s.stories.length > 0;
  // U5: центр и киоск рассказы не правят — без «поправить»
  const tail = caps.canEdit ? " — каждый можно открыть, послушать и поправить имена и даты:" : ":";
  return (
    <ChapterLangProvider langs={langs}>
      <main data-testid="section-page" data-status={s.status} className={BOOK_V3.main}>
        {hub || langs.length > 1 ? (
          <nav aria-label="Глава" className={BOOK_V3.topbar}>
            {hub ? (
              <Link href={hub} className={BOOK_V3.back}>
                ← Оглавление
              </Link>
            ) : (
              <span />
            )}
            <ChapterLangTabs />
          </nav>
        ) : null}

        <header className="flex flex-col gap-3">
          <p className={BOOK_V3.eyebrowSeal}>
            {any ? any.eyebrow : [s.number ? `Глава ${s.number}` : "Раздел книги", s.status === "chapter" ? null : STATUS_LABEL[s.status]].filter(Boolean).join(" · ")}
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
                {any?.byStories[l] ?? `Перевод главы целиком на ${LANG_NAME[l] ?? l} ещё проверяем — ${LANG_TEXT[l] ?? "текст"} есть в каждом рассказе главы ниже.`}
              </p>
            ))}
            {extra}
          </>
        ) : s.status === "assembling" && !fast ? (
          <p className={BOOK_V3.inset}>Глава собирается из этих рассказов в один связный текст — обычно это 10–15 минут. Пока рассказы можно читать по одному.</p>
        ) : s.status === "none" ? (
          <p className={BOOK_V3.inset}>В этом разделе пока нет рассказов. Он появится в книге, как только о нём расскажут.</p>
        ) : null}

        <section aria-label="Рассказы раздела" className="flex flex-col gap-4">
          <StoriesList stories={s.stories} label={s.chapter ? `Рассказы главы${tail}` : own ? `Рассказы раздела${tail}` : undefined} />
          <FragmentsList
            fragments={s.fragments}
            label={
              own
                ? "Сюда вошли и слова из других рассказов — полный рассказ и его голос остались на месте:"
                : s.fragments.length
                  ? "Этот раздел собран из того, что прозвучало в других рассказах:"
                  : undefined
            }
          />
          <StoriesList stories={s.later} label="Записано после сборки главы — войдёт в неё при следующей сборке:" />
        </section>

        {s.status === "none" && caps.canEdit && view.hrefs.record ? (
          <Link href={view.hrefs.record} className={BOOK_V3.primary}>
            Продолжить запись
          </Link>
        ) : null}

        {/* плеер голоса внизу: прилипает к низу экрана, пока читаете главу; ведёт на страницу голосов главы, как раньше */}
        {s.listenHref && s.listenCount > 0 ? (
          <a href={s.listenHref} data-testid="listen-chapter" className={BOOK_V3.player}>
            <span aria-hidden className={BOOK_V3.playerButton}>
              ▶
            </span>
            <span className="flex min-w-0 flex-col">
              <span className={BOOK_V3.playerTitle}>{view.storyteller ? chapterVoiceCaption(view.storyteller.gender) : "Послушать главу"}</span>
              <span className={BOOK_V3.playerNote}>
                Все голоса главы по порядку · {s.listenCount} {plural(s.listenCount, "рассказ", "рассказа", "рассказов")}
              </span>
            </span>
          </a>
        ) : null}

        <nav aria-label="Главы" className="mt-2 grid grid-cols-2 gap-3 border-t border-line pt-6">
          {hub ? (
            <Link href={hub} data-testid="back-to-toc" className={BOOK_V3.secondary}>
              ← Оглавление
            </Link>
          ) : (
            <span />
          )}
          {nextHref && next ? (
            <Link href={nextHref} data-testid="next-chapter" className={BOOK_V3.secondary}>
              Следующая глава →
            </Link>
          ) : null}
        </nav>
      </main>
    </ChapterLangProvider>
  );
}
