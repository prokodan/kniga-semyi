"use client";
// П3 (#2163): настройка цены. Меняешь прибыль — рядом сразу цена семьи на 80, 120 и 200 страниц и разбор; пишешь желаемую цену — видно, какая
// прибыль при ней останется. Публикуем только после «сейчас / станет» и подтверждения. Считает сервер (previewRuleAction), здесь чисел нет.
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { btnCls, btnGhostCls, inputCls, Notice } from "@/components/admin/ui";
import { ActionForm, SubmitButton, useAnswer } from "@/components/ui/form";
import { Disclosure } from "@/components/ui/Disclosure";
import { formatKzt } from "@/lib/payments/plans";
import type { Missing } from "@/lib/print/admin/missing";
import { middle, type RulePreview } from "@/lib/print/admin/preview";
import { SAMPLE_TOTALS } from "@/lib/print/admin/samples";
import { count, MODE } from "@/lib/print/admin/words";
import type { PriceRule } from "@/lib/print/price/settings";
import { PRICE_MODES, type PriceMode } from "@/lib/print/types";
import { previewRuleAction, publishRuleAction, type Answer } from "../actions";
import { Field, NumberField } from "./parts";
import { PriceTable } from "./PriceTable";
import { useLive } from "./useLive";

const HINT: Readonly<Record<PriceMode, string>> = {
  fixed: "Семья платит одну и ту же сумму при любом числе страниц.",
  tariff: "Цена складывается сама: тариф партнёра, расходы и наша прибыль.",
  closed: "Купить печать нельзя. Цифровая книга продаётся как прежде.",
};
const EMPTY: Answer = { ok: null, error: null };

export interface RuleFormProps {
  /** Что подставить в поля: действующая настройка или прежняя, которую возвращаем */
  rule: PriceRule;
  /** Действующий режим: «сейчас» */
  liveMode: PriceMode | null;
  /** Номер последней версии: вышла новее — сервер попросит обновить страницу */
  after: number;
  /** id версии, к которой возвращаемся */
  reverts: string | null;
  missing: readonly Missing[];
  /** Неоплаченные корзины; null — не считаются */
  carts: number | null;
  today: string;
}

