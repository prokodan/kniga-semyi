"use client";
// S1в (#978): «Выйти везде» — все сессии аккаунта, включая эту. Два нажатия: случайно не выйдешь с телефона мамы и с компьютера сразу.
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutAllButton() {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ask) {
    return (
      <button
        type="button"
        data-testid="logout-all"
        className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-ink"
        onClick={() => setAsk(true)}
      >
        Выйти везде
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-paper-deep p-4" data-testid="logout-all-confirm">
      <p className="text-ink">Мы выйдем из аккаунта на всех устройствах, и на этом тоже. Чтобы вернуться, понадобится новый код на почту.</p>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={busy}
          data-testid="logout-all-yes"
          className="min-h-12 flex-1 rounded-button bg-seal px-6 py-3 font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
          onClick={async () => {
            setBusy(true);
            setError(null);
            const res = await fetch("/api/auth/logout-all", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => null);
            if (res && (res.ok || res.status === 401)) {
              router.push("/login");
              router.refresh();
              return;
            }
            setError("Не получилось. Попробуйте ещё раз.");
            setBusy(false);
          }}
        >
          {busy ? "Выходим…" : "Да, выйти везде"}
        </button>
        <button data-testid="logout-all-cancel" type="button" disabled={busy} className="min-h-12 flex-1 rounded-button border border-line bg-paper px-6 py-3 text-ink" onClick={() => setAsk(false)}>
          Отмена
        </button>
      </div>
    </div>
  );
}
