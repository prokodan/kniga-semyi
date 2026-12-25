"use client";
// #231 (флаг lang_kk): «Языки книги» на странице семьи — RU + KR / RU + KZ / только RU, одна цена.
// Сервер решает, показывать ли блок (флаг), и передаёт текущий выбор; сохранение — PATCH /api/families/<токен>/langs.
// #306 (флаг lang_change, проп `change`): выбор другого варианта ведёт на экран согласия /consent/<токен>/langs (галочка
// «Согласен»); после первой готовой главы варианты закрыты — только «Добавить язык» → /checkout/<токен>/lang (демо-оплата).
// #414 п. 4 (флаг family_review, проп `compact`): после первой готовой главы неактивный выбор не показываем — остаются
// «Добавить язык» и «Добавлено: …» (проверочный вариант; позже — в «Допах» и на странице сборки).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatKzt } from "@/lib/payments/plans";
import { LANG_LOCK_WARNING, type AddLangOffer } from "@/lib/payments/langs";
import { BOOK_LANG_CHOICES, type BookLangChoice } from "@/lib/pipeline/langs";
import type { BookLangRow } from "@/lib/book/lang-rows";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";
import { phrase } from "@/lib/i18n/phrases";

export interface BookLangsChange {
  /** Первая (бесплатная) глава готова — базовые языки не меняются */
  locked: boolean;
  /** Докупленные языки: «казахский» */
  extras: string[];
  offers: AddLangOffer[];
  /** #1932: варианты — нынешняя пара семьи (с галочкой), прежние и обычные (lib/book/lang-rows.ts) */
  rows: BookLangRow[];
}

export function BookLangs({
  token,
  current,
  change,
  compact = false,
}: {
  token: string;
  current: BookLangChoice | null;
  change?: BookLangsChange;
  /** #414 п. 4: после первой главы — только «Добавить язык» без неактивного выбора */
  compact?: boolean;
}) {
  if (change?.locked && compact) return <BookLangsAddOnly token={token} change={change} />;
  if (change) return <BookLangsChangeable token={token} change={change} />;
  return <BookLangsFree token={token} current={current} />;
}

/** #306: «Языки книги» с согласием, блокировкой и «Добавить язык». */
function BookLangsChangeable({ token, change }: { token: string; change: BookLangsChange }) {
  const { t, locale } = useT();
  const enc = encodeURIComponent(token);
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4" aria-labelledby="book-langs">
      <h2 id="book-langs" className="font-serif text-xl">
        {t("pay.langs.title")}
      </h2>
      <p className="text-sm text-ink-soft">{t("pay.langs.hint")}</p>
      {change.locked ? (
        <p className="rounded-card bg-paper-deep p-3 text-sm text-ink-soft">
          {t("pay.langs.locked")}
        </p>
      ) : (
        <p className="rounded-card border border-gold bg-paper-deep p-3 text-sm text-ink-soft">
          <strong>{t("pay.important")}</strong> {phrase(locale, LANG_LOCK_WARNING)}
        </p>
      )}
      <div role="radiogroup" aria-labelledby="book-langs" className="flex flex-col gap-2">
        {change.rows.map((c) => {
          const on = c.on;
          const body = (
            <>
              <span className="text-lg font-semibold">
                {on ? "✓ " : ""}
                {c.hint ? phrase(locale, c.label) : c.label}
              </span>
              {c.hint ? <span className="text-sm text-muted">{phrase(locale, c.hint)}</span> : null}
            </>
          );
          const cls = `flex min-h-12 flex-col items-start rounded-card border px-4 py-3 text-left ${on ? "border-seal bg-paper-deep" : "border-line bg-paper"}`;
          if (on || change.locked) {
            return (
              <div key={c.id} role="radio" aria-checked={on} aria-disabled={!on} className={`${cls} ${on ? "" : "opacity-60"}`}>
                {body}
              </div>
            );
          }
          return (
            <Link key={c.id} role="radio" aria-checked={false} href={`/consent/${enc}/langs?to=${encodeURIComponent(c.id)}`} className={cls}>
              {body}
            </Link>
          );
        })}
      </div>
      {change.extras.length > 0 && <p className="text-sm text-jade">{t("pay.langs.added", { list: change.extras.map((n) => phrase(locale, n)).join(", ") })}</p>}
      {change.locked &&
        change.offers.map((o) => (
          <Link
            key={o.lang}
            href={`/checkout/${enc}/lang?add=${o.lang}`}
            className="button flex min-h-12 items-center justify-between gap-3 rounded-button border border-seal bg-paper px-4 py-3 font-semibold text-seal"
          >
            <span>{phrase(locale, o.label)}</span>
            <span>{formatKzt(o.priceKzt)}</span>
          </Link>
        ))}
    </section>
  );
}

