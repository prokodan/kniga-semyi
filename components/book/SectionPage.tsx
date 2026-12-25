// U1 (#770, флаг book_nav): страница раздела книги — «Глава N · Корни». Глава: текст на языках книги (переключатель),
// эпиграф, «Послушать главу», ниже исходные рассказы. Раздел рассказами: список рассказов. Куски из других рассказов —
// текстом с пометкой «Из рассказа «…» (глава «…»)», а не одной ссылкой. Внизу «← Оглавление» и «Следующая глава →».
// Получает модель и capabilities, в базу не ходит: та же страница для семьи, центра и киоска.
import Link from "next/link";
import { Forward } from "./Forward";
import { chapterVoiceIn } from "@/lib/i18n/tails"; // Ф2 (#1450): подпись голоса главы — на языке интерфейса
import { sectionEyebrow } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView, SectionView } from "@/lib/book/view/types";
import { RU_TX, type TX } from "@/lib/i18n/ru-t";
import { byStoriesText, fragmentsLabel, storiesLabel } from "@/components/book/section-labels";
import { BackLink } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import type { FastView } from "@/lib/book/assemble/refresh-core";
import { ChapterProgress } from "./ChapterProgress";
import { ChapterText } from "./ChapterText";
import { FragmentsList, StoriesList } from "./StoriesList";

/** Чат T (флаг chapter_fast): состояние сборки раздела для карточки «Собираем главу…»; нет — страница как без флага. */
export interface SectionFast {
  token: string;
  view: FastView;
  /** Флаг poll_backoff (чат Т1): реже опрос после двух минут без изменений */
  pollBackoff?: boolean;
  /** Ф1: книга на нескольких языках — есть этап «переводим»; по умолчанию true (как было) */
  multi?: boolean;
}

/**
 * Л2c (флаг book_any_lang): подписи вокруг главы на языке интерфейса (готовые строки от маршрута) и место для правки
 * абзацев. Не заданы — страница как раньше.
 */
export interface SectionAnyText {
  /** «Глава 2» / «2-тарау» — шапка раздела */
  eyebrow: string;
  /** «Перевод главы целиком на … ещё проверяем…» по языку */
  byStories: Partial<Record<string, string>>;
  /** «Ваша правка сохранена — проверьте…» */
  check: string;
}

export function SectionPage({
  view,
  section,
  caps,
  next,
  fast,
  any,
  extra,
  choose = null,
  tx = RU_TX,
}: {
  view: BookView;
  section: SectionView;
  caps: BookCapabilities;
  next: SectionView | null;
  fast?: SectionFast | null;
  any?: SectionAnyText | null;
  extra?: React.ReactNode;
  /** П1 (steps_forward): «Выбрать книгу» — адрес экрана версий; нет — кнопки нет */
  choose?: string | null;
  /** Л9c: подписи на языке интерфейса (семья); центр и киоск — без него, по-русски */
  tx?: TX;
}) {
  const s = section;
  const hub = view.hrefs.hub ? `${view.hrefs.hub}#toc-${s.key}` : null;
  const nextHref = next ? view.hrefs.section(next.key) : null;
  return (
    <main data-testid="section-page" data-status={s.status} className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-6">
      {hub ? (
        <nav className="flex min-h-14 items-center border-b border-line">
          <BackLink href={hub}>{tx.t("ch.toc")}</BackLink>
        </nav>
      ) : null}

      <header className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-seal uppercase">
          {any ? any.eyebrow : sectionEyebrow(s, view.locale)}
        </p>
        <h1 className="font-serif text-3xl leading-tight" lang={s.titleLang}>
          {s.ru}
          {s.second ? (
            <span lang={s.secondLang ?? undefined} className="text-xl text-ink-soft">
              {" "}
              · {s.second}
            </span>
          ) : null}
        </h1>
      </header>

      {fast ? <ChapterProgress token={fast.token} section={s.key} initial={fast.view} pollBackoff={fast.pollBackoff ?? false} multi={fast.multi ?? true} /> : null}

      {s.manualCheck && any ? (
        <p role="status" data-testid="manual-check" className={cardCls("deep", "md", "text-ink")}>
          {any.check}
        </p>
      ) : null}

      <SectionBody view={view} section={s} caps={caps} fast={Boolean(fast)} any={any ?? null} tx={tx} />

      {extra}

      {s.status === "none" && caps.canEdit && view.hrefs.record ? (
        <Link href={view.hrefs.record} className={buttonCls("primary", "lg", MAIN)}>
          {tx.t("record.continue")}
        </Link>
      ) : null}

      {s.status === "none" ? null : <Forward choose={choose} v3={false} t={tx.t} />}

      <nav aria-label={tx.t("ch.chaptersAria")} className="mt-2 grid grid-cols-2 gap-3 border-t border-line pt-6">
        {hub ? (
          <Link href={hub} data-testid="back-to-toc" className={buttonCls("secondary")}>
            {tx.t("ch.toc")}
          </Link>
        ) : (
          <span />
        )}
        {nextHref && next ? (
          <Link href={nextHref} data-testid="next-chapter" className={buttonCls("secondary", "md", "", "border-ink")}>
            {tx.t("ch.next")}
          </Link>
        ) : null}
      </nav>
    </main>
  );
}

/**
 * Содержимое раздела без шапки и навигации: текст главы (или «собирается» / «пока нет»), «Послушать главу», рассказы и
 * куски. Страница раздела семьи и книга в кабинете центра (components/book/BookShelf) — одно и то же.
 */
export function SectionBody({
  view,
  section,
  caps,
  fast = false,
  any = null,
  tx = RU_TX,
}: {
  view: BookView;
  section: SectionView;
  caps: BookCapabilities;
  fast?: boolean;
  any?: SectionAnyText | null;
  tx?: TX;
}) {
  const s = section;
  return (
    <>
        {s.chapter ? (
          <>
            <ChapterText texts={s.chapter.texts} cards={Boolean(view.ux)} />
            {s.chapter.byStories.map((l) => (
              <p key={l} className="text-sm text-muted">
                {any?.byStories[l] ?? byStoriesText(l, tx)}
              </p>
            ))}
          </>
        ) : s.status === "assembling" && !fast ? (
          <p className={cardCls("deep", "md", "text-ink-soft")}>
            {tx.t("ch.assembling")}
          </p>
        ) : s.status === "none" ? (
          <p className={cardCls("deep", "md", "text-ink-soft")}>{tx.t("ch.none")}</p>
        ) : null}

        {s.listenHref && s.listenCount > 0 ? (
          <a href={s.listenHref} data-testid="listen-chapter" className={`press flex min-h-14 items-center justify-between gap-3 active:bg-paper-deep ${cardCls()}`}>
            <span className="flex flex-col">
              <span className="font-semibold">{view.storyteller ? chapterVoiceIn(view.locale ?? "ru", view.storyteller.gender) : tx.t("ch.listenChapter")}</span>
              <span className="text-sm text-ink-soft">
                {tx.tp("ch.voices", s.listenCount)}
              </span>
            </span>
            <span aria-hidden className="text-seal">
              ▶
            </span>
          </a>
        ) : null}

        <section aria-label={tx.t("ch.storiesAria")} className="flex flex-col gap-4">
          <StoriesList
            stories={s.stories}
            label={storiesLabel(s, caps.canEdit, tx)}
            t={tx.t}
          />
          <FragmentsList
            fragments={s.fragments}
            label={fragmentsLabel(s, tx)}
            t={tx.t}
          />
          <StoriesList stories={s.later} label={tx.t("ch.later")} t={tx.t} />
        </section>
    </>
  );
}
