"use client";
// П4 (docs/v3/PRINT.md §3.1): «Печатная книга» — издание, страна и число экземпляров → «примерно» → макет и подтверждение → точная цена и
// оплата. Экран шлёт только выбор: цену каждый раз называет сервер. Ответ на старый выбор не показываем: последний запрос важнее.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { EMPTY_DELIVERY } from "@/components/pay/DeliveryFields";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { SlowNote } from "@/components/ui/form";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { useT } from "@/lib/i18n/client";
import { answerIn, errorText } from "@/lib/net-error";
import { formatKzt } from "@/lib/payments/plans";
import { COPIES_MAX, type PrintKind } from "@/lib/print/types";
import { PrintPay } from "./PrintPay";
import type { EstimateWhy, PrintBookView } from "./types";

export interface PrintCls {
  section: string;
  h2: string;
  price: string;
  /** «Примерно N ₸»: на телефоне слово и сумма могут встать в две строки, сама сумма не рвётся */
  about: string;
  note: string;
  primary: string;
  secondary: string;
  field: string;
  apply: string;
  label: string;
  choice: (on: boolean) => string;
  radio: (on: boolean) => string;
  soft: (on: boolean) => string;
}
const LEGACY: PrintCls = {
  section: cardCls("paper", "md", "flex flex-col gap-4"),
  h2: "font-serif text-2xl",
  price: "font-serif text-4xl",
  about: "font-serif text-3xl sm:text-4xl",
  note: cardCls("deep", "md", "text-ink"),
  primary: buttonCls("primary", "lg", `button w-full ${MAIN}`),
  secondary: buttonCls("secondary", "md", "w-full"),
  field: "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-2 text-ink",
  apply: buttonCls("secondary", "md", "shrink-0"),
  label: "font-semibold text-ink",
  choice: (on: boolean) => `press flex min-h-14 cursor-pointer items-start gap-3 rounded-card border p-4 ${on ? "border-seal bg-paper-deep" : "border-line bg-paper"}`,
  radio: () => "mt-1 size-5 shrink-0 accent-seal",
  soft: () => "text-ink-soft",
};
const V3: PrintCls = {
  section: SHOP_V3.card,
  h2: SHOP_V3.h2,
  price: `text-5xl ${SHOP_V3.price}`,
  about: "font-display text-4xl font-semibold sm:text-5xl",
  note: SHOP_V3.note,
  primary: SHOP_V3.primary,
  secondary: SHOP_V3.secondary,
  field: "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-2 text-walnut",
  apply: `${SHOP_V3.secondaryInline} shrink-0`,
  label: "font-semibold text-walnut",
  choice: (on) => `${SHOP_V3.choice(on)} items-start gap-3 p-5`,
  radio: SHOP_V3.radio,
  soft: SHOP_V3.choiceSoft,
};

/** Пока макет собирается, спрашиваем сервер сами. */
const POLL_MS = 4_000;

interface Ask {
  country: string;
  kind: PrintKind;
  copies: number;
}

export interface PrintBookProps {
  token: string;
  v3: boolean;
  kinds: readonly PrintKind[];
  /** Страны на языке экрана — с сервера: телефон мог бы назвать и расставить их иначе */
  countries: readonly { code: string; name: string }[];
  start: Ask;
  initial: PrintBookView;
  /** Готовых глав нет — печатать пока нечего */
  noChapters: boolean;
  /** Главы есть, но не все */
  partial: boolean;
  /** За электронную книгу уже платили: её зачтём */
  credit: boolean;
  /** Код центра или промокод из ссылки — подставлен */
  code: string | null;
}

