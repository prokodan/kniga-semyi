// U1 (#770, флаг book_nav): страница раздела книги — «Глава N · Корни». Глава: текст на языках книги (переключатель),
// эпиграф, «Послушать главу», ниже исходные рассказы. Раздел рассказами: список рассказов. Куски из других рассказов —
// текстом с пометкой «Из рассказа «…» (глава «…»)», а не одной ссылкой. Внизу «← Оглавление» и «Следующая глава →».
// Получает модель и capabilities, в базу не ходит: та же страница для семьи, центра и киоска.
import Link from "next/link";
import { chapterVoiceCaption } from "@/lib/book/narrator";
import { STATUS_LABEL } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView, SectionView } from "@/lib/book/view/types";
import { BackLink } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import type { FastView } from "@/lib/book/assemble/refresh-core";
import { ChapterProgress } from "./ChapterProgress";
import { ChapterText } from "./ChapterText";
import { FragmentsList, StoriesList } from "./StoriesList";

const LANG_NAME: Partial<Record<string, string>> = { ko: "корейский (한국어)", kk: "казахский (қазақша)" };
const LANG_TEXT: Partial<Record<string, string>> = { ko: "корейский текст", kk: "казахский текст" };

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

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
}: {
  view: BookView;
  section: SectionView;
  caps: BookCapabilities;
  next: SectionView | null;
  fast?: SectionFast | null;
  any?: SectionAnyText | null;
  extra?: React.ReactNode;
}) {
  const s = section;
  const hub = view.hrefs.hub ? `${view.hrefs.hub}#toc-${s.key}` : null;
  const nextHref = next ? view.hrefs.section(next.key) : null;
  return (
    <main data-testid="section-page" data-status={s.status} className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-6">
      {hub ? (
        <nav className="flex min-h-14 items-center border-b border-line">
          <BackLink href={hub}>← Оглавление</BackLink>
        </nav>
      ) : null}

      <header className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-seal uppercase">
          {any ? any.eyebrow : [s.number ? `Глава ${s.number}` : "Раздел книги", s.status === "chapter" ? null : STATUS_LABEL[s.status]].filter(Boolean).join(" · ")}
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

      <SectionBody view={view} section={s} caps={caps} fast={Boolean(fast)} any={any ?? null} />

      {extra}

      {s.status === "none" && caps.canEdit && view.hrefs.record ? (
        <Link href={view.hrefs.record} className={buttonCls("primary", "lg", MAIN)}>
          Продолжить запись
        </Link>
      ) : null}

      <nav aria-label="Главы" className="mt-2 grid grid-cols-2 gap-3 border-t border-line pt-6">
        {hub ? (
          <Link href={hub} data-testid="back-to-toc" className={buttonCls("secondary")}>
            ← Оглавление
          </Link>
        ) : (
          <span />
        )}
        {nextHref && next ? (
          <Link href={nextHref} data-testid="next-chapter" className={buttonCls("secondary", "md", "", "border-ink")}>
            Следующая глава →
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
}: {
  view: BookView;
  section: SectionView;
  caps: BookCapabilities;
  fast?: boolean;
  any?: SectionAnyText | null;
}) {
  const s = section;
  const own = s.stories.length > 0;
  // U5: центр и киоск рассказы не правят — без «поправить»
  const tail = caps.canEdit ? " — каждый можно открыть, послушать и поправить имена и даты:" : ":";
  return (
    <>
        {s.chapter ? (
          <>
            <ChapterText texts={s.chapter.texts} cards={Boolean(view.ux)} />
            {s.chapter.byStories.map((l) => (
              <p key={l} className="text-sm text-muted">
                {any?.byStories[l] ?? `Перевод главы целиком на ${LANG_NAME[l] ?? l} ещё проверяем — ${LANG_TEXT[l] ?? "текст"} есть в каждом рассказе главы ниже.`}
              </p>
            ))}
          </>
        ) : s.status === "assembling" && !fast ? (
          <p className={cardCls("deep", "md", "text-ink-soft")}>
            Глава собирается из этих рассказов в один связный текст — обычно это 10–15 минут. Пока рассказы можно читать по одному.
          </p>
        ) : s.status === "none" ? (
          <p className={cardCls("deep", "md", "text-ink-soft")}>В этом разделе пока нет рассказов. Он появится в книге, как только о нём расскажут.</p>
        ) : null}

        {s.listenHref && s.listenCount > 0 ? (
          <a href={s.listenHref} data-testid="listen-chapter" className={`press flex min-h-14 items-center justify-between gap-3 active:bg-paper-deep ${cardCls()}`}>
            <span className="flex flex-col">
              <span className="font-semibold">{view.storyteller ? chapterVoiceCaption(view.storyteller.gender) : "Послушать главу"}</span>
              <span className="text-sm text-ink-soft">
                Все голоса главы по порядку · {s.listenCount} {plural(s.listenCount, "рассказ", "рассказа", "рассказов")}
              </span>
            </span>
            <span aria-hidden className="text-seal">
              ▶
            </span>
          </a>
        ) : null}

        <section aria-label="Рассказы раздела" className="flex flex-col gap-4">
          <StoriesList
            stories={s.stories}
            label={s.chapter ? `Рассказы главы${tail}` : own ? `Рассказы раздела${tail}` : undefined}
          />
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
    </>
  );
}
