"use client";
// Д3b (флаг design_v3): разворот рассказа /chapter/<id> в виде v3 — то же, что components/chapter/Spread.tsx (RU | 한국어) и
// app/(family)/chapter/[storyId]/SpreadKk.tsx (RU | Қазақша): на планшете и десктопе две страницы, на телефоне — переключатель
// языка (role="tab", подписи — из реестра языков, как у прежних: «Русский», «한국어», «Қазақша»). Обе страницы рендерятся на
// сервере, скрытая — display:none. Вид v3: лён, заголовок и текст Cormorant (корейский — Noto Serif KR), ≥ 20 px.
import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import type { SpreadPage } from "@/components/chapter/Spread";
import { paragraphs } from "@/components/chapter/text";
import { BOOK_V3, bookLangLabel } from "./classes";

type Second = "ko" | "kk";
type Lang = "ru" | Second;

export function SpreadV3({ ru, second }: { ru: SpreadPage; second: { lang: Second; page: SpreadPage } | null }) {
  const { t } = useT();
  const [lang, setLang] = useState<Lang>("ru");
  const two = second && second.page.text ? second : null;
  return (
    <section className="flex flex-col gap-4">
      {two && (
        <div role="tablist" aria-label={t("ch.langAria")} className="sticky top-2 z-10 mx-auto grid w-full max-w-xs grid-cols-2 gap-1 rounded-button bg-linen/95 p-1 backdrop-blur md:hidden">
          {(["ru", two.lang] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={lang === l}
              onClick={() => setLang(l)}
              className={`${BOOK_V3.tab} ${lang === l ? BOOK_V3.tabOn : BOOK_V3.tabOff}`}
              lang={l}
            >
              {bookLangLabel(l)}
            </button>
          ))}
        </div>
      )}

      <div className={`overflow-hidden rounded-card-v3 border border-line bg-linen ${two ? "md:grid md:grid-cols-2" : ""}`}>
        <Page page={ru} lang="ru" hidden={Boolean(two) && lang !== "ru"} />
        {two && <Page page={two.page} lang={two.lang} hidden={lang !== two.lang} spine />}
      </div>
    </section>
  );
}

function Page({ page, lang, hidden, spine = false }: { page: SpreadPage; lang: Lang; hidden: boolean; spine?: boolean }) {
  const ko = lang === "ko";
  const quote = page.quote?.replace(/^[«"“„]+|[»"”]+$/g, "").trim();
  return (
    <article
      lang={lang}
      data-testid={`chapter-page-${lang}`}
      className={`${hidden ? "hidden md:flex" : "flex"} flex-col gap-5 px-6 py-8 md:px-10 md:py-12 ${
        spine ? "md:border-l md:border-line md:shadow-[inset_12px_0_16px_-14px_rgb(43_36_32_/_0.25)]" : ""
      } ${ko ? "break-keep" : ""}`}
    >
      {page.block && <p className={BOOK_V3.eyebrowSeal}>{page.block}</p>}
      {page.title && <h2 className="font-display text-4xl leading-tight font-bold text-walnut md:text-5xl">{page.title}</h2>}
      {quote && (
        <blockquote className={BOOK_V3.quote}>
          <p>
            <span aria-hidden className="text-seal">
              «
            </span>
            {quote}
            <span aria-hidden className="text-seal">
              »
            </span>
          </p>
        </blockquote>
      )}
      <div className={ko ? BOOK_V3.bodyKo : BOOK_V3.body}>
        {paragraphs(page.text).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  );
}
