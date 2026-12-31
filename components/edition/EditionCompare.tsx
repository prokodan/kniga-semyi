"use client";
// В1d (флаг book_editions): карточки сравнения трёх версий книги — главы, примерное время записи, страницы, что входит; Стандарт
// выделен («Советуем»). Два режима: «link» — стена оплаты после «Корней» на записи (кнопка карточки ведёт на оплату с этим
// тарифом), «radio» — выбор версии на странице оплаты (те же radio name="plan", что у прежних тарифов). Числа и цены — из
// edition-view.ts (профили версий и каталог), тексты — словарь ed.* на 5 языках. Мобильный первым: карточки столбиком, с
// 768 px — три в ряд; кнопки ≥ 48 px. Вид v3 — токены v3 (медь, орех, лён); без design_v3 — прежние токены.
import Link from "next/link";
import { EDITION_PROFILES } from "@/content/editions";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";
import { choosable, selectable, type EditionCard } from "./edition-view";

const V3 = {
  grid: "grid gap-4 md:grid-cols-3",
  card: (rec: boolean, on: boolean) =>
    `relative flex flex-col gap-3 rounded-card-v3 border p-5 ${on ? "border-walnut bg-walnut text-paper" : rec ? "border-copper bg-paper text-walnut" : "border-line bg-paper text-walnut"}`,
  title: "font-display text-3xl font-bold",
  price: "font-display text-3xl font-semibold whitespace-nowrap",
  soft: (on: boolean) => (on ? "text-on-dark" : "text-ink-soft"),
  badge: "self-start rounded-button bg-copper px-3 py-1 text-base font-semibold text-on-copper",
  button: "press mt-auto inline-flex min-h-12 w-full items-center justify-center rounded-button bg-copper px-5 py-2 text-center font-semibold text-on-copper",
  buttonQuiet: "press mt-auto inline-flex min-h-12 w-full items-center justify-center rounded-button border-v3 border-walnut px-5 py-2 text-center font-semibold text-walnut",
  radio: (on: boolean) => `size-6 shrink-0 ${on ? "accent-copper-light" : "accent-copper"}`,
  state: (on: boolean) => `text-base font-semibold ${on ? "text-on-dark" : "text-jade"}`,
};

const LEGACY: typeof V3 = {
  grid: "grid gap-3 md:grid-cols-3",
  card: (rec: boolean, on: boolean) =>
    `relative flex flex-col gap-3 rounded-card border p-4 ${on ? "border-seal bg-paper-deep text-ink" : rec ? "border-gold bg-paper text-ink" : "border-line bg-paper text-ink"}`,
  title: "font-serif text-2xl",
  price: "font-serif text-2xl whitespace-nowrap",
  soft: () => "text-ink-soft",
  badge: "self-start rounded-button bg-gold px-3 py-1 text-sm font-semibold text-ink",
  button: "button press mt-auto flex min-h-12 w-full items-center justify-center rounded-button bg-seal px-5 py-2 text-center font-semibold text-paper",
  buttonQuiet: "press mt-auto flex min-h-12 w-full items-center justify-center rounded-button border border-seal px-5 py-2 text-center font-semibold text-seal",
  radio: () => "size-5 shrink-0 accent-seal",
  state: () => "text-sm font-semibold text-jade",
};

type Common = { cards: EditionCard[]; v3?: boolean };
type LinkMode = Common & { mode: "link"; href: (c: EditionCard) => string };
type RadioMode = Common & { mode: "radio"; selected: string; onSelect: (planId: string) => void };

