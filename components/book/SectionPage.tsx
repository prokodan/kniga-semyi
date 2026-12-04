// U1 (#770, флаг book_nav): страница раздела книги — «Глава N · Корни». Глава: текст на языках книги (переключатель),
// эпиграф, «Послушать главу», ниже исходные рассказы. Раздел рассказами: список рассказов. Куски из других рассказов —
// текстом с пометкой «Из рассказа «…» (глава «…»)», а не одной ссылкой. Внизу «← Оглавление» и «Следующая глава →».
// Получает модель и capabilities, в базу не ходит: та же страница для семьи, центра и киоска.
import Link from "next/link";
import { chapterVoiceCaption } from "@/lib/book/narrator";
import { STATUS_LABEL } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView, SectionView } from "@/lib/book/view/types";
import { ChapterText } from "./ChapterText";
import { FragmentsList, StoriesList } from "./StoriesList";

const LANG_NAME = { ko: "корейский (한국어)", kk: "казахский (қазақша)" } as const;
const LANG_TEXT = { ko: "корейский текст", kk: "казахский текст" } as const;
const navBtn = "flex min-h-12 items-center justify-center rounded-button px-5 py-3 text-center";

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function SectionPage({ view, section, caps, next }: { view: BookView; section: SectionView; caps: BookCapabilities; next: SectionView | null }) {
  const s = section;
  const hub = view.hrefs.hub ? `${view.hrefs.hub}#toc-${s.key}` : null;
  const nextHref = next ? view.hrefs.section(next.key) : null;
  return (
    <main data-testid="section-page" data-status={s.status} className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-6">
      {hub ? (
        <nav>
          <Link href={hub} className="inline-flex min-h-12 items-center text-ink-soft underline-offset-4 hover:underline">
            ← Оглавление
          </Link>
        </nav>
      ) : null}

      <header className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-seal uppercase">
          {s.number ? `Глава ${s.number}` : "Раздел книги"} · {STATUS_LABEL[s.status]}
        </p>
        <h1 className="font-serif text-3xl leading-tight">
          {s.ru}
          {s.second ? (
            <span lang={s.secondLang ?? undefined} className="text-xl text-ink-soft">
              {" "}
              · {s.second}
            </span>
          ) : null}
        </h1>
      </header>

      <SectionBody view={view} section={s} caps={caps} />

      {s.status === "none" && caps.canEdit && view.hrefs.record ? (
        <Link href={view.hrefs.record} className="flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark">
          Продолжить запись
        </Link>
      ) : null}

      <nav aria-label="Главы" className="mt-2 grid grid-cols-2 gap-3 border-t border-line pt-5">
        {hub ? (
          <Link href={hub} data-testid="back-to-toc" className={`${navBtn} border border-line bg-paper text-ink`}>
            ← Оглавление
          </Link>
        ) : (
          <span />
        )}
        {nextHref && next ? (
          <Link href={nextHref} data-testid="next-chapter" className={`${navBtn} bg-ink text-paper`}>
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
export function SectionBody({ view, section, caps }: { view: BookView; section: SectionView; caps: BookCapabilities }) {
  const s = section;
  const own = s.stories.length > 0;
  // U5: центр и киоск рассказы не правят — без «поправить»
  const tail = caps.canEdit ? " — каждый можно открыть, послушать и поправить имена и даты:" : ":";
  return (
    <>
        {s.chapter ? (
          <>
            <ChapterText texts={s.chapter.texts} />
            {s.chapter.byStories.map((l) => (
              <p key={l} className="text-sm text-muted">
                Перевод главы целиком на {LANG_NAME[l]} ещё проверяем — {LANG_TEXT[l]} есть в каждом рассказе главы ниже.
              </p>
            ))}
          </>
        ) : s.status === "assembling" ? (
          <p className="rounded-card bg-paper-deep px-4 py-3 text-ink-soft">
            Глава собирается из этих рассказов в один связный текст — обычно это 10–15 минут. Пока рассказы можно читать по одному.
          </p>
        ) : s.status === "none" ? (
          <p className="rounded-card bg-paper-deep px-4 py-3 text-ink-soft">В этом разделе пока нет рассказов. Он появится в книге, как только о нём расскажут.</p>
        ) : null}

        {s.listenHref && s.listenCount > 0 ? (
          <a href={s.listenHref} data-testid="listen-chapter" className="flex min-h-12 items-center justify-between gap-3 rounded-card border border-line bg-paper px-4 py-3">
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
