"use client";
// К2: как нарисована книга киоска — обложка (тиснение названия, корешок с бинтами, тень, фактура переплёта), страница
// (фактура бумаги, корешковая тень, номер страницы) и разворот с листом, который поворачивается (обложка или страница).
// Общее у «Показа 2.0» и читалки архива. Цвета — только токены app/globals.css (var(--color-*), классы Tailwind),
// картинки — CSS, без файлов и библиотек. Размеры шрифта — от размера страницы (cqh), поэтому крупно и на 820, и на 1440.
import "@/components/chapter/fonts";
import type { CSSProperties, ReactNode, Ref } from "react";
import type { PageData, Unit } from "@/components/kiosk/show2/pages";
import type { ShowBook } from "@/components/kiosk/show2/types";
import type { BookLang } from "@/lib/types";
import { useCenterName } from "@/components/center/CenterName";

/** Переплёты: печать, нефрит, чернила, тёмная печать — по кругу. */
export const TONES = ["bg-seal", "bg-jade", "bg-ink", "bg-seal-dark"] as const;
export const toneOf = (i: number) => TONES[((i % TONES.length) + TONES.length) % TONES.length]!;

/**
 * Подписи языка книги на развороте: название на обложке, «Продолжение — в книге семьи», метка и имя языка. Л9a (#1390):
 * все пять языков — второй язык книги en / uk / ru (book_any_lang) и основной не русский; ru — прежние строки разворота.
 */
export const SECOND_LANG: Record<BookLang, { lang: BookLang; book: string; more: string; label: string; name: string }> = {
  ru: { lang: "ru", book: "Книга семьи", more: "Продолжение — в книге семьи", label: "RU", name: "русский" },
  ko: { lang: "ko", book: "우리 가족 이야기", more: "이야기는 가족의 책에서 이어집니다", label: "KR", name: "한국어" },
  kk: { lang: "kk", book: "Отбасы кітабы", more: "Жалғасы — отбасы кітабында", label: "KZ", name: "қазақша" },
  en: { lang: "en", book: "Family Book", more: "Continued in the family book", label: "EN", name: "English" },
  uk: { lang: "uk", book: "Книга родини", more: "Продовження — у книзі родини", label: "UA", name: "українська" },
  tr: { lang: "tr", book: "Aile Kitabı", more: "Devamı aile kitabında", label: "TR", name: "Türkçe" },
};
/** Основной язык книги показа (у прежних книг поля нет — русский). */
export const mainLang = (book: Pick<ShowBook, "lang">) => SECOND_LANG[book.lang ?? "ru"];

const mix = (token: string, pct: number) => `color-mix(in srgb, var(--color-${token}) ${pct}%, transparent)`;

/** Тиснение: светлый блик снизу и тень сверху — буквы «вдавлены» в переплёт. */
const EMBOSS: CSSProperties = { textShadow: `0 1px 0 ${mix("paper", 30)}, 0 -1px 0 ${mix("ink", 55)}` };

/** Фактура переплёта (ткань) и мягкий свет слева направо. */
const CLOTH: CSSProperties = {
  backgroundImage: [
    `repeating-linear-gradient(45deg, ${mix("ink", 7)} 0 1px, transparent 1px 4px)`,
    `repeating-linear-gradient(-45deg, ${mix("paper", 6)} 0 1px, transparent 1px 4px)`,
    `linear-gradient(100deg, ${mix("paper", 12)}, transparent 45%, ${mix("ink", 22)})`,
  ].join(", "),
  boxShadow: `0 1px 1px ${mix("ink", 30)}, 0 12px 24px -12px ${mix("ink", 65)}, inset -2px 0 0 ${mix("paper", 18)}`,
};

/** Корешок: скругление, тень сгиба и два бинта золотом. */
const SPINE: CSSProperties = {
  backgroundImage: `linear-gradient(90deg, ${mix("ink", 45)}, ${mix("ink", 12)} 55%, ${mix("paper", 14)} 80%, transparent)`,
};

