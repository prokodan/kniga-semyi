"use client";
// U1 (#770): текст главы на странице раздела — целиком, с переключателем языков книги, подзаголовками
// пунктов костяка, эпиграфом и «лесенкой» предков. Все языки отрисованы на сервере, вкладка только прячет остальные —
// поэтому переключение мгновенное и без запросов. На хабе текстов глав нет (хаб — оглавление).
// Ф2 (флаг accounts_v1, `cards`): истории главы — карточками «лесенки» (lib/book/layout.ts): у короткой главы выноски
// нет, выноска не повторяет первое предложение, подряд короткие истории одной темы — одна карточка.
import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import { Quote } from "@/components/chapter/Quote";
import { LANG_OWN, type ChapterPiece, type ChapterText as Text } from "@/lib/book/chapters";
import { chapterCards, piecesBody, pullQuote } from "@/lib/book/layout";

function Piece({ p }: { p: Exclude<ChapterPiece, { kind: "caption" }> }) {
  return p.kind === "ladder" ? (
    <ol data-testid="chapter-ladder" className="flex flex-col gap-1 border-l-2 border-gold py-1 pl-4">
      {p.lines.map((line, j) => (
        <li key={j}>{line}</li>
      ))}
    </ol>
  ) : (
    <p>{p.text}</p>
  );
}

const captionCls = "mt-2 font-serif text-xl leading-snug font-semibold text-ink";

export function ChapterText({ texts, cards = false }: { texts: Text[]; cards?: boolean }) {
  const { t } = useT();
  const [lang, setLang] = useState(texts[0]?.lang ?? "ru");
  if (!texts.length) return null;
  // короткая ли глава — по первому языку (русский оригинал): в переводе слов меньше, а история та же
  const base = piecesBody(texts[0]!.pieces);
  return (
    <div className="flex flex-col gap-5">
      {texts.length > 1 && (
        <div
          role="tablist"
          aria-label={t("ch.langAria")}
          data-testid="chapter-langs"
          className={`grid w-full rounded-button border border-line bg-paper p-1 ${texts.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}
        >
          {texts.map((t) => (
            <button
              key={t.lang}
              type="button"
              role="tab"
              aria-selected={lang === t.lang}
              onClick={() => setLang(t.lang)}
              className={`min-h-12 rounded-button px-2 py-2 text-base transition-colors ${lang === t.lang ? "bg-ink text-paper" : "text-ink-soft"}`}
              lang={t.lang}
            >
              {LANG_OWN[t.lang]}
            </button>
          ))}
        </div>
      )}
      {texts.map((t) => {
        const ko = t.lang === "ko";
        const epigraph = cards ? pullQuote(t.epigraph, piecesBody(t.pieces), base) : t.epigraph;
        const body = `flex flex-col gap-4 font-serif text-ink-soft ${ko ? "text-lg leading-[1.9]" : "text-elder"}`;
        return (
          <article key={t.lang} lang={t.lang} data-testid={`chapter-text-${t.lang}`} className={`${lang === t.lang ? "flex" : "hidden"} flex-col gap-4 ${ko ? "break-keep" : ""}`}>
            {t.title && <p className="font-serif text-2xl leading-tight text-ink">{t.title}</p>}
            <Quote text={epigraph} lang={t.lang} size="md" />
            {cards ? (
              <div className={body}>
                {chapterCards(t.pieces).map((c, i) => (
                  <section key={i} data-testid="chapter-card" data-merged={c.merged > 1 ? c.merged : undefined} className={`flex flex-col gap-4 ${i > 0 && c.caption ? "border-t border-line pt-4" : ""}`}>
                    {c.caption ? <h3 className={captionCls}>{c.caption}</h3> : null}
                    {c.pieces.map((p, j) => (
                      <Piece key={j} p={p} />
                    ))}
                  </section>
                ))}
              </div>
            ) : (
              <div className={body}>
                {t.pieces.map((p, i) =>
                  p.kind === "caption" ? (
                    <h3 key={i} className={captionCls}>
                      {p.text}
                    </h3>
                  ) : (
                    <Piece key={i} p={p} />
                  ),
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
