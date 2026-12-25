"use client";
// 2А (#1910): адрес доставки одного заказа печати — по кнопке, запись в журнал доступа семьи. Живёт только на этом экране.
import { useState } from "react";
import type { Delivery } from "@/lib/payments/delivery";
import { printAddressAction } from "../print-action";

export function PrintAddress({ order }: { order: string }) {
  const [state, setState] = useState<{ delivery: Delivery } | { error: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (state && "delivery" in state) {
    return (
      <address className="flex flex-col gap-1 rounded-card bg-paper p-3 not-italic" data-testid="print-address">
        <b>{state.delivery.name}</b>
        <span>{state.delivery.phone}</span>
        <span>{state.delivery.address}</span>
      </address>
    );
  }
  const show = async () => {
    setBusy(true);
    setState(await printAddressAction(order).catch(() => ({ error: "Нет связи — попробуйте ещё раз." })));
    setBusy(false);
  };
  return (
    <div className="flex flex-col gap-1">
      <button type="button" onClick={() => void show()} disabled={busy} className="flex min-h-12 items-center self-start rounded-button border border-line px-4 text-sm" data-testid="print-address-show">
        {busy ? "Открываем…" : "Показать адрес (запишем в журнал)"}
      </button>
      {state ? (
        <p role="alert" className="text-danger">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