export function PrintBook({ token, v3, kinds, countries, start, initial, noChapters, partial, credit, code }: PrintBookProps) {
  const c = v3 ? V3 : LEGACY;
  const { t, tp, locale } = useT();
  const [ask, setAsk] = useState<Ask>(start);
  const [view, setView] = useState<PrintBookView>(initial);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<"request" | "confirm" | "notify" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const turn = useRef(0);
  // Адрес и код не теряются, когда семья меняет число книг: «Доставка и оплата» тогда считается заново
  const [delivery, setDelivery] = useState(EMPTY_DELIVERY);
  const [codeNow, setCodeNow] = useState(code);

  const post = useCallback(
    async (path: string, body: unknown) => {
      const res = await fetch(`/api/print-family/${path}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify(body),
        signal: answerIn(),
      });
      const data = (await res.json().catch(() => ({}))) as { view?: PrintBookView; message?: string };
      return { ok: res.ok, status: res.status, data };
    },
    [token],
  );
  const say = useCallback((e: unknown) => errorText(e, t("act.err.net"), t("pf.err")), [t]);

  const load = useCallback(
    async (next: Ask, quiet = false) => {
      const mine = ++turn.current;
      if (!quiet) {
        setLoading(true);
        setError(null);
      }
      try {
        const r = await post("view", next);
        if (turn.current !== mine) return;
        if (!r.ok || !r.data.view) throw new Error(r.data.message ?? t("pf.err"));
        setView(r.data.view);
      } catch (e) {
        if (turn.current === mine && !quiet) setError(say(e));
      } finally {
        if (turn.current === mine) setLoading(false);
      }
    },
    [post, say, t],
  );

  const choose = (part: Partial<Ask>) => {
    const next = { ...ask, ...part };
    setAsk(next);
    void load(next);
  };

  const building = view.state === "estimate" && view.why === "building";
  useEffect(() => {
    if (!building) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load(ask, true);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [building, ask, load]);

  /** Нажатие: одно за раз, после ответа перечитываем цену и макет. */
  async function press(what: "request" | "confirm" | "notify", path: string, body: unknown) {
    if (busy) return;
    setBusy(what);
    setError(null);
    try {
      const r = await post(path, body);
      if (!r.ok && r.status !== 409) throw new Error(r.data.message ?? t("pf.err"));
      await load(ask);
      if (!r.ok) setError(r.data.message ?? t("pf.err"));
    } catch (e) {
      setError(say(e));
    } finally {
      setBusy(null);
    }
  }

  const price = view.state === "estimate" || view.state === "exact" ? view.price : null;
  const file = view.state === "exact" ? view.file : null;
  const pdf = (part: "block" | "cover") => `/api/print-family/file?token=${encodeURIComponent(token)}&id=${file?.id ?? ""}&part=${part}`;
  const day = (iso: string) => new Date(iso).toLocaleDateString(locale === "ru" ? "ru-RU" : locale, { day: "numeric", month: "long", timeZone: "Asia/Almaty" });

  return (
    <div className="flex flex-col gap-6" data-testid="print-book" data-state={view.state}>
      <section className={c.section} aria-labelledby="pf-choice">
        <h2 id="pf-choice" className={c.h2}>
          {t("pf.choice.title")}
        </h2>
        {kinds.length > 1 ? (
          <fieldset className="flex flex-col gap-3">
            <legend className={`mb-2 ${c.label}`}>{t("pf.kind")}</legend>
            {kinds.map((k) => {
              const on = k === ask.kind;
              return (
                <label key={k} className={c.choice(on)}>
                  <input type="radio" name="print-kind" value={k} checked={on} onChange={() => choose({ kind: k })} className={c.radio(on)} />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="font-semibold">{t(`pf.kind.${k}`)}</span>
                    <span className={c.soft(on)}>{t(`pf.kind.${k}Note`)}</span>
                  </span>
                </label>
              );
            })}
          </fieldset>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor="pf-country" className={c.label}>
              {t("pf.country")}
            </label>
            <select id="pf-country" value={ask.country} onChange={(e) => choose({ country: e.target.value })} className={c.field} data-testid="print-country">
              {countries.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor="pf-copies" className={c.label}>
              {t("pf.copies")}
            </label>
            <select id="pf-copies" value={ask.copies} onChange={(e) => choose({ copies: Number(e.target.value) })} className={c.field} data-testid="print-copies">
              {Array.from({ length: COPIES_MAX }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div aria-live="polite" aria-busy={loading || undefined} className={`flex flex-col gap-2 ${loading ? "opacity-60" : ""}`}>
          {price ? (
            <>
              <p className={`${view.state === "exact" ? c.price : c.about} pt-2`} data-testid="print-price" data-exact={view.state === "exact" ? "yes" : "no"}>
                {view.state === "exact" ? formatKzt(price.totalKzt) : t("pf.about", { price: formatKzt(price.totalKzt) })}
              </p>
              {price.copies > 1 ? <p className="text-ink-soft">{t("pf.copies.split", { first: formatKzt(price.firstKzt), next: formatKzt(price.copyKzt) })}</p> : null}
              {view.state === "exact" ? (
                <>
                  {view.beforeKzt !== null ? (
                    <p role="status" className={c.note} data-testid="print-was">
                      <strong>{t("pay.price.title")}</strong> {t("pay.price.line", { was: formatKzt(view.beforeKzt), now: formatKzt(price.totalKzt) })}
                    </p>
                  ) : null}
                  <p className="text-ink-soft" data-testid="print-until">
                    {t("pf.until", { date: day(view.expiresAt) })}
                  </p>
                </>
              ) : (
                <p className="text-ink-soft">{t("pf.about.note")}</p>
              )}
              <p className="text-ink-soft">{t("pf.final")}</p>
              {credit ? <p className="text-jade">{t("pf.credit")}</p> : null}
            </>
          ) : view.state === "soon" ? (
            <div className="flex flex-col gap-3" data-testid="print-soon">
              <p className={v3 ? SHOP_V3.h3 : "font-serif text-xl"}>{t("pf.country.soon")}</p>
              <p className="text-ink-soft">{t("pf.country.soonText")}</p>
              {view.notified ? (
                <p role="status" className="text-jade" data-testid="print-notified">
                  {t("pf.country.notified")}
                </p>
              ) : (
                <button type="button" onClick={() => void press("notify", "interest", { country: ask.country })} disabled={busy !== null || loading} className={c.primary} data-testid="print-notify">
                  {t("pf.country.notify")}
                </button>
              )}
            </div>
          ) : (
            <p className={c.note} data-testid={view.state === "review" ? "print-review" : "print-closed"}>
              {t(view.state === "review" ? "pf.review" : "pf.closed")}
            </p>
          )}
        </div>
      </section>

      {price ? (
        <section className={c.section} aria-labelledby="pf-layout" data-testid="print-layout">
          <h2 id="pf-layout" className={c.h2}>
            {t("pf.layout")}
          </h2>
          {file ? (
            <>
              <p className="text-ink" data-testid="print-pages">
                {t("pf.layout.ready")} {tp("pf.pages", file.pages)}
              </p>
              <p className="text-ink-soft">{t("pf.layout.look")}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <a href={pdf("block")} target="_blank" rel="noreferrer" className={c.secondary} data-testid="print-open-block">
                  {t("pf.layout.block")}
                </a>
                <a href={pdf("cover")} target="_blank" rel="noreferrer" className={c.secondary} data-testid="print-open-cover">
                  {t("pf.layout.cover")}
                </a>
              </div>
              {file.photosSmall > 0 ? (
                <p className={c.note} data-testid="print-photos-small">
                  {t("pf.layout.photos")}
                </p>
              ) : null}
              {partial ? <p className={c.note}>{t("pf.partial")}</p> : null}
              {file.confirmed ? null : (
                <p className="text-ink" data-testid="print-frozen">
                  {t("pf.frozen")}
                </p>
              )}
              {file.confirmed ? (
                <p role="status" className="font-semibold text-jade" data-testid="print-confirmed">
                  {t("pf.layout.confirmed")}
                </p>
              ) : (
                <button type="button" onClick={() => void press("confirm", "confirm", { fileId: file.id })} disabled={busy !== null || loading} className={c.primary} data-testid="print-confirm">
                  {busy === "confirm" ? t("pay.checking") : t("pf.layout.confirm")}
                </button>
              )}
            </>
          ) : view.state === "estimate" ? (
            <LayoutAhead c={c} why={view.why} token={token} noChapters={noChapters} partial={partial} busy={busy !== null || loading} onRequest={() => void press("request", "file", { kind: ask.kind })} />
          ) : null}
        </section>
      ) : null}

      {error ? (
        <p role="alert" className="text-danger" data-testid="print-error">
          {error}
        </p>
      ) : null}
      <SlowNote busy={busy !== null || loading} className="text-ink-soft" />

      {view.state === "exact" && view.file.confirmed ? (
        <PrintPay
          // другой выбор, цена или макет — новый расчёт и новый заказ
          key={`${ask.country}|${ask.kind}|${ask.copies}|${view.file.id}|${view.price.totalKzt}`}
          c={c}
          v3={v3}
          token={token}
          ask={ask}
          fileId={view.file.id}
          initialCode={codeNow}
          onCode={setCodeNow}
          delivery={delivery}
          onDelivery={setDelivery}
          waiting={loading}
          onStale={() => void load(ask)}
        />
      ) : null}
    </div>
  );
}

/** Макета ещё нет: что сделать сейчас. Каждая ветка — выход, а не тупик. */
function LayoutAhead({ c, why, token, noChapters, partial, busy, onRequest }: { c: PrintCls; why: EstimateWhy; token: string; noChapters: boolean; partial: boolean; busy: boolean; onRequest: () => void }) {
  const { t } = useT();
  const enc = encodeURIComponent(token);
  if (why === "digital_first") {
    return (
      <>
        <p className="text-ink">{t("pf.why.digital_first")}</p>
        <Link href={`/checkout/${enc}`} className={c.primary} data-testid="print-digital-first">
          {t("pf.digital.cta")}
        </Link>
      </>
    );
  }
  if (noChapters) {
    return (
      <>
        <p className="text-ink">{t("pf.noChapters")}</p>
        <Link href={`/f/${enc}`} className={c.secondary}>
          {t("nav.toBook")}
        </Link>
      </>
    );
  }
  if (why === "files_off") return <p className="text-ink">{t("pf.layout.off")}</p>;
  if (why === "building") {
    return (
      <p role="status" className={c.note} data-testid="print-building">
        {t("pf.why.building")}
      </p>
    );
  }
  return (
    <>
      <p className="text-ink">{t(`pf.why.${why}`)}</p>
      {partial ? <p className={c.note}>{t("pf.partial")}</p> : null}
      <button type="button" onClick={onRequest} disabled={busy} className={c.primary} data-testid="print-request">
        {t(why === "not_started" ? "pf.layout.request" : "pf.layout.again")}
      </button>
    </>
  );
}
