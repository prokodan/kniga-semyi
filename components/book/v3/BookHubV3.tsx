// Д3b (флаг design_v3): хаб книги v3 — то же, что components/book/BookHub.tsx (оглавление со статусами и плитки по ролям,
// шапку аудитории страница передаёт слотом top, низ — слотом bottom), в виде v3: надзаголовок, название книги Cormorant,
// оглавление карточкой с номерами глав печатью, второй язык — нефритом, плитки — карточки v3. Ссылки, их порядок, id, data-*
// и data-testid — те же (опись e2e/ui-inventory и спеки хаба). Плитки — тот же список hubTiles (вместе с #1206).
import type { ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { sectionStatusLabel } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView } from "@/lib/book/view/types";
import { Chevron } from "@/components/ui/Disclosure";
import { tocCls } from "../BookHub";
import { hubTiles, type HubRow } from "../hub-tiles";
import { ScrollMemory } from "../ScrollMemory";
import { BOOK_V3 } from "./classes";

export function BookHubV3({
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
  reader?: boolean;
  /** #1898: «Внуки спрашивают» — тому, кто раздаёт ссылку вопросов (kin_manage); иначе null */
  kin?: HubRow | null;
}) {
  const t = makeT(locale);
  const tiles = hubTiles(view, caps, locale, { reader });
  return (
    <main data-testid="book-hub" className={BOOK_V3.main}>
      <ScrollMemory storageKey={`book-hub:${view.familyId}`} />
      <header className="flex flex-col gap-2">
        <p className={BOOK_V3.eyebrow}>{view.ko ? `${t("brand")} · 우리 이야기` : t("brand")}</p>
        <h1 className={BOOK_V3.h1}>{view.familyName}</h1>
        {/* 1B (флаг record_loop): веха «Книга записана» и сводка статусов глав */}
        {view.loop?.milestone ? (
          <p data-testid="book-milestone" className="font-display text-2xl font-semibold text-jade">
            {view.loop.milestone}
          </p>
        ) : null}
        {view.loop?.summary ? (
          <p data-testid="chapters-summary" className={BOOK_V3.soft}>
            {view.loop.summary}
          </p>
        ) : null}
      </header>
      {top}

      <nav aria-labelledby="toc-title" className="flex flex-col gap-3">
        <h2 id="toc-title" className={BOOK_V3.eyebrow}>
          {t("book.toc")}
        </h2>
        <ol data-testid="toc" className={BOOK_V3.toc}>
          {view.sections.map((s) => {
            const href = s.status === "none" ? null : view.hrefs.section(s.key);
            const body = (
              <>
                <span className={BOOK_V3.tocNumber}>{s.number ?? "·"}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={s.status === "none" ? BOOK_V3.tocTitleNone : BOOK_V3.tocTitle}>{s.ru}</span>
                  {s.second ? (
                    <span lang={s.secondLang ?? undefined} className={BOOK_V3.tocSecond}>
                      {s.second}
                    </span>
                  ) : null}
                </span>
                <span data-testid="toc-status" className={`${BOOK_V3.tocStatus} ${tocCls(s)}`}>
                  {sectionStatusLabel(s)}
                </span>
                {href ? <Chevron /> : <span aria-hidden className="w-4 shrink-0" />}
              </>
            );
            return (
              <li
                key={s.key}
                id={`toc-${s.key}`}
                className="scroll-mt-4"
                data-section={s.key}
                data-status={s.status}
                data-record={s.record?.status}
                data-skipped={s.skipped ? "" : undefined}
              >
                {href ? (
                  <Link href={href} className={`press ${BOOK_V3.tocRow} active:bg-linen`} data-scroll-save>
                    {body}
                  </Link>
                ) : (
                  <div className={BOOK_V3.tocRow}>{body}</div>
                )}
              </li>
            );
          })}
        </ol>
        {/* Д8b (флаг family_recipe_v2): «Рецепты нашей семьи» — свой пункт оглавления после глав */}
        {view.familyRecipes ? (
          <ol className={BOOK_V3.toc}>
            <li data-section="recipes" className="scroll-mt-4">
              <Link href={view.familyRecipes.href} data-testid="toc-recipes" className={`press ${BOOK_V3.tocRow} active:bg-linen`}>
                <span aria-hidden className={BOOK_V3.tocNumber}>
                  ·
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={BOOK_V3.tocTitle}>{view.familyRecipes.title}</span>
                  <span className={BOOK_V3.tocSecond}>{view.familyRecipes.note}</span>
                </span>
                <Chevron />
              </Link>
            </li>
          </ol>
        ) : null}
        {/* В2b (флаг book_editions): «Голоса семьи» — родные рассказывают своим голосом */}
        {view.familyVoices ? (
          <ol className={BOOK_V3.toc}>
            <li data-section="voices" className="scroll-mt-4">
              <Link href={view.familyVoices.href} data-testid="toc-voices" className={`press ${BOOK_V3.tocRow} active:bg-linen`}>
                <span aria-hidden className={BOOK_V3.tocNumber}>
                  ·
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={BOOK_V3.tocTitle}>{view.familyVoices.title}</span>
                  <span className={BOOK_V3.tocSecond}>{view.familyVoices.note}</span>
                </span>
                <Chevron />
              </Link>
            </li>
          </ol>
        ) : null}
        {/* #1898: «Внуки спрашивают» — вопросы родных рядом с их голосами, а не только в конце «Переплёта» */}
        {kin ? (
          <ol className={BOOK_V3.toc}>
            <li data-section="kin" className="scroll-mt-4">
              <Link href={kin.href} data-testid="toc-kin" className={`press ${BOOK_V3.tocRow} active:bg-linen`}>
                <span aria-hidden className={BOOK_V3.tocNumber}>
                  ·
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={BOOK_V3.tocTitle}>{kin.title}</span>
                  <span className={BOOK_V3.tocSecond}>{kin.note}</span>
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
              className={`${BOOK_V3.tile} ${tile.accent ? "border-seal/50" : "border-line"}`}
            >
              <span className="text-body-v3 font-semibold text-walnut">{tile.title}</span>
              {tile.note ? <span className={`text-body-v3 ${tile.accent ? "text-seal" : "text-ink-soft"}`}>{tile.note}</span> : null}
            </Link>
          ))}
        </section>
      )}

      {bottom}
    </main>
  );
}
