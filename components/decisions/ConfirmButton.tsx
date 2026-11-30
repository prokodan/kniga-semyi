"use client";
// #414 п. 6 (флаг family_review): кнопка «семья подтвердила» — «Имя верное» в словаре; та же кнопка — в будущем блоке
// «Решения» на странице семьи. Сохранение — POST /api/families/<токен>/decisions, потом страница обновляется.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { decisionBody, type DecisionRef } from "@/lib/decisions/shared";

const cls = "min-h-12 rounded-button border border-jade/60 bg-paper px-4 py-3 text-lg text-ink disabled:opacity-50";

export function ConfirmButton({ token, refTo, label, onDone }: { token: string; refTo: DecisionRef; label: string; onDone?: (ok: boolean, message: string) => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    let okRes = false;
    let message = "Не получилось сохранить. Попробуйте ещё раз.";
    try {
      const res = await fetch(`/api/families/${encodeURIComponent(token)}/decisions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(decisionBody(refTo)),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      okRes = res.ok;
      message = data.message ?? (res.ok ? "Сохранили" : message);
    } catch {
      message = "Нет связи. Проверьте интернет и попробуйте ещё раз.";
    }
    setBusy(false);
    onDone?.(okRes, message);
    if (okRes) router.refresh();
  };
  return (
    <button type="button" onClick={() => void confirm()} disabled={busy} className={cls}>
      {busy ? "Сохраняем…" : `✓ ${label}`}
    </button>
  );
}