export function Cover({ book, tone }: { book: ShowBook; tone: string }) {
  const org = useCenterName();
  const main = mainLang(book);
  const second = book.lang2 && book.lang2 !== main.lang ? SECOND_LANG[book.lang2] : null;
  return (
    <div
      data-cover
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-l-[3px] rounded-r-lg ${tone} text-center text-paper`}
      style={{ containerType: "size", padding: "13% 9% 11% 14%", ...CLOTH }}
    >
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[9%]" style={SPINE} />
      <span aria-hidden className="pointer-events-none absolute top-[9%] left-0 h-[1.2%] w-[9%] bg-gold/70" />
      <span aria-hidden className="pointer-events-none absolute bottom-[9%] left-0 h-[1.2%] w-[9%] bg-gold/70" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[10%] w-px bg-ink/30" />
      <span aria-hidden className="pointer-events-none absolute inset-y-[4.5%] right-[5%] left-[14%] rounded-sm border border-gold/80" />
      <span aria-hidden className="pointer-events-none absolute inset-y-[6%] right-[6.5%] left-[15.5%] rounded-sm border border-gold/40" />
      {/* Д1: книга-пример — пометка на обложке и фамилия в названии */}
      {book.example && (
        <span data-example className="absolute top-[5%] right-[7%] rounded-full bg-paper/90 px-[3cqh] text-ink" style={{ fontSize: "3.2cqh", lineHeight: 1.6 }}>
          пример · <span lang="ko">예시</span>
        </span>
      )}
      <span className="relative font-serif tracking-wide text-paper/80" style={{ fontSize: "4.2cqh", lineHeight: 1.3, ...EMBOSS }} {...(main.lang !== "ru" ? { lang: main.lang } : {})}>
        {book.example && book.surname && main.lang === "ru" ? `Книга семьи ${book.surname}` : main.book}
        {second && (
          <span className="block" lang={second.lang}>
            {second.book}
          </span>
        )}
      </span>
      <span className="relative flex flex-col gap-[2cqh]">
        <span className="font-serif break-words" style={{ fontSize: "7.6cqh", lineHeight: 1.15, ...EMBOSS }}>
          {book.name}
        </span>
        {book.nameKo && (
          <span className="font-serif text-paper/85" lang="ko" style={{ fontSize: "5.4cqh", lineHeight: 1.2, ...EMBOSS }}>
            {book.nameKo}
          </span>
        )}
      </span>
      <span className="relative flex flex-col items-center gap-[1.5cqh] text-paper/85" style={{ fontSize: "3.6cqh", lineHeight: 1.3 }}>
        <span aria-hidden className="block h-[3.4cqh] w-[3.4cqh] rotate-45 border border-gold/80" />
        <span style={EMBOSS}>{book.meta || org.name}</span>
      </span>
    </div>
  );
}

/** Фактура бумаги разворота: едва заметное волокно и тёплый край. */
const PAPER: CSSProperties = {
  backgroundImage: [
    `repeating-linear-gradient(0deg, ${mix("line", 22)} 0 1px, transparent 1px 3px)`,
    `repeating-linear-gradient(90deg, ${mix("paper-deep", 35)} 0 1px, transparent 1px 5px)`,
    `radial-gradient(120% 100% at 50% 50%, transparent 62%, ${mix("paper-deep", 90)})`,
  ].join(", "),
};

/** Текстовая область страницы — в долях ширины страницы (cqw): одинаково на развороте и на листе. */
const TEXT_BOX: CSSProperties = { top: "13cqw", left: "18cqw", right: "18cqw", bottom: "18cqw" };

export function PageView({ data, book, side, style }: { data: PageData; book: ShowBook; side: "left" | "right"; style?: CSSProperties }) {
  const { page, ch, num } = data;
  const main = mainLang(book);
  const second = page.lang === "second" && book.lang2 ? SECOND_LANG[book.lang2] : null;
  const shown = second ?? main;
  const head: ReactNode = page.head ? (
    <header className="mb-[3cqh] flex flex-col gap-[1.2cqh]">
      <span className="text-muted" style={{ fontSize: "2.4cqh" }}>
        {second ? (ch.section2 ?? ch.section) : ch.section}
      </span>
      <span className="font-serif text-ink" style={{ fontSize: "4.4cqh", lineHeight: 1.15 }}>
        {second ? (ch.title2 ?? ch.title) : ch.title}
      </span>
      {(second ? ch.quote2 : ch.quote) && (
        <span className="border-l-4 border-seal pl-[3cqw] font-serif text-ink-soft italic" style={{ fontSize: "2.7cqh", lineHeight: 1.4 }}>
          «{second ? ch.quote2 : ch.quote}»
        </span>
      )}
    </header>
  ) : null;
  return (
    <section
      lang={shown.lang}
      data-page={side}
      data-num={num}
      className={`absolute top-0 h-full overflow-hidden bg-paper text-ink ${side === "left" ? "left-0 rounded-l-md" : "rounded-r-md"}`}
      style={{ containerType: "size", ...PAPER, ...style }}
    >
      <span aria-hidden className={`pointer-events-none absolute inset-y-0 w-[11%] from-ink/18 to-transparent ${side === "left" ? "right-0 bg-linear-to-l" : "left-0 bg-linear-to-r"}`} />
      {/* Поля — от ширины самой страницы (cqw), а не в % от родителя: страница на развороте (родитель — 2 страницы) и на
          поворачивающемся листе (родитель — 1 страница) получают одинаковые поля, текстовую область и шрифт — без прыжка
          текста в конце перелистывания. Значения = прежний вид разворота К1 (6.5 % / 9 % от ширины разворота). */}
      <div className="absolute" style={{ ...TEXT_BOX, containerType: "size" }}>
        <div
          className="relative h-full overflow-hidden"
          style={{ WebkitMaskImage: "linear-gradient(to bottom, black 95%, transparent)", maskImage: "linear-gradient(to bottom, black 95%, transparent)" }}
        >
          {head}
          <p className="font-serif break-words whitespace-pre-line" style={{ fontSize: shown.lang === "ko" ? "2.55cqh" : "2.75cqh", lineHeight: 1.55 }}>
            {page.more ? `${page.text.replace(/[\s.,;:!?…]+$/, "")}…` : page.text}
          </p>
        </div>
      </div>
      <footer className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-[1.3cqw] px-[5.1cqw] pb-[2.35cqh] text-muted" style={{ fontSize: "1.57cqh" }}>
        <span className="min-w-0 flex-1 truncate">{page.more ? shown.more : ""}</span>
        <span data-page-num className="font-serif text-ink-soft" style={{ fontSize: "1.8cqh" }}>
          {num}
        </span>
        <span className="flex-1 text-right">{shown.label}</span>
      </footer>
    </section>
  );
}

/** Оборот листа, у которого на обороте ничего нет (одна страница за раз) — чистая бумага. */
function PaperBack() {
  return <div aria-hidden className="absolute inset-0 rounded-l-md bg-paper" style={PAPER} />;
}

export type Leaf = null | { kind: "cover"; angle: 0 | -180 } | { kind: "turn"; to: number };
// hideLeft: левая страница разворота спрятана — при раскрытии (её ещё несёт обложка) и при закрытии (обложка уносит её
// на правую сторону; иначе после «захлопывания» слева оставалась страница).

/**
 * Разворот (или одна страница) и лист, который поворачивается вокруг корешка.
 *   leaf = cover — обложка лежит справа (angle 0: закрыта / раскрывается) или слева (-180: книга открыта, закрывается);
 *   leaf = turn  — страница между index и to: спереди — правая меньшего разворота, сзади — левая большего; анимирует вызывающий.
 * Каркас — transform/opacity, лист — preserve-3d с backface-visibility: hidden (Safari — с префиксом).
 */
export function BookSpread({
  book,
  tone,
  units,
  index,
  leaf,
  single,
  pw,
  ph,
  hideLeft = false,
  pagesRef,
  leafRef,
}: {
  book: ShowBook;
  tone: string;
  units: readonly Unit[];
  index: number;
  leaf: Leaf;
  single: boolean;
  pw: number;
  ph: number;
  hideLeft?: boolean;
  pagesRef?: Ref<HTMLDivElement>;
  leafRef?: Ref<HTMLDivElement>;
}) {
  const at = (i: number) => units[Math.max(0, Math.min(units.length - 1, i))];
  const cur = at(index);
  if (!cur) return null;
  const turn = leaf?.kind === "turn" && at(leaf.to) && leaf.to !== index ? leaf : null;
  const lo = turn ? at(Math.min(index, turn.to))! : cur;
  const hi = turn ? at(Math.max(index, turn.to))! : cur;
  const face: CSSProperties = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };
  const start = leaf?.kind === "cover" ? leaf.angle : turn ? (turn.to > index ? 0 : -180) : 0;
  const leafKey = leaf?.kind === "cover" ? `cover${leaf.angle}` : turn ? `turn${index}-${turn.to}` : "";

  if (single) {
    return (
      <div ref={pagesRef} data-pages className="relative origin-top-left" style={{ width: pw, height: ph, perspective: Math.round(6 * pw) }}>
        <PageView data={(turn ? hi : cur).l} book={book} side="right" style={{ left: 0, width: pw }} />
        {(leaf?.kind === "cover" || turn) && (
          <div
            key={leafKey}
            ref={leafRef}
            data-leaf={leaf?.kind}
            className="absolute top-0 left-0"
            style={{ width: pw, height: ph, transformOrigin: "left center", transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d", transform: `rotateY(${start}deg)` } as CSSProperties}
          >
            <div className="absolute inset-0" style={face}>
              {leaf?.kind === "cover" ? <Cover book={book} tone={tone} /> : <PageView data={lo.l} book={book} side="right" style={{ left: 0, width: pw }} />}
            </div>
            <div className="absolute inset-0" style={{ ...face, transform: "rotateY(180deg)" }}>
              <PaperBack />
            </div>
          </div>
        )}
      </div>
    );
  }

  const left = turn ? lo.l : cur.l;
  const right = turn ? hi.r : cur.r;
  return (
    <div ref={pagesRef} data-pages className="relative origin-top-left" style={{ width: 2 * pw, height: ph, perspective: Math.round(8 * pw) }}>
      <PageView data={left} book={book} side="left" style={{ width: pw, opacity: hideLeft ? 0 : 1 }} />
      {right && <PageView data={right} book={book} side="right" style={{ left: pw, width: pw }} />}
      {(leaf?.kind === "cover" || turn) && (
        <div
          key={leafKey}
          ref={leafRef}
          data-leaf={leaf?.kind}
          className="absolute top-0"
          style={{ left: pw, width: pw, height: ph, transformOrigin: "left center", transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d", transform: `rotateY(${start}deg)` } as CSSProperties}
        >
          <div className="absolute inset-0" style={face}>
            {leaf?.kind === "cover" ? <Cover book={book} tone={tone} /> : lo.r ? <PageView data={lo.r} book={book} side="right" style={{ left: 0, width: pw }} /> : null}
          </div>
          <div className="absolute inset-0" style={{ ...face, transform: "rotateY(180deg)" }}>
            <PageView data={leaf?.kind === "cover" ? cur.l : hi.l} book={book} side="left" style={{ left: 0, width: pw }} />
          </div>
        </div>
      )}
    </div>
  );
}
