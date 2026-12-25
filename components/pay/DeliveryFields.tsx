"use client";
// 2А (#1910): «Куда отправить книгу» — кому, телефон, адрес. Одни поля на оплате, в подарке и в кабинете книги. Значения не
// запоминаем в браузере: ушли на сервер — там шифртекст. Набранное до гидрации попадает в состояние (#1243).
import { useState } from "react";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useT } from "@/lib/i18n/client";
import { DELIVERY_FIELDS, DELIVERY_MAX, type Delivery, type DeliveryField } from "@/lib/payments/delivery";

export const EMPTY_DELIVERY: Delivery = { name: "", phone: "", address: "" };

const INPUT = { name: { type: "text", autoComplete: "name" }, phone: { type: "tel", autoComplete: "tel" }, address: { type: "text", autoComplete: "street-address" } } as const;

export function DeliveryFields({ value, onChange, bad = [], v3 = false, id = "delivery", heading = true }: { value: Delivery; onChange: (v: (prev: Delivery) => Delivery) => void; bad?: readonly DeliveryField[]; v3?: boolean; /** Приставка id полей: на странице может быть несколько форм */ id?: string; heading?: boolean }) {
  const { t } = useT();
  const early = useEarlyFields<HTMLFieldSetElement>((name, v) => {
    if ((DELIVERY_FIELDS as readonly string[]).includes(name)) onChange((p) => ({ ...p, [name]: v }));
  });
  const input = `min-h-12 w-full rounded-button border bg-paper px-4 py-3 ${v3 ? "text-walnut" : "text-ink"}`;
  return (
    <fieldset ref={early} className="flex flex-col gap-3" data-testid="delivery">
      {heading ? <legend className={v3 ? `mb-2 ${SHOP_V3.h2}` : "mb-2 font-serif text-2xl"}>{t("pay.delivery.title")}</legend> : null}
      {heading ? <p className="text-ink-soft">{t("pay.delivery.note")}</p> : null}
      {DELIVERY_FIELDS.map((f) => {
        const wrong = bad.includes(f);
        const props = {
          id: `${id}-${f}`,
          name: f,
          value: value[f],
          maxLength: DELIVERY_MAX[f],
          autoComplete: INPUT[f].autoComplete,
          onChange: (e: { target: { value: string } }) => {
            const v = e.target.value;
            onChange((p) => ({ ...p, [f]: v }));
          },
          "aria-invalid": wrong || undefined,
          "aria-describedby": wrong ? `${id}-${f}-bad` : f === "address" ? `${id}-${f}-hint` : undefined,
          className: `${input} ${wrong ? "border-danger" : "border-line"}`,
          "data-testid": `delivery-${f}`,
        };
        return (
          <div key={f} className="flex flex-col gap-1">
            <label htmlFor={`${id}-${f}`} className={v3 ? "text-walnut" : "text-ink"}>
              {t(`pay.delivery.${f}`)}
            </label>
            {f === "address" ? <textarea rows={3} {...props} /> : <input type={INPUT[f].type} {...props} />}
            {f === "address" ? (
              <span id={`${id}-${f}-hint`} className="text-sm text-muted">
                {t("pay.delivery.address.hint")}
              </span>
            ) : null}
            {wrong ? (
              <span id={`${id}-${f}-bad`} className="text-danger">
                {t(`pay.delivery.bad.${f}`)}
              </span>
            ) : null}
          </div>
        );
      })}
    </fieldset>
  );
}

/** Те же поля внутри обычной формы с серверным действием (кабинет книги). */
export function DeliveryFieldsForm({ v3, id }: { v3: boolean; id: string }) {
  const [value, setValue] = useState(EMPTY_DELIVERY);
  return <DeliveryFields value={value} onChange={setValue} v3={v3} id={id} heading={false} />;
}

/** К первому незаполненному полю: оно может быть выше экрана. */
export function focusDelivery(bad: readonly DeliveryField[], id = "delivery") {
  document.getElementById(`${id}-${bad[0]}`)?.focus();
}
