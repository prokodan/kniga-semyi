"use client";
// U1 (#770, флаг book_nav): текст главы на странице раздела — целиком, с переключателем языков книги, подзаголовками
// пунктов костяка, эпиграфом и «лесенкой» предков. Все языки отрисованы на сервере, вкладка только прячет остальные —
// поэтому переключение мгновенное и без запросов. На хабе текстов глав нет (хаб — оглавление).
// Прежний ChapterReader страницы семьи (с «Читать главу целиком») остаётся у страницы без флага.
import { useState } from "react";
import { Quote } from "@/components/chapter/Quote";
import { LANG_OWN, type ChapterText as Text } from "@/lib/book/chapters";

export function ChapterText({ texts }: { texts: Text[] }) {
  const [lang, setLang] = useState(texts[0]?.lang ?? "ru");
  if (!texts.length) return null;
  return (
    <div className="flex flex-col gap-5">
      {texts.length > 1 && (
        <div
          role="tablist"
          aria-label="Язык главы"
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
        return (
          <article key={t.lang} lang={t.lang} data-testid={`chapter-text-${t.lang}`} className={`${lang === t.lang ? "flex" : "hidden"} flex-col gap-4 ${ko ? "break-keep" : ""}`}>
            {t.title && <p className="font-serif text-2xl leading-tight text-ink">{t.title}</p>}
            <Quote text={t.epigraph} lang={t.lang} size="md" />
            <div className={`flex flex-col gap-4 font-serif text-ink-soft ${ko ? "text-lg leading-[1.9]" : "text-elder"}`}>
              {t.pieces.map((p, i) =>
                p.kind === "caption" ? (
                  <h3 key={i} className="mt-2 font-serif text-xl leading-snug font-semibold text-ink">
                    {p.text}
                  </h3>
                ) : p.kind === "ladder" ? (
                  <ol key={i} data-testid="chapter-ladder" className="flex flex-col gap-1 border-l-2 border-gold py-1 pl-4">
                    {p.lines.map((line, j) => (
                      <li key={j}>{line}</li>
                    ))}
                  </ol>
                ) : (
                  <p key={i}>{p.text}</p>
                ),
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
