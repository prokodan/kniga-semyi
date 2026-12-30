"use client";
// #306: галочка «Согласен» под новым текстом согласия → PATCH /api/families/<токен>/langs { langs, agree: true }.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FailNote, SlowNote } from "@/components/ui/form";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useT } from "@/lib/i18n/client";
import { answerIn, errorText } from "@/lib/net-error";

export function LangConsentForm({ token, langs }: { token: string; langs: string }) {
  const { t } = useT();
  const router = useRouter();
  const [agree, setAgree] = useState(false);
  // #1243: галочка, поставленная до гидрации, — в состояние (кнопка включается по ней)
  const early = useEarlyFields((_, value) => setAgree(value === "true"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!agree || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/families/${encodeURIComponent(token)}/langs`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ langs, agree: true }),
        signal: answerIn(),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message ?? t("pay.err.save"));
      router.push(`/f/${encodeURIComponent(token)}`);
      router.refresh();
    } catch (e) {
      setError(errorText(e, t("act.err.net"), t("pay.err.save"), t("act.err.late")));
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink has-[:checked]:border-ink">
        <input ref={early} type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="size-5 shrink-0 accent-seal" />
        <span>{t("pay.agree")}</span>
      </label>
      {error && <FailNote text={error} />}
      <SlowNote busy={busy} />
      <button
        type="button"
        onClick={() => void save()}
        disabled={!agree || busy}
        aria-busy={busy || undefined}
        className="rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
      >
        {busy ? t("pay.saving") : t("pay.consentLangs.submit")}
      </button>
    </div>
  );
}