export function EditionCompare(props: LinkMode | RadioMode) {
  const { t, tp, locale } = useT();
  const c = props.v3 ? V3 : LEGACY;
  const hours = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  return (
    <div className={c.grid} role={props.mode === "link" ? "list" : undefined} aria-label={t("ed.wall.aria")} data-testid="edition-compare">
      {props.cards.map((card) => {
        const on = props.mode === "radio" && props.selected === card.planId && selectable(card);
        const title = EDITION_PROFILES[card.edition].title[locale];
        const can = props.mode === "radio" ? selectable(card) : choosable(card);
        // цена версии; у версии выше текущей (В3a) крупно — что заплатить сейчас («+<разница>»), ниже — полная цена версии
        const price =
          card.state === "buy"
            ? formatKzt(card.payKzt)
            : card.state === "upgrade"
              ? `+${formatKzt(card.payKzt)}`
              : card.priceKzt !== null && card.state !== "off"
                ? formatKzt(card.priceKzt)
                : null;
        const stateLine =
          card.state === "owned"
            ? t("ed.card.owned")
            : card.state === "lower"
              ? t("ed.card.lower")
              : card.state === "print"
                ? t("ed.card.print")
                : card.state === "off"
                  ? t("ed.card.off")
                  : card.state === "upgrade"
                    ? card.priceKzt !== null
                      ? t("ed.card.diffOf", { price: formatKzt(card.priceKzt) })
                      : t("ed.card.diff", { price: formatKzt(card.payKzt) })
                    : null;
        const body = (
          <>
            {card.recommended && <span className={c.badge}>{t("ed.card.recommended")}</span>}
            <span className="flex items-baseline justify-between gap-3">
              <span className={c.title}>{title}</span>
              {props.mode === "radio" && (
                <input
                  type="radio"
                  name="plan"
                  value={card.planId}
                  checked={on}
                  disabled={!can}
                  onChange={() => props.onSelect(card.planId)}
                  className={c.radio(on)}
                  data-testid={`edition-radio-${card.edition}`}
                />
              )}
            </span>
            {price && <span className={c.price}>{price}</span>}
            {card.secondBook && card.state === "buy" && <span className={c.state(on)} data-testid="edition-second">{t("ed.card.second")}</span>}
            {card.rodPct !== undefined && card.state === "buy" && <span className={c.state(on)} data-testid="edition-rod">{t("pay.rod.on", { pct: card.rodPct })}</span>}
            {card.communityPct !== undefined && card.state === "buy" && <span className={c.state(on)} data-testid="edition-community">{`${t("pay.community.label")} −${card.communityPct} %`}</span>}
            {stateLine && <span className={c.state(on)}>{stateLine}</span>}
            <ul className={`flex flex-col gap-1 ${c.soft(on)}`}>
              <li data-testid="edition-chapters">
                {tp("ed.card.chapters", card.chapters)}
                {card.kinChapters > 0 && ` ${t("ed.card.kinChapters", { n: card.kinChapters })}`}
              </li>
              <li>{tp("ed.card.questions", card.asked)}</li>
              <li>
                {card.hours[0] === 0
                  ? t("ed.card.timeUpTo", { to: hours.format(card.hours[1]) })
                  : t("ed.card.time", { from: hours.format(card.hours[0]), to: hours.format(card.hours[1]) })}
              </li>
              {card.photos !== undefined && <li data-testid="edition-photos">{t("pf.photos.upTo", { n: card.photos })}</li>}
            </ul>
            <ul className={`flex list-disc flex-col gap-1 pl-5 ${c.soft(on)}`}>
              {card.includes.map((k) => (
                <li key={k}>{t(k)}</li>
              ))}
            </ul>
          </>
        );
        if (props.mode === "radio") {
          return (
            <label
              key={card.edition}
              data-testid={`edition-card-${card.edition}`}
              data-state={card.state}
              className={`${c.card(card.recommended, on)} ${can ? "press cursor-pointer" : "opacity-80"}`}
            >
              {body}
            </label>
          );
        }
        return (
          <div key={card.edition} role="listitem" data-testid={`edition-card-${card.edition}`} data-state={card.state} className={c.card(card.recommended, false)}>
            {body}
            {can && (
              <Link href={props.href(card)} data-testid={`edition-choose-${card.edition}`} className={card.recommended ? c.button : c.buttonQuiet}>
                {card.state === "upgrade"
                  ? t("ed.card.upgrade", { title, price: formatKzt(card.payKzt) })
                  : t("ed.card.choose", { title, price: formatKzt(card.payKzt) })}
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Пример разворота книги — вымышленный текст из словаря (не книга семьи): слева заголовок, цитата и строки текста, справа —
 * продолжение и QR с голосом. Только показ: без ссылок и кнопок.
 */
export function SpreadSample({ v3 = false }: { v3?: boolean }) {
  const { t } = useT();
  const page = v3 ? "bg-linen text-walnut" : "bg-paper-deep text-ink";
  const line = v3 ? "bg-walnut/15" : "bg-ink/15";
  const lines = (n: number, last = "w-2/3") => (
    <span aria-hidden className="flex flex-col gap-2">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`h-2 rounded-full ${line} ${i === n - 1 ? last : "w-full"}`} />
      ))}
    </span>
  );
  return (
    <figure className="flex flex-col gap-2" data-testid="edition-spread">
      <figcaption className={v3 ? "font-display text-2xl font-bold" : "font-serif text-xl"}>{t("ed.spread.title")}</figcaption>
      <div className={`grid grid-cols-2 overflow-hidden rounded-card border border-line ${page}`}>
        <div className="flex flex-col gap-3 p-4">
          <span className="text-sm tracking-widest uppercase opacity-70">{t("ed.spread.block")}</span>
          <span className={v3 ? "font-display text-2xl leading-tight font-bold" : "font-serif text-xl leading-tight"}>{t("ed.spread.heading")}</span>
          <span className="border-l-2 border-gold pl-3 italic">{t("ed.spread.quote")}</span>
          {lines(4)}
        </div>
        <div className="flex flex-col gap-3 border-l border-line p-4">
          {lines(6, "w-1/2")}
          <span className="mt-auto flex items-center gap-3">
            <span aria-hidden className={`grid size-14 shrink-0 grid-cols-3 gap-0.5 rounded-sm border border-line p-1`}>
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className={[0, 2, 4, 6, 8, 1].includes(i) ? (v3 ? "bg-walnut" : "bg-ink") : ""} />
              ))}
            </span>
            <span className="text-sm">{t("ed.spread.qr")}</span>
          </span>
        </div>
      </div>
      <p className="text-base opacity-80">{t("ed.spread.caption")}</p>
    </figure>
  );
}
