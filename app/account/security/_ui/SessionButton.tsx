"use client";
// S1в (#978): «Выйти» на одном из устройств в списке «Мои сессии». Чужого аккаунта сессию сервер не тронет (404).
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { useT } from "@/lib/i18n/client";

export function SessionButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const v3 = useEntryV3(); // Д2d (флаг design_v3): вид v3, действие то же
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={busy}
        data-testid="session-revoke"
        aria-label={t("acc.sec.session.aria", { label })}
        className={v3 ? ENTRY_V3.secondary : "min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-ink disabled:opacity-60"}
        onClick={async () => {
          setBusy(true);
          setError(null);
          const res = await fetch(`/api/auth/sessions/${id}`, { method: "DELETE" }).catch(() => null);
          if (res && (res.ok || res.status === 404)) {
            router.refresh();
            return;
          }
          setError(t("acc.err.tryAgain"));
          setBusy(false);
        }}
      >
        {busy ? t("acc.sec.signingOut") : t("acc.sec.session.out")}
      </button>
      {error && <p role="alert" className={v3 ? "text-body-v3 text-danger" : "text-sm text-danger"}>{error}</p>}
    </div>
  );
}
