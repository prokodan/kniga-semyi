"use client";
// Л2d (флаг lang_add_sheet, макет LangAdd): «Языки книги» на странице семьи — чипы языков, которые уже есть, и «+ Добавить язык»
// → лист снизу с поиском: «Рекомендуем вашей семье» (язык рассказа, традиции) сверху, «Все языки» ниже; у каждого статус
// «можно добавить» / «скоро» и цена. «Можно» ведёт в прежний заказ языка extra.lang (/checkout/<токен>/lang?add=<код>:
// согласие → оплата → право extra.lang.<код>). Права — у сервера: блок рисуется, только если у ссылки есть «pay».
// Только токены v3 (страница семьи в виде design_v3), кнопки ≥ 48 px. Масштабируется на десятки языков: поиск и прокрутка.
import Link from "next/link";
import { useState } from "react";
import { LangSheet } from "@/components/lang/LangSheet";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";
import { matchLang, type AddLangOption, type AddLangView } from "./add-lang";

export interface AddLangSheetProps {
  token: string;
  view: AddLangView;
  /** цена языка книги (prices: extra.lang) */
  priceKzt: number;
}

export function AddLangSheet({ token, view, priceKzt }: AddLangSheetProps) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const enc = encodeURIComponent(token);
  const recommended = view.recommended.filter((x) => matchLang(x, q));
  const all = view.all.filter((x) => matchLang(x, q));

  const row = (x: AddLangOption) => {
    const why = x.why ? t(x.why === "spoken" ? "lang.add.why.spoken" : "lang.add.why.culture") : null;
    const status = x.status === "can" ? <span className="text-jade">{t("lang.add.can")}</span> : <span className="text-copper">{t("lang.add.soon")}</span>;
    const body = (
      <>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-lg font-semibold" lang={x.code}>
            {x.native}
          </span>
          <span className="text-body-v3 text-ink-soft">
            {why ? `${why} · ` : ""}
            {status}
          </span>
        </span>
        {x.status === "can" ? <span className="shrink-0 whitespace-nowrap font-semibold">{formatKzt(priceKzt)}</span> : null}
      </>
    );
    const cls = "flex min-h-14 items-center gap-3 border-t border-line py-3";
    return x.status === "can" ? (
      <li key={x.code}>
        <Link
          href={`/checkout/${enc}/lang?add=${x.code}`}
          className={`press ${cls} text-walnut active:bg-linen`}
          aria-label={t("lang.add.add", { lang: x.native, price: formatKzt(priceKzt) })}
          data-testid={`lang-add-${x.code}`}
        >
          {body}
        </Link>
      </li>
    ) : (
      <li key={x.code} className={`${cls} opacity-80`} data-testid={`lang-soon-${x.code}`}>
        {body}
      </li>
    );
  };

  const group = (title: string, items: AddLangOption[], testId: string) =>
    items.length ? (
      <section className="flex flex-col" data-testid={testId}>
        <h3 className="pb-2 text-sm font-semibold uppercase tracking-[0.1em] text-seal">{title}</h3>
        <ul className="flex flex-col">{items.map(row)}</ul>
      </section>
    ) : null;

  return (
    <section className="flex flex-col gap-3 rounded-card-v3 border border-line bg-paper p-5 text-walnut" aria-labelledby="book-langs" data-testid="lang-add">
      <h2 id="book-langs" className="font-display text-2xl font-bold">
        {t("lang.add.title")}
      </h2>
      <ul className="flex flex-wrap gap-2" data-testid="lang-chips">
        {view.chips.map((c) => (
          <li key={c.code} className="flex min-h-12 items-center rounded-full bg-walnut px-4 font-semibold text-paper">
            <span lang={c.code}>{c.native}</span>
            {c.spoken ? <span className="font-normal">&nbsp;· {t("lang.add.spokenMark")}</span> : null}
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="press flex min-h-12 items-center rounded-full border-[1.5px] border-dashed border-copper px-4 font-semibold text-copper"
            data-testid="lang-add-open"
          >
            {t("lang.add.open")}
          </button>
        </li>
      </ul>
      <p className="text-body-v3 text-ink-soft">{t("lang.add.lead")}</p>

      <LangSheet open={open} onClose={() => setOpen(false)} title={t("lang.add.sheet")} doneLabel={t("lang.add.done")} closeLabel={t("lang.add.close")} testId="sheet-lang-add">
        <label className="sr-only" htmlFor="lang-add-search">
          {t("lang.add.search")}
        </label>
        <input
          id="lang-add-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("lang.add.search")}
          className="min-h-12 rounded-card-v3 border border-line bg-paper px-4 text-lg text-walnut"
          data-testid="lang-add-search"
        />
        {group(t("lang.add.recommended"), recommended, "lang-add-recommended")}
        {group(t("lang.add.all"), all, "lang-add-all")}
        {!recommended.length && !all.length ? <p className="text-body-v3 text-ink-soft">{t("lang.add.none")}</p> : null}
      </LangSheet>
    </section>
  );
}
