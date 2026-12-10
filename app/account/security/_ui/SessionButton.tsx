"use client";
// S1в (#978): «Выйти» на одном из устройств в списке «Мои сессии». Чужого аккаунта сессию сервер не тронет (404).
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SessionButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={busy}
        data-testid="session-revoke"
        aria-label={`Выйти на устройстве: ${label}`}
        className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-ink disabled:opacity-60"
        onClick={async () => {
          setBusy(true);
          setError(null);
          const res = await fetch(`/api/auth/sessions/${id}`, { method: "DELETE" }).catch(() => null);
          if (res && (res.ok || res.status === 404)) {
            router.refresh();
            return;
          }
          setError("Не получилось. Попробуйте ещё раз.");
          setBusy(false);
        }}
      >
        {busy ? "Выходим…" : "Выйти на этом устройстве"}
      </button>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}
