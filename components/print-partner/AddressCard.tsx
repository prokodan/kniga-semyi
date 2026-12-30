"use client";
// П2: адрес получателя — по нажатию. Обновили страницу — его снова нет: показать ещё раз значит ещё одна строка в журнале.
import type { AddressState } from "@/app/print/orders/actions";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton, useAnswer } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";

export function AddressCard({ id, action }: { id: string; action: (prev: AddressState, fd: FormData) => Promise<AddressState> }) {
  const { t } = useT();
  const [state, form] = useAnswer(action, null as AddressState);
  if (state?.ok) {
    return (
      <dl className="flex flex-col gap-3" data-testid="print-address">
        {(["name", "phone", "address"] as const).map((k) => (
          <div key={k}>
            <dt className="text-ink-soft">{t(`pp.to.${k}`)}</dt>
            <dd className="text-lg break-words whitespace-pre-line text-walnut">{state[k]}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <ActionForm {...form} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      {state ? (
        <p role="alert" className={CV3.error} data-testid="print-address-none">
          {t("pp.to.none")}
        </p>
      ) : null}
      <SubmitButton busy="open" className={`${CV3.ghost} self-start`} data-testid="print-address-show">
        {t("pp.to.show")}
      </SubmitButton>
    </ActionForm>
  );
}
