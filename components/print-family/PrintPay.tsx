"use client";
// П4 (docs/v3/PRINT.md §3.4): «Доставка и оплата» печатной книги. Сумму считает только сервер: сколько платить, зачёт и скидка — из расчёта
// /api/checkout (preview). Сумма с экрана уходит с заказом: разошлась — оплаты нет, показываем «было / стало» и ждём согласия.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DeliveryFields, focusDelivery } from "@/components/pay/DeliveryFields";
import { PriceChanged, priceChangeOf, type PriceChange } from "@/components/pay/PriceChanged";
import { SlowNote } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { answerIn, isLate } from "@/lib/net-error";
import { checkDelivery, type Delivery, type DeliveryField } from "@/lib/payments/delivery";
import { formatKzt } from "@/lib/payments/plans";
import type { QuoteLine } from "@/lib/payments/pricing";
import { creditLabel, discountLabel, payErrorText, payFailText } from "@/lib/payments/screen";
import { MAIN_ZONE, type PrintKind } from "@/lib/print/types";
import type { PrintCls } from "./PrintBook";
import { PLAN_OF_KIND } from "./types";

type CodeAs = "code" | "promo";
interface Quote {
  amountKzt: number;
  lines: QuoteLine[];
  community: string | null;
  promo: { label: string; applied: boolean; discountKzt: number; kept: boolean; message: string | null; gift: boolean; code: string } | null;
}

/** Отказ расчёта: ответ сервера с кодом. */
class QuoteError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Эти отказы — про макет или цену, а не про код: экран выше перечитает их сам. */
const STALE = new Set(["print_file", "print_closed", "print_soon"]);

/** Имя полей доставки: по нему и рисуем их, и ведём к первому пустому */
const FIELDS = "print-to";

