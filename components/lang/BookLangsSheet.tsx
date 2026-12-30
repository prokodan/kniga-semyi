"use client";
// Л2c (#1336, флаг book_any_lang): содержимое листа «Книга для внуков» на /start — любые 1–2 языка книги из реестра.
// Первое касание — основной язык (метка «1»), второе — второй (метка «2»), повторное касание — снять (основной снят —
// второй становится основным); при двух выбранных касание третьего заменяет второй. Превью меняется сразу: одна
// страница «Тамырлар» или разворот «Тамырлар | Корни» (названия главы «Корни» на языках книги, lib/book/display.ts).
// Анимации — как у листа Л1c (CSS, 200–240 мс), prefers-reduced-motion — без них. Кнопки ≥ 48 px, только токены v3.
import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import { blockTitle, langOwnName } from "@/lib/book/display";
import type { BookLang } from "@/lib/types";

/** Следующий выбор после касания языка (чистая функция — её проверяет тест). */
export function tapBookLang(
  picked: readonly BookLang[],
  lang: BookLang,
): BookLang[] {
  if (picked.includes(lang)) return picked.filter((l) => l !== lang);
  if (picked.length < 2) return [...picked, lang];
  return [picked[0]!, lang];
}

const fade =
  "transition-opacity duration-[180ms] ease-out starting:opacity-0 motion-reduce:transition-none";
const slide =
  "transition-[transform,opacity] duration-[240ms] ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none";

export function BookLangsSheet({
  langs,
  value,
  onChange,
  price,
}: {
  langs: readonly BookLang[];
  value: string;
  onChange: (id: string) => void;
  price: string;
}) {
  const { t } = useT();
  const initial = value
    .split(",")
    .filter((l): l is BookLang => (langs as readonly string[]).includes(l));
  const [picked, setPicked] = useState<BookLang[]>(initial);
  const tap = (l: BookLang) => {
    const next = tapBookLang(picked, l);
    setPicked(next);
    // в форму уходит только непустой выбор: книга без языка не бывает
    if (next.length) onChange(next.join(","));
  };
  return (
    <div className="flex flex-col gap-4" data-testid="sheet-book-any">
      <p className="text-body-v3 text-ink-soft">{t("bookAny.sheet.lead")}</p>
      <div
        className="grid grid-cols-1 gap-2 sm:grid-cols-2"
        role="group"
        aria-label={t("bookAny.sheet.title")}
      >
        {langs.map((l) => {
          const n = picked.indexOf(l);
          const on = n >= 0;
          return (
            <button
              key={l}
              type="button"
              onClick={() => tap(l)}
              aria-pressed={on}
              data-testid={`book-lang-${l}`}
              data-order={on ? n + 1 : undefined}
              className={`flex min-h-14 items-center justify-between gap-3 rounded-card-v3 border px-4 text-left text-body-v3 transition-colors duration-[120ms] motion-reduce:transition-none ${
                on
                  ? "border-copper bg-linen font-semibold text-walnut"
                  : "border-line bg-paper text-ink-soft"
              }`}
            >
              <span lang={l}>{langOwnName(l)}</span>
              {on ? (
                <span
                  key={`${l}-${n}`}
                  className={`${fade} flex items-center gap-2 text-sm`}
                >
                  <span className="text-ink-soft">
                    {t(n === 0 ? "bookAny.sheet.main" : "bookAny.sheet.second")}
                  </span>
                  <span
                    aria-hidden
                    className="flex size-8 items-center justify-center rounded-full bg-copper font-bold text-paper"
                  >
                    {n + 1}
                  </span>
                </span>
              ) : (
                <span
                  aria-hidden
                  className="size-8 rounded-full border border-line"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-ink-soft">
          {t("bookAny.sheet.preview")}
        </p>
        {picked.length ? (
          <div
            key={picked.join(",")}
            className={`${slide} grid gap-0 overflow-hidden rounded-card-v3 border border-line bg-linen ${picked.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}
            data-testid="book-preview"
            data-mode={picked.length > 1 ? "spread" : "mono"}
          >
            {picked.map((l, i) => (
              <div
                key={l}
                lang={l}
                className={`flex flex-col gap-2 px-4 py-5 ${i > 0 ? "border-l border-line" : ""}`}
              >
                <span className="text-xs tracking-widest text-copper uppercase">
                  1
                </span>
                <span
                  className={`font-display text-2xl font-semibold text-walnut ${l === "ko" ? "break-keep" : ""}`}
                >
                  {blockTitle("roots", l)}
                </span>
                <span
                  aria-hidden
                  className="h-1.5 w-11/12 rounded-full bg-line"
                />
                <span
                  aria-hidden
                  className="h-1.5 w-10/12 rounded-full bg-line"
                />
                <span
                  aria-hidden
                  className="h-1.5 w-8/12 rounded-full bg-line"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-body-v3 text-seal" role="status">
            {t("bookAny.sheet.none")}
          </p>
        )}
        {picked.length > 1 ? (
          <p
            className={`${fade} text-center font-display text-lg text-ink-soft`}
            data-testid="book-preview-title"
          >
            {picked.map((l, i) => (
              <span key={l} lang={l}>
                {i > 0 ? " | " : ""}
                {blockTitle("roots", l)}
              </span>
            ))}
          </p>
        ) : null}
      </div>
      <p className="text-body-v3 text-ink-soft" data-testid="sheet-book-later">
        {t("bookAny.sheet.one", { price })}
      </p>
    </div>
  );
}
