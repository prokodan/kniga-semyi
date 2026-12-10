"use client";
// D1 (флаг book_nav): «Оформить · 6 900 ₸» в карточке «Сказка» допов — та же демо-покупка, что раньше была внутри
// страницы сказки (POST /api/extras/tale { action: "buy", kind: "tale2" }; ИИ не зовём). После покупки — страница допов
// с плашкой «Сказка оформлена (демо)» и «К сказке».
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatKzt } from "@/lib/payments/plans";

export function TaleBuy({ token, price, doneHref, label }: { token: string; price: number; doneHref: string; /** Ф2: подпись кнопки на экране «Тариф и покупки» */ label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/extras/tale", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ action: "buy", kind: "tale2" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(data?.message ?? "Оформить не получилось — попробуйте ещё раз.");
      }
      router.replace(doneHref);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Нет связи с сервером — проверьте интернет и попробуйте ещё раз.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => void buy()}
        disabled={busy}
        className="button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
      >
        {busy ? "Оформляем…" : (label ?? `Оформить · ${formatKzt(price)}`)}
      </button>
      <p className="text-sm text-muted">Демо-оплата: деньги не списываются. Сказку напишете на её странице — около минуты.</p>
      {error ? (
        <p role="alert" className="text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