export function RuleForm({ rule, liveMode, after, reverts, missing, carts, today }: RuleFormProps) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const [mode, setMode] = useState<PriceMode>(rule.mode);
  const [from, setFrom] = useState(today);
  const [asking, setAsking] = useState(false);
  const [state, form] = useAnswer(publishRuleAction, EMPTY);
  const ask = useCallback((fd: FormData) => previewRuleAction(fd), []);
  const { got, busy, touch } = useLive<RulePreview>(formRef, ask);
  const preview = got?.error === null ? got.preview : null;
  const changed = () => {
    setAsking(false);
    touch();
  };
  const center = rule.scope === "center";
  const shown = preview ? (preview.byTariff ?? preview.next) : null;
  const mid = shown ? middle(shown) : null;
  const wish = preview?.wish;

  function takeProfit(kzt: number) {
    const el = formRef.current?.elements.namedItem("profitKzt");
    if (el instanceof HTMLInputElement) el.value = String(kzt);
    changed();
  }

  return (
    <div>
      <ActionForm
        {...form}
        keep
        ref={formRef}
        className="flex flex-col gap-6"
        data-testid="rule-form"
        onChange={(e) => (e.target instanceof HTMLElement && e.target.dataset.quiet !== undefined ? setAsking(false) : changed())}
        // Enter в поле не публикует цену: публикует только кнопка под вопросом
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault();
        }}
      >
        <input type="hidden" name="scope" value={rule.scope} />
        <input type="hidden" name="country" value={rule.country} />
        <input type="hidden" name="kind" value={rule.kind} />
        <input type="hidden" name="after" value={after} />
        {reverts ? <input type="hidden" name="reverts" value={reverts} /> : null}

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-base font-medium text-ink">Режим цены</legend>
          {PRICE_MODES.map((m) => {
            const off = m === "tariff" && missing.length > 0 && mode !== "tariff";
            return (
              <label key={m} className={`flex min-h-14 items-start gap-3 rounded-card border p-3 ${mode === m ? "border-ink bg-paper-deep" : "border-line"} ${off ? "text-muted" : "text-ink"}`}>
                <input type="radio" name="mode" value={m} defaultChecked={rule.mode === m} disabled={off} onChange={() => setMode(m)} className="mt-1 size-5 shrink-0" />
                <span className="flex flex-col">
                  <span className="font-medium">
                    {MODE[m]}
                    {liveMode === m ? " — сейчас" : ""}
                  </span>
                  <span className="text-sm text-muted">{HINT[m]}</span>
                </span>
              </label>
            );
          })}
          {missing.length ? (
            <div className="flex flex-col gap-2 rounded-card border border-line bg-paper-deep p-3" data-testid="tariff-missing">
              <p className="font-medium text-ink">{liveMode === "tariff" ? "Семьи сейчас не могут заплатить за печать, а фиксированная цена сама не включится. Не хватает:" : "«По тарифу партнёра» пока не включить. Не хватает:"}</p>
              <ul className="flex flex-col gap-1">
                {missing.map((x) => (
                  <li key={x.text} className="text-ink-soft">
                    {x.text}{" "}
                    <Link href={x.href} className="inline-flex min-h-12 items-center text-ink underline underline-offset-4">
                      {x.link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </fieldset>

        <div className={mode === "fixed" ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
          <NumberField label="Цена первой книги, ₸" hint="Столько заплатит семья до скидок" name="fixedKzt" value={rule.fixedKzt} />
          <NumberField label="Каждая следующая, ₸" hint="Второй и третий экземпляр в том же заказе" name="fixedCopyKzt" value={rule.fixedCopyKzt} />
        </div>

        <div className="flex flex-col gap-3 rounded-card border border-line p-4">
          <NumberField label="Наша прибыль с книги, ₸" hint="Останется нам после печати, доставки, ИИ, банка и налога — до скидок" name="profitKzt" value={rule.profitKzt} required data-testid="profit" />
          <p aria-live="polite" className="text-lg text-ink" data-testid="profit-says">
            {busy ? "Считаем…" : got?.error ? <span className="text-danger">{got.error}</span> : mid?.firstKzt ? `С этой прибылью книга в ${mid.pages} страниц стоит семье ${formatKzt(mid.firstKzt)}.` : mid?.why ? `Книга в ${mid.pages} страниц: ${mid.why}.` : null}
          </p>
          {mode !== "tariff" ? <p className="text-sm text-muted">Прибыль задаёт цену в режиме «По тарифу партнёра». Сейчас выбран другой режим: ниже видно, что вышло бы по тарифу.</p> : null}
          {shown ? (
            <div className={busy ? "opacity-50" : ""}>
              <PriceTable next={shown} scope={rule.scope} testId="price-by-tariff" />
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 rounded-card border border-line p-4">
          <h3 className="font-medium text-ink">Или наоборот: от желаемой цены</h3>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Цена семьи, ₸" name="wishKzt" value="" data-testid="wish" />
            <Field label="Страниц в книге">
              <select name="wishPages" defaultValue="120" className={inputCls}>
                {SAMPLE_TOTALS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          {wish && !busy ? (
            wish.profitKzt === null ? (
              <p className="text-danger">По действующему тарифу такую книгу не посчитать: нет тарифа или страниц больше, чем в нём.</p>
            ) : (
              <div className="flex flex-col items-start gap-2">
                <p className="text-lg text-ink" data-testid="wish-says">
                  При цене {formatKzt(wish.priceKzt)} нам останется {formatKzt(wish.profitKzt)}.
                </p>
                {wish.profitKzt < 0 ? (
                  <p className="text-danger">Это убыток: такую цену поставить нельзя.</p>
                ) : (
                  <>
                    {wish.nextKzt ? <p className="text-sm text-muted">Цены округляются вверх: с этой прибылью семья увидит {formatKzt(wish.nextKzt)}.</p> : null}
                    <button type="button" className={btnGhostCls} onClick={() => takeProfit(wish.profitKzt ?? 0)}>
                      Поставить эту прибыль
                    </button>
                  </>
                )}
              </div>
            )
          ) : (
            <p className="text-sm text-muted">Впишите цену, и мы скажем, сколько из неё останется нам.</p>
          )}
        </div>

        <Disclosure summary="Расходы, границы и округление" className="rounded-card border border-line px-4 py-1" bodyClassName="flex flex-col gap-4 pb-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Прибыль с каждой следующей, ₸" hint="Со второго экземпляра" name="copyProfitKzt" value={rule.copyProfitKzt} required />
            <NumberField label="ИИ и хранение, ₸" hint="Сколько стоит нам сама книга" name="digitalCostKzt" value={rule.digitalCostKzt} required />
            <NumberField label="Банк, %" hint="Приём оплаты картой" name="acquiringPct" value={rule.acquiringBp / 100} required />
            <NumberField label="Налог с оборота, %" name="turnoverPct" value={rule.turnoverBp / 100} required />
            <Field label="НДС" hint="Плательщик: НДС партнёра зачтём, свой добавим в цену">
              <select name="vatMode" defaultValue={rule.vatMode} className={inputCls}>
                <option value="none">Мы не плательщик НДС</option>
                <option value="payer">Мы плательщик НДС</option>
              </select>
            </Field>
            <NumberField label="Прибыль не ниже, ₸" hint="После скидок. Ниже — семья видит «уточняем цену»" name="minProfitKzt" value={rule.minProfitKzt} required />
            <NumberField label="Не дешевле, ₸" hint="Нижняя граница цены" name="minPriceKzt" value={rule.minPriceKzt} required />
            <NumberField label="Не дороже, ₸" hint="Верхняя граница цены" name="maxPriceKzt" value={rule.maxPriceKzt} required />
            <NumberField label="Шаг цены, ₸" hint="1 000: цена растёт по тысяче" name="roundStep" value={rule.roundStep} required />
            <NumberField label="Окончание цены, ₸" hint="900: цены вида 33 900" name="roundTail" value={rule.roundTail} required />
            {center ? (
              <>
                <NumberField label="Страниц в пакете" hint="Книга длиннее — центр не доплачивает, у нас отметка" name="packagePages" value={rule.packagePages} required />
                <NumberField label="Комплект с аудиокнигой, ₸" hint="Прибавка к цене центра" name="setExtraKzt" value={rule.setExtraKzt} required />
              </>
            ) : null}
          </div>
        </Disclosure>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Начать с" hint="Сегодня — значит сразу после подтверждения">
            <input type="date" name="validFrom" defaultValue={today} min={today} data-quiet="" onChange={(e) => setFrom(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Почему меняем" hint="Для истории. Можно не писать">
            <input name="note" maxLength={300} data-quiet="" autoComplete="off" className={inputCls} />
          </Field>
        </div>

        {state.error ? <Notice tone="err">{state.error}</Notice> : null}

        {asking && preview ? (
          <div className="flex flex-col gap-4 rounded-card border border-line bg-paper-deep p-4" data-testid="rule-confirm">
            <h3 className="font-serif text-xl text-ink">Проверьте перед тем, как включить</h3>
            <p className="text-ink">
              {liveMode ? `Сейчас: «${MODE[liveMode]}». ` : ""}Станет: «{MODE[mode]}», {from === today ? "сразу" : `с ${from.split("-").reverse().join(".")}`}.
            </p>
            <PriceTable was={preview.now} next={preview.next} scope={rule.scope} testId="price-diff" />
            <p className="text-ink" data-testid="carts">
              {center
                ? "Выставленные центрам счета и купленные пакеты не меняются."
                : carts
                  ? `${count(carts, "семья видит", "семьи видят", "семей видят")} цену и ещё не заплатили. Показанная цена держится ${rule.quoteDays} дней, потом посчитаем по новой.`
                  : "Неоплаченных корзин с печатью сейчас нет."}{" "}
              Оплаченные заказы не меняются.
            </p>
            <div className="flex flex-wrap gap-2">
              <SubmitButton busy="save" name="confirm" value="yes" className={btnCls} data-testid="rule-publish">
                {mode === "closed" ? "Да, закрыть печать" : "Да, включить"}
              </SubmitButton>
              <button type="button" className={btnGhostCls} onClick={() => setAsking(false)}>
                Не менять
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={btnCls} disabled={busy || !preview} onClick={() => setAsking(true)} data-testid="rule-check">
            {busy ? "Считаем…" : "Посмотреть «сейчас и станет»"}
          </button>
        )}
      </ActionForm>
    </div>
  );
}
