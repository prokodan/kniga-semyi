// U1 (#770, флаг book_nav): короткий хаб книги — оглавление и плитки. Текстов глав на хабе нет: глава открывается своей
// страницей (/f/<токен>/chapter/<раздел>). Шапку аудитории (фото, прогресс, «Продолжить запись») страница передаёт
// слотом top — у семьи, центра и киоска она разная; оглавление и плитки — общие. В базу компонент не ходит.
import type { Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import Link from "next/link";
import type { ReactNode } from "react";
import { sectionStatusLabel } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { ChapterRecordStatus } from "@/lib/book/view/record-status";
import type { BookView, SectionStatus, SectionView } from "@/lib/book/view/types";
import { Chevron } from "@/components/ui/Disclosure";
import { groupListCls, groupRowCls } from "@/components/ui/GroupList";
import { hubTiles, type HubRow } from "./hub-tiles";
import { ScrollMemory } from "./ScrollMemory";

// D2: статус главы — курсивом Noto Serif, без рамки-чипа (из направления B); цвет — по статусу.
const STATUS_CLS: Readonly<Record<SectionStatus, string>> = {
  chapter: "text-jade",
  stories: "text-ink-soft",
  assembling: "text-warning",
  none: "text-muted",
};

// 1B: статус записи главы (флаг record_loop) — поверх статуса сборки; «записано» — как готовая глава
// Ф2: «есть начало · N историй» — глава начата историями из других ответов, вопросов главы ещё не было
const RECORD_CLS: Readonly<Record<ChapterRecordStatus | "started", string>> = {
  started: "text-ink-soft",
  recorded: "text-jade",
  skipped: "text-ink-soft",
  adding: "text-seal",
  not_started: "text-muted",
};

/** Цвет статуса главы в оглавлении — общий у хаба прежнего вида и v3 (только токены). */
export function tocCls(s: Pick<SectionView, "status" | "skipped" | "record">): string {
  return s.record ? RECORD_CLS[s.record.status] : s.skipped ? "text-ink-soft" : STATUS_CLS[s.status];
}

export function BookHub({
  view,
  caps,
  top,
  bottom,
  locale = "ru",
  reader = false,
  kin = null,
}: {
  view: BookView;
  caps: BookCapabilities;
  top?: ReactNode;
  bottom?: ReactNode;
  locale?: Locale;
  /** #1206: открыл читатель — без «Пригласить родных» и покупок (components/book/hub-tiles.ts) */
  reader?: boolean;
  /** #1898: «Внуки спрашивают» — тому, кто раздаёт ссылку вопросов (kin_manage); иначе null */
  kin?: HubRow | null;
}) {
  const t = makeT(locale);
  const tiles = hubTiles(view, caps, locale, { reader });
  const scrollKey = `book-hub:${view.familyId}`;
  return (
    <main data-testid="book-hub" className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-6">
      <ScrollMemory storageKey={scrollKey} />
      <header className="flex flex-col gap-1">
        <p className="text-xs tracking-widest text-muted uppercase">{view.ko ? `${t("brand")} · 우리 이야기` : t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight font-semibold">{view.familyName}</h1>
        {/* 1B (флаг record_loop): веха «Книга записана» и сводка статусов глав; до вехи и без флага — как раньше */}
        {view.loop?.milestone ? (
          <p data-testid="book-milestone" className="font-serif text-lg text-jade">
            {view.loop.milestone}
          </p>
        ) : null}
        {view.loop?.summary ? (
          <p data-testid="chapters-summary" className="text-sm text-ink-soft">
            {view.loop.summary}
          </p>
        ) : null}
      </header>
      {top}

      <nav aria-labelledby="toc-title" className="flex flex-col gap-3">
        <h2 id="toc-title" className="text-xs font-medium tracking-widest text-muted uppercase">
          {t("book.toc")}
        </h2>
        <ol data-testid="toc" className={groupListCls}>
          {view.sections.map((s) => {
            const href = s.status === "none" ? null : view.hrefs.section(s.key);
            const body = (
              <>
                <span className="w-6 shrink-0 text-right font-serif text-lg text-seal">{s.number ?? "·"}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={s.status === "none" ? "text-muted" : "text-ink"}>{s.ru}</span>
                  {s.second ? (
                    <span lang={s.secondLang ?? undefined} className="font-serif text-sm text-muted">
                      {s.second}
                    </span>
                  ) : null}
                </span>
                <span data-testid="toc-status" className={`shrink-0 font-serif text-sm whitespace-nowrap italic ${tocCls(s)}`}>
                  {sectionStatusLabel(s)}
                </span>
                {href ? <Chevron /> : <span aria-hidden className="w-4 shrink-0" />}
              </>
            );
            const cls = groupRowCls("md", "scroll-mt-4");
            return (
              <li
                key={s.key}
                id={`toc-${s.key}`}
                data-section={s.key}
                data-status={s.status}
                data-record={s.record?.status}
                data-skipped={s.skipped ? "" : undefined}
              >
                {href ? (
                  <Link href={href} className={`press ${cls} active:bg-paper-deep`} data-scroll-save>
                    {body}
                  </Link>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            );
          })}
        </ol>
        {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — свой пункт оглавления после глав */}
        {view.familyRecipes ? (
          <ol className={groupListCls}>
            <li data-section="recipes">
              <Link href={view.familyRecipes.href} data-testid="toc-recipes" className={`press ${groupRowCls("md", "scroll-mt-4")} active:bg-paper-deep`}>
                <span aria-hidden className="w-6 shrink-0 text-right font-serif text-lg text-seal">
                  ·
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-ink">{view.familyRecipes.title}</span>
                  <span className="text-sm text-muted">{view.familyRecipes.note}</span>
                </span>
                <Chevron />
              </Link>
            </li>
          </ol>
        ) : null}
        {/* В2b (флаг book_editions): «Голоса семьи» — родные рассказывают своим голосом */}
        {view.familyVoices ? (
          <ol className={groupListCls}>
            <li data-section="voices">
              <Link href={view.familyVoices.href} data-testid="toc-voices" className={`press ${groupRowCls("md", "scroll-mt-4")} active:bg-paper-deep`}>
                <span aria-hidden className="w-6 shrink-0 text-right font-serif text-lg text-seal">
                  ·
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-ink">{view.familyVoices.title}</span>
                  <span className="text-sm text-muted">{view.familyVoices.note}</span>
                </span>
                <Chevron />
              </Link>
            </li>
          </ol>
        ) : null}
        {/* #1898: «Внуки спрашивают» — вопросы родных рядом с их голосами, а не только в конце «Переплёта» */}
        {kin ? (
          <ol className={groupListCls}>
            <li data-section="kin">
              <Link href={kin.href} data-testid="toc-kin" className={`press ${groupRowCls("md", "scroll-mt-4")} active:bg-paper-deep`}>
                <span aria-hidden className="w-6 shrink-0 text-right font-serif text-lg text-seal">
                  ·
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-ink">{kin.title}</span>
                  <span className="text-sm text-muted">{kin.note}</span>
                </span>
                <Chevron />
              </Link>
            </li>
          </ol>
        ) : null}
      </nav>

      {tiles.length > 0 && (
        <section aria-label={t("book.sections.aria")} className="grid grid-cols-2 gap-3">
          {tiles.map((tile) => (
            <Link
              key={tile.key}
              href={tile.href}
              id={`tile-${tile.key}`}
              data-testid={`tile-${tile.key}`}
              data-scroll-save={tile.href.startsWith("#") ? undefined : true}
              className={`press flex min-h-22 scroll-mt-4 flex-col justify-between gap-2 rounded-card border bg-paper p-4 active:bg-paper-deep ${tile.accent ? "border-seal/50" : "border-line"}`}
            >
              <span className="font-semibold text-ink">{tile.title}</span>
              {tile.note ? <span className={`text-sm ${tile.accent ? "text-seal" : "text-ink-soft"}`}>{tile.note}</span> : null}
            </Link>
          ))}
        </section>
      )}

      {bottom}
    </main>
  );
}