export function PrintPay({
  c,
  v3,
  token,
  ask,
  fileId,
  initialCode,
  onCode,
  delivery,
  onDelivery,
  waiting,
  onStale,
}: {
  c: PrintCls;
  v3: boolean;
  token: string;
  ask: { country: string; kind: PrintKind; copies: number };
  fileId: string;
  initialCode: string | null;
  /** Код сработал: сменят число книг — подставим его снова */
  onCode: (code: string) => void;
  /** Адрес живёт выше: смена числа книг его не стирает */
  delivery: Delivery;
  onDelivery: (next: (prev: Delivery) => Delivery) => void;
  /** Наверху считается другой выбор — платить пока нельзя */
  waiting: boolean;
  onStale: () => void;
}) {
  const { t } = useT();
  const router = useRouter();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [text, setText] = useState(initialCode ?? "");
  const [used, setUsed] = useState<{ as: CodeAs; value: string } | null>(null);
  const [codeSay, setCodeSay] = useState<{ good: boolean; text: string; gift?: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [bad, setBad] = useState<DeliveryField[]>([]);
  const [change, setChange] = useState<PriceChange | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sending = useRef(false);
  const idemKey = useRef<string | null>(null);

  const { country, kind, copies } = ask;
  const send = useCallback(
    async (body: Record<string, unknown>) => {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ plan: PLAN_OF_KIND[kind], print: { country, zone: MAIN_ZONE, copies, fileId }, ...body }),
        signal: answerIn(),
      });
      return { ok: res.ok, status: res.status, data: (await res.json().catch(() => ({}))) as Record<string, unknown> & { error?: string; message?: string } };
    },
    [token, country, kind, copies, fileId],
  );

  const count = useCallback(
    async (code: { as: CodeAs; value: string } | null): Promise<Quote> => {
      const r = await send({ preview: true, ...(code ? { [code.as]: code.value } : {}) });
      const q = r.data.preview as Quote | undefined;
      if (!r.ok || !q) throw new QuoteError(r.data.error ?? "", r.data.message ?? t("pf.err"));
      return q;
    },
    [send, t],
  );

  /** Код один на поле: сначала как код общины или центра, затем как промокод. */
  const apply = useCallback(
    async (value: string) => {
      setChecking(true);
      setCodeSay(null);
      idemKey.current = null;
      setChange(null);
      try {
        let last: unknown = null;
        for (const as of ["code", "promo"] as const) {
          try {
            const q = await count({ as, value });
            const p = q.promo;
            if (as === "promo" && !p) throw new QuoteError("", t("api.promo.notValid"));
            if (p?.gift) {
              setCodeSay({ good: false, text: t("pay.promo.giftCode"), gift: p.code });
              return;
            }
            const kept = as === "promo" ? p!.kept || !p!.applied : !q.lines.some((l) => l.rule?.startsWith("community:") || l.centerPrint);
            setQuote(q);
            setUsed({ as, value });
            onCode(value);
            setCodeSay({ good: !kept, text: kept ? (p?.message ?? t("api.promo.kept")) : p ? t("pay.promo.applied", { label: p.label, amount: formatKzt(p.discountKzt) }) : t("pf.code.ok") });
            return;
          } catch (e) {
            last = e;
            if (!(e instanceof QuoteError)) break;
            if (e.code === "print_review") {
              // Прибыль ниже минимальной только с этим кодом: без него семья платит как обычно
              setUsed(null);
              setCodeSay({ good: false, text: t("pf.code.no") });
              setQuote(await count(null));
              return;
            }
          }
        }
        setUsed(null);
        setCodeSay({ good: false, text: last instanceof QuoteError ? last.message : payErrorText(last, t, "pf.err") });
        setQuote(await count(null));
      } catch (e) {
        setCodeSay({ good: false, text: payErrorText(e, t, "pf.err") });
      } finally {
        setChecking(false);
      }
    },
    [count, onCode, t],
  );

  const load = useCallback(async () => {
    setFailed(null);
    try {
      setQuote(await count(null));
    } catch (e) {
      if (e instanceof QuoteError && STALE.has(e.code)) onStale();
      setFailed(e instanceof QuoteError && e.code === "print_review" ? t("pf.review") : payErrorText(e, t, "pf.err"));
    }
  }, [count, onStale, t]);

  // Расчёт — при открытии раздела; подставленный код центра или ссылки проверяем сразу
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    void load().then(() => (initialCode ? apply(initialCode) : undefined));
  }, [load, apply, initialCode]);

  const total = change?.nowKzt ?? quote?.amountKzt ?? null;

  const done = () => {
    sending.current = false;
    setBusy(false);
  };

  async function pay() {
    if (sending.current || total === null || waiting || checking) return;
    const to = checkDelivery(delivery);
    setBad(to.bad);
    if (to.bad.length) {
      setError(t("api.pay.needDelivery"));
      focusDelivery(to.bad, FIELDS);
      return;
    }
    sending.current = true;
    setBusy(true);
    setError(null);
    try {
      const r = await send({
        extras: [],
        idempotencyKey: (idemKey.current ??= crypto.randomUUID()),
        delivery: to.value,
        expectKzt: total,
        ...(used ? { [used.as]: used.value } : {}),
      });
      const changed = priceChangeOf(r.status, r.data);
      if (changed) {
        setChange(changed);
        idemKey.current = null;
        setQuote(await count(used).catch(() => quote));
        done();
        return;
      }
      if (r.data.error && STALE.has(r.data.error)) {
        idemKey.current = null;
        onStale();
      }
      if (!r.ok || !r.data.orderId) throw new Error(r.data.error === "print_review" ? t("pf.review") : (r.data.message ?? t("pay.err.order")));
      if (typeof r.data.redirectUrl === "string") {
        window.location.assign(r.data.redirectUrl);
        return;
      }
      router.push(`/f/${encodeURIComponent(token)}?paid=1`);
    } catch (e) {
      setError(payFailText(e, t, "pay.err.order"));
      // #2007: ответа не дождались — деньги могли уйти: ключ заказа прежний, страница перечитает, оплачена ли книга
      if (isLate(e)) router.refresh();
      done();
    }
  }
  const row = (label: string, kzt: number, id: string) =>
    kzt > 0 ? (
      <p key={id} className="flex items-baseline justify-between gap-3" data-testid={`print-line-${id}`}>
        <span className="text-ink-soft">{label}</span>
        <span className="whitespace-nowrap text-jade">−{formatKzt(kzt)}</span>
      </p>
    ) : null;
  const line = quote?.lines[0] ?? null;
  const credit = line?.creditKzt ?? 0;
  const rodCredit = line?.rodCreditKzt ?? 0;
  const promo = quote?.promo?.applied ? quote.promo : null;
  const rest = line ? line.discountKzt - credit - rodCredit - (promo?.discountKzt ?? 0) : 0;

  return (
    <section className={c.section} aria-labelledby="pf-pay" data-testid="print-pay">
      <h2 id="pf-pay" className={c.h2}>
        {t("pf.pay")}
      </h2>
      <DeliveryFields value={delivery} onChange={onDelivery} bad={bad} v3={v3} id={FIELDS} />

      <div className="flex flex-col gap-2">
        <label htmlFor="print-code" className={c.label}>
          {t("pay.one.code")}
        </label>
        <div className="flex gap-2">
          <input
            id="print-code"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCodeSay(null);
            }}
            className={`${c.field} min-w-0 flex-1`}
          />
          <button type="button" onClick={() => void apply(text.trim())} disabled={checking || busy || !text.trim()} className={c.apply} data-testid="print-code-apply">
            {checking ? t("pay.checking") : t("pay.apply")}
          </button>
        </div>
        {codeSay ? (
          <p role="status" data-testid="print-code-status" className={codeSay.good ? "text-jade" : "text-ink-soft"}>
            {codeSay.text}{" "}
            {codeSay.gift ? (
              <Link href={`/checkout/${encodeURIComponent(token)}/gift?promo=${encodeURIComponent(codeSay.gift)}`} className="text-ink underline underline-offset-4">
                {t("pay.promo.activateGift")}
              </Link>
            ) : null}
          </p>
        ) : null}
      </div>

      {quote ? (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          {line ? (
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-ink-soft">{t("pf.title")}</span>
              <span className="whitespace-nowrap">{formatKzt(line.unitKzt)}</span>
            </p>
          ) : null}
          {row(t(creditLabel(line?.rule ?? null)), credit, "credit")}
          {line ? row(t(discountLabel(line)), rest, "discount") : null}
          {row(t("pay.rod.credit"), rodCredit, "rod")}
          {promo ? row(t("pay.promo.line", { label: promo.label }), promo.discountKzt, "promo") : null}
          {change ? <PriceChanged change={change} t={t} v3={v3} /> : null}
          <p className="flex items-baseline justify-between gap-3">
            <span className="text-ink-soft">{t("pay.total")}</span>
            <span className={c.price} data-testid="print-total">
              {formatKzt(total ?? 0)}
            </span>
          </p>
          <p className="text-ink" data-testid="print-frozen-pay">
            {t("pf.frozen")}
          </p>
          {error ? (
            <p role="alert" className="text-danger">
              {error}
            </p>
          ) : null}
          <SlowNote busy={busy} className="text-ink-soft" />
          <button type="button" onClick={() => void pay()} disabled={busy || waiting || checking} aria-busy={busy || undefined} className={c.primary} data-testid="print-pay-button">
            {busy ? t("pay.processing") : change ? t("pay.price.pay", { price: formatKzt(change.nowKzt) }) : t("pay.payDemo")}
          </button>
          <p className="text-center text-muted">{t("pay.demoShort")}</p>
        </div>
      ) : failed ? (
        <div className="flex flex-col gap-3">
          <p role="alert" className="text-danger">
            {failed}
          </p>
          <button type="button" onClick={() => void load()} className={c.secondary}>
            {t("pf.retry")}
          </button>
        </div>
      ) : (
        <p role="status" className="text-ink-soft">
          {t("pay.checking")}
        </p>
      )}
    </section>
  );
}
