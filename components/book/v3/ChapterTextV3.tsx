"use client";
// Д3b (флаг design_v3): текст главы на странице раздела v3 — то же содержимое, что components/book/ChapterText.tsx (подзаголовок,
// эпиграф, подзаголовки пунктов костяка, «лесенка» предков, карточки историй при view.ux), в виде макета Product: Cormorant
// 22 px (корейский — Noto Serif KR), эпиграф курсивом с чертой печатью. Язык — из ChapterLangProvider (переключатель в верхней
// строке экрана).
//
// «Слова нашей семьи»: слова семьи, которые звучат в главе (значения — только из словаря семьи и глоссария её пакета, как во
// вставке книги, lib/book/level/words.ts), подчёркнуты точками — первое вхождение. Нажатие на слово — пояснение под абзацем;
// ниже текста — список слов главы со значениями. Слов нет — глава как прежде, без подчёркиваний.
import { Fragment, useState, type KeyboardEvent, type ReactNode } from "react";
import type { ChapterPiece, ChapterText } from "@/lib/book/chapters";
import { chapterCards, piecesBody, pullQuote } from "@/lib/book/layout";
import { markFamilyWords, WORDS_TITLE, type WordSegment } from "@/lib/book/level/word-forms";
import type { BookLang } from "@/lib/types";
import { BOOK_V3 } from "./classes";
import { useChapterLang } from "./ChapterLang";

/** Слово семьи для главы: как его показать и значение на каждом языке текста (нет своего — русское, lang="ru"). */
export interface ChapterWordV3 {
  word: string;
  meanings: Partial<Record<BookLang, { text: string; lang: BookLang }>>;
}

type Body = Exclude<ChapterPiece, { kind: "caption" }>;
type MarkedPiece = { kind: "para"; segs: WordSegment[] } | { kind: "ladder"; lines: WordSegment[][] };
type FlatPiece = { kind: "caption"; text: string } | MarkedPiece;

const stripQuotes = (s: string) => s.replace(/^[«"“„]+|[»"”]+$/g, "").trim();

function wordsIn(p: MarkedPiece): number[] {
  const segs = p.kind === "para" ? p.segs : p.lines.flat();
  return segs.flatMap((s) => (s.word === undefined ? [] : [s.word]));
}

