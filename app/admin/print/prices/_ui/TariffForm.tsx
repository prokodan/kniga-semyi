"use client";
// П3 (#2163): наше предложение тарифа партнёру — новое или встречное. Рядом сразу: цена семьи и наша прибыль на 80, 120 и 200 страниц.
import { useCallback, useRef, useState } from "react";
import { btnCls, inputCls, Notice } from "@/components/admin/ui";
import { ActionForm, SubmitButton, useAnswer } from "@/components/ui/form";
import { TARIFF_ROWS } from "@/lib/print/admin/forms";
import { country, KIND } from "@/lib/print/admin/words";
import type { TariffTerms } from "@/lib/print/price/settings";
import type { PrintKind } from "@/lib/print/types";
import { previewTermsAction, proposeAction, type Answer } from "../actions";
import type { TermsPreview } from "../_lib/preview-of";
import { Field, NumberField } from "./parts";
import { PriceTable } from "./PriceTable";
import { useLive } from "./useLive";

const EMPTY: Answer = { ok: null, error: null };
const ROWS = Array.from({ length: TARIFF_ROWS }, (_, i) => i);

export interface TariffFormProps {
  partnerId: string;
  partnerName: string;
  currency: string;
  place: { country: string; kind: PrintKind };
  /** Что подставить: предложение партнёра, действующий тариф или пусто */
  terms: TariffTerms | null;
  /** id предложения партнёра, на которое отвечаем своим */
  answerTo: string | null;
}

export function TariffForm({ partnerId, partnerName, currency, place, terms, answerTo }: TariffFormProps) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const [shape, setShape] = useState<"pages" | "steps">(terms?.body.shape ?? "pages");
  const [state, form] = useAnswer(proposeAction, EMPTY);
  const ask = useCallback((fd: FormData) => previewTermsAction(fd), []);
  const { got, busy, touch } = useLive<TermsPreview>(formRef, ask);
  const b = terms?.body;
  const pages = b?.shape === "pages" ? b : null;
  const steps = b?.shape === "steps" ? b.steps : [];
  const unit = currency === "KZT" ? "₸" : currency;
  return (
    <ActionForm {...form} keep ref={formRef} className="flex flex-col gap-5" data-testid="tariff-form" onChange={touch}>
      <input type="hidden" name="partner" value={partnerId} />
      <input type="hidden" name="country" value={place.country} />
      <input type="hidden" name="kind" value={place.kind} />
      <input type="hidden" name="currency" value={currency} />
      {answerTo ? <input type="hidden" name="id" value={answerTo} /> : null}
      <Field label="Как считаем книгу" hint={shape === "pages" ? "Цена книги и доплата за каждую страницу сверх" : "Книга до 100 страниц — одна цена, до 160 — другая"}>
        <select name="shape" value={shape} onChange={(e) => setShape(e.target.value === "steps" ? "steps" : "pages")} className={inputCls}>
          <option value="pages">По страницам</option>
          <option value="steps">Ступенями</option>
        </select>
      </Field>
      {shape === "pages" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label={`Книга с переплётом, ${unit}`} name="base" value={pages?.base} required />
          <NumberField label="Страниц уже в цене" name="includedPages" value={pages?.includedPages} required />
          <NumberField label={`Ч/б страница сверх, ${unit}`} name="extraBw" value={pages?.extraBw} required />
          <NumberField label={`Цветная страница сверх, ${unit}`} name="extraColor" value={pages?.extraColor} required />
          <NumberField label={`Страница с фото, ${unit}`} hint="Доплата за каждую такую страницу" name="photoPage" value={pages?.photoPage ?? 0} required />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {ROWS.map((i) => (
            <div key={i} className="grid grid-cols-2 gap-3">
              <NumberField label="До страниц" name={`upTo-${i}`} value={steps[i]?.upTo} />
              <NumberField label={`Цена книги, ${unit}`} name={`stepPrice-${i}`} value={steps[i]?.price} />
            </div>
          ))}
          <p className="text-sm text-muted">Лишние строки оставьте пустыми. Последняя ступень — не меньше, чем «Страниц до».</p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField label={`Упаковка, ${unit}`} name="packaging" value={b?.packaging} required />
        <NumberField label={`Доставка по стране, ${unit}`} hint="За посылку, не за книгу" name="delivery" value={b?.delivery[0]?.price} required />
        <Field label="НДС партнёра">
          <select name="vatIncluded" defaultValue={terms?.vatIncluded === false ? "no" : "yes"} className={inputCls}>
            <option value="yes">Уже в этих суммах</option>
            <option value="no">Добавляется сверху</option>
          </select>
        </Field>
        <NumberField label="Ставка НДС, %" hint="0, если партнёр не плательщик" name="vatPct" value={terms ? terms.vatBp / 100 : 0} required />
        <NumberField label="Страниц от" name="minPages" value={terms?.minPages ?? 24} required />
        <NumberField label="Страниц до" hint="Длиннее — «уточняем цену»" name="maxPages" value={terms?.maxPages ?? 400} required />
        <NumberField label="Срок, рабочих дней" hint="От «Принят» до отправки" name="leadDays" value={terms?.leadDays ?? 7} required />
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-medium text-ink">Скидки за тираж</legend>
        {ROWS.slice(0, Math.max(2, b?.runDiscounts.length ?? 0)).map((i) => (
          <div key={i} className="grid grid-cols-2 gap-3">
            <NumberField label="От экземпляров" name={`runFrom-${i}`} value={b?.runDiscounts[i]?.from} />
            <NumberField label="Скидка, %" name={`runPct-${i}`} value={b?.runDiscounts[i] ? b.runDiscounts[i].bp / 100 : null} />
          </div>
        ))}
        <p className="text-sm text-muted">Нет скидок — оставьте пустыми.</p>
      </fieldset>
      <div className="flex flex-col gap-2 rounded-card border border-line p-4">
        <h3 className="font-medium text-ink">
          Что увидит семья: {country(place.country)}, «{KIND[place.kind]}»
        </h3>
        {got?.error === null ? (
          <div className={busy ? "opacity-50" : ""}>
            <PriceTable was={got.preview.now} next={got.preview.next} partner={got.preview.partner} scope="family" testId="terms-preview" />
          </div>
        ) : (
          <p className="text-ink-soft" aria-live="polite">
            {busy ? "Считаем…" : got?.error}
          </p>
        )}
        <p className="text-sm text-muted">Партнёр видит только свои суммы. Нашу прибыль и цену семьи — нет.</p>
      </div>
      <Field label="Сообщение партнёру" hint={`Его увидит «${partnerName}» рядом с цифрами. Можно не писать.`}>
        <textarea name="comment" rows={2} maxLength={500} className={`${inputCls} py-3`} />
      </Field>
      {state.error ? <Notice tone="err">{state.error}</Notice> : null}
      <SubmitButton busy="send" className={btnCls} data-testid="tariff-send">
        {answerTo ? "Ответить своими цифрами" : "Предложить партнёру"}
      </SubmitButton>
    </ActionForm>
  );
}