/** #414 п. 4: языки уже закрыты первой главой — только «Добавить язык» (и что уже добавлено). Нечего предложить — ничего. */
function BookLangsAddOnly({ token, change }: { token: string; change: BookLangsChange }) {
  const { t, locale } = useT();
  if (change.offers.length === 0 && change.extras.length === 0) return null;
  const enc = encodeURIComponent(token);
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4" aria-labelledby="book-langs">
      <h2 id="book-langs" className="font-serif text-xl">
        {t("pay.lang.oneMore")}
      </h2>
      {change.extras.length > 0 && <p className="text-sm text-jade">{t("pay.langs.added", { list: change.extras.map((n) => phrase(locale, n)).join(", ") })}</p>}
      {change.offers.length > 0 && <p className="text-sm text-ink-soft">{t("pay.langs.addNote")}</p>}
      {change.offers.map((o) => (
        <Link
          key={o.lang}
          href={`/checkout/${enc}/lang?add=${o.lang}`}
          className="button flex min-h-12 items-center justify-between gap-3 rounded-button border border-seal bg-paper px-4 py-3 font-semibold text-seal"
        >
          <span>{phrase(locale, o.label)}</span>
          <span>{formatKzt(o.priceKzt)}</span>
        </Link>
      ))}
    </section>
  );
}

function BookLangsFree({ token, current }: { token: string; current: BookLangChoice | null }) {
  const { t, locale } = useT();
  const router = useRouter();
  const [value, setValue] = useState<BookLangChoice | null>(current);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  async function choose(id: BookLangChoice) {
    if (busy || id === value) return;
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch(`/api/families/${encodeURIComponent(token)}/langs`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ langs: id }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; queued?: number };
      if (!res.ok) throw new Error(data.message ?? t("pay.err.save"));
      setValue(id);
      setNote({
        ok: true,
        text: data.queued ? t("pay.langs.savedQueued", { n: data.queued }) : t("pay.langs.saved"),
      });
      router.refresh();
    } catch (e) {
      setNote({ ok: false, text: errorText(e, t("act.err.net"), t("pay.err.save")) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4" aria-labelledby="book-langs">
      <h2 id="book-langs" className="font-serif text-xl">
        {t("pay.langs.title")}
      </h2>
      <p className="text-sm text-ink-soft">{t("pay.langs.hint")}</p>
      <div role="radiogroup" aria-labelledby="book-langs" className="flex flex-col gap-2">
        {BOOK_LANG_CHOICES.map((c) => {
          const on = value === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={busy}
              onClick={() => void choose(c.id)}
              className={`flex min-h-12 flex-col items-start rounded-card border px-4 py-3 text-left disabled:opacity-60 ${on ? "border-seal bg-paper-deep" : "border-line bg-paper"}`}
            >
              <span className="text-lg font-semibold">
                {on ? "✓ " : ""}
                {phrase(locale, c.label)}
              </span>
              <span className="text-sm text-muted">{phrase(locale, c.hint)}</span>
            </button>
          );
        })}
      </div>
      {note && <p className={`text-sm ${note.ok ? "text-jade" : "text-danger"}`}>{note.text}</p>}
    </section>
  );
}