export function ChapterTextV3({ texts, cards = false, words = [] }: { texts: ChapterText[]; cards?: boolean; words?: ChapterWordV3[] }) {
  const selected = useChapterLang();
  const [active, setActive] = useState<string | null>(null);
  if (!texts.length) return null;
  const lang = selected ?? texts[0]!.lang;
  const terms = words.map((w) => w.word);
  // короткая ли глава — по первому языку (русский оригинал): в переводе слов меньше, а история та же
  const base = piecesBody(texts[0]!.pieces);

  return (
    <div className="flex flex-col gap-5">
      {texts.map((t) => {
        const ko = t.lang === "ko";
        const epigraph = cards ? pullQuote(t.epigraph, piecesBody(t.pieces), base) : t.epigraph;
        // слова семьи отмечаем в тексте по порядку чтения, каждое — один раз на язык
        const seen = new Set<number>();
        const mark = (p: Body): MarkedPiece =>
          p.kind === "ladder" ? { kind: "ladder", lines: p.lines.map((l) => markFamilyWords(l, terms, seen)) } : { kind: "para", segs: markFamilyWords(p.text, terms, seen) };
        const groups = cards
          ? chapterCards(t.pieces).map((c) => ({ caption: c.caption, merged: c.merged, pieces: c.pieces.map(mark) }))
          : null;
        const flat: FlatPiece[] | null = groups ? null : t.pieces.map((p) => (p.kind === "caption" ? p : mark(p)));
        const shown = [...seen].sort((a, b) => a - b);

        const meaning = (i: number) => words[i]?.meanings[t.lang] ?? words[i]?.meanings.ru ?? null;
        const key = (i: number) => `${t.lang}:${i}`;
        const toggle = (i: number) => setActive((a) => (a === key(i) ? null : key(i)));
        const onKey = (i: number) => (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle(i);
          }
        };
        const text = (segs: WordSegment[]): ReactNode =>
          segs.map((s, j) =>
            s.word === undefined ? (
              <Fragment key={j}>{s.text}</Fragment>
            ) : (
              <span
                key={j}
                role="button"
                tabIndex={0}
                data-testid="family-word"
                data-item={s.word}
                aria-expanded={active === key(s.word)}
                onClick={() => toggle(s.word!)}
                onKeyDown={onKey(s.word)}
                className={BOOK_V3.word}
              >
                {s.text}
              </span>
            ),
          );
        // пояснение открытого слова — сразу под абзацем (строками «лесенки»), где оно стоит
        const note = (p: MarkedPiece): ReactNode => {
          const open = wordsIn(p).find((i) => active === key(i));
          const m = open === undefined ? null : meaning(open);
          if (open === undefined || !m) return null;
          return (
            <p role="note" data-testid="family-word-note" className={BOOK_V3.wordNote}>
              <b className="font-semibold">{words[open]!.word}</b> — <span lang={m.lang}>{m.text}</span>
              <span className="text-muted"> · {WORDS_TITLE[t.lang]}</span>
            </p>
          );
        };
        const piece = (p: MarkedPiece, k: number) => (
          <Fragment key={k}>
            {p.kind === "ladder" ? (
              <ol data-testid="chapter-ladder" className={BOOK_V3.ladder}>
                {p.lines.map((line, j) => (
                  <li key={j}>{text(line)}</li>
                ))}
              </ol>
            ) : (
              <p>{text(p.segs)}</p>
            )}
            {note(p)}
          </Fragment>
        );

        return (
          <article
            key={t.lang}
            lang={t.lang}
            data-testid={`chapter-text-${t.lang}`}
            className={`${lang === t.lang ? "flex" : "hidden"} flex-col gap-5 ${ko ? "break-keep" : ""}`}
          >
            {t.title && <p className={BOOK_V3.h2}>{t.title}</p>}
            {epigraph && (
              <blockquote lang={t.lang} className={BOOK_V3.quote}>
                <p>
                  <span aria-hidden className="text-seal">
                    «
                  </span>
                  {stripQuotes(epigraph)}
                  <span aria-hidden className="text-seal">
                    »
                  </span>
                </p>
              </blockquote>
            )}
            <div className={ko ? BOOK_V3.bodyKo : BOOK_V3.body}>
              {groups
                ? groups.map((c, i) => (
                    <section key={i} data-testid="chapter-card" data-merged={c.merged > 1 ? c.merged : undefined} className={`flex flex-col gap-4 ${i > 0 && c.caption ? "border-t border-line pt-4" : ""}`}>
                      {c.caption ? <h3 className={BOOK_V3.caption}>{c.caption}</h3> : null}
                      {c.pieces.map(piece)}
                    </section>
                  ))
                : (flat ?? []).map((p, i) =>
                    p.kind === "caption" ? (
                      <h3 key={i} className={BOOK_V3.caption}>
                        {p.text}
                      </h3>
                    ) : (
                      piece(p, i)
                    ),
                  )}
            </div>
            {shown.length > 0 && (
              <section aria-label={WORDS_TITLE[t.lang]} data-testid="family-words" className={BOOK_V3.inset}>
                <p className={BOOK_V3.eyebrow}>{WORDS_TITLE[t.lang]}</p>
                <dl className="mt-3 flex flex-col gap-2">
                  {shown.map((i) => {
                    const m = meaning(i);
                    return m ? (
                      <div key={i} className="flex flex-wrap gap-x-2">
                        <dt className="font-semibold">{words[i]!.word}</dt>
                        <dd lang={m.lang} className="text-ink-soft">
                          — {m.text}
                        </dd>
                      </div>
                    ) : null;
                  })}
                </dl>
              </section>
            )}
          </article>
        );
      })}
    </div>
  );
}
