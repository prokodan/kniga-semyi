"use client";
// #464 (флаг book_assembler): текст главы-раздела на странице семьи — сплошной текст на языках книги, подзаголовки по
// пунктам костяка, эпиграф, «лесенка» предков. Все языки отрисованы на сервере; вкладка только прячет остальные.
// Сначала видно начало главы (страница семьи — ещё и список всех глав), «Читать главу целиком» раскрывает её.
// Пришли по якорю #chapter-<раздел> («Посмотреть главу «Корни»», #436) — глава раскрыта сразу.
import { useEffect, useRef, useState } from "react";
import { Quote } from "@/components/chapter/Quote";
import { buttonCls } from "@/components/ui/Button";
import { LANG_OWN, type ChapterPiece, type ChapterText } from "@/lib/book/chapters";

/** Сколько абзацев видно до «Читать главу целиком». */
const PREVIEW_PARAGRAPHS = 2;

function previewCount(pieces: readonly ChapterPiece[]): number {
  let body = 0;
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i]!.kind !== "caption" && ++body === PREVIEW_PARAGRAPHS) return i + 1;
  }
  return pieces.length;
}

export function ChapterReader({ anchor, texts }: { anchor: string; texts: ChapterText[] }) {
  const [lang, setLang] = useState(texts[0]?.lang ?? "ru");
  const [open, setOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      if (window.location.hash !== `#${anchor}`) return;
      setOpen(true);
      // раскрытие меняет высоту страницы — возвращаем начало главы на экран
      requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ block: "start" }));
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [anchor]);

  if (!texts.length) return null;
  const many = texts.length > 1;

  return (
    <div ref={top} className="flex flex-col gap-4">
      {many && (
        <div
          role="tablist"
          aria-label="Язык главы"
          className={`grid w-full rounded-button border border-line bg-paper p-1 ${texts.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}
        >
          {texts.map((t) => (
            <button
              key={t.lang}
              type="button"
              role="tab"
              aria-selected={lang === t.lang}
              onClick={() => setLang(t.lang)}
              className={`press min-h-12 rounded-button px-2 py-2 text-base ${lang === t.lang ? "bg-ink text-paper" : "text-ink-soft"}`}
              lang={t.lang}
            >
              {LANG_OWN[t.lang]}
            </button>
          ))}
        </div>
      )}

      {texts.map((t) => {
        const ko = t.lang === "ko";
        const cut = previewCount(t.pieces);
        const long = cut < t.pieces.length;
        const shown = open ? t.pieces : t.pieces.slice(0, cut);
        return (
          <article key={t.lang} lang={t.lang} data-testid={`section-chapter-${t.lang}`} className={`${lang === t.lang ? "flex" : "hidden"} flex-col gap-4 ${ko ? "break-keep" : ""}`}>
            {t.title && <p className="font-serif text-2xl leading-tight text-ink">{t.title}</p>}
            <Quote text={t.epigraph} lang={t.lang} size="md" />
            <div className={`flex flex-col gap-4 font-serif text-ink-soft ${ko ? "text-lg leading-[1.9]" : "text-elder"}`}>
              {shown.map((p, i) =>
                p.kind === "caption" ? (
                  <h4 key={i} className="mt-2 font-serif text-xl leading-snug font-semibold text-ink">
                    {p.text}
                  </h4>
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
            {long && (
              <button
                type="button"
                aria-expanded={open}
                onClick={() => {
                  if (open) top.current?.scrollIntoView({ block: "start" });
                  setOpen(!open);
                }}
                className={buttonCls("secondary", "md", "self-start font-sans")}
              >
                {open ? "Свернуть главу" : "Читать главу целиком"}
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
