"use client";
// Ф1 (#2166): «Добавить фото». Снимок сжимается на телефоне (≤ 2 500 px, без места и времени съёмки), уходит по одному, при обрыве — повтор
// тем же файлом. Не открылся (HEIC) — просим другой, исходный файл не отправляем. Не дошло — снимок остаётся на экране с «Попробовать ещё раз».
// Ф2 берёт этот же компонент: место главы — slot, что делать после — onDone.
import { useEffect, useRef, useState } from "react";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { useT } from "@/lib/i18n/client";
import { shrinkPhoto } from "@/lib/photos/compress";
import type { PhotoView } from "@/lib/photos/rules";
import { inLine, sendPhoto } from "@/lib/photos/upload";

type Step = "idle" | "opening" | "sending" | "retry";

export function AddPhoto({ token, slot, label, primary = false, onDone }: { token: string; slot: string; label: string; primary?: boolean; onDone: (photo: PhotoView) => void }) {
  const { t } = useT();
  const input = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("idle");
  const [kept, setKept] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = step !== "idle";
  // закрыть вкладку посреди загрузки — браузер переспросит; переход внутри сайта загрузку не прерывает
  useEffect(() => {
    if (!busy) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [busy]);

  const send = async (blob: Blob) => {
    setError(null);
    setStep("sending");
    const r = await inLine(() => sendPhoto({ token, slot, blob }, { onRetry: () => setStep("retry") }));
    setStep("idle");
    if (r.ok) {
      setKept(null);
      return onDone(r.photo);
    }
    const again = r.code === "offline" || r.code === "generic" || r.code === "unavailable";
    setKept(again ? blob : null);
    setError(r.message ?? t(r.code === "offline" ? "ph.err.offline" : "ph.err.generic"));
  };

  const pick = async (file: File) => {
    setError(null);
    setKept(null);
    setStep("opening");
    const blob = await shrinkPhoto(file);
    if (blob) return send(blob);
    setStep("idle");
    setError(t("ph.err.bad_photo"));
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label={label}
        tabIndex={-1}
        className="sr-only"
        data-testid="photo-file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // тот же снимок можно выбрать ещё раз
          if (file) void pick(file);
        }}
      />
      {kept ? (
        <button type="button" onClick={() => void send(kept)} data-testid="photo-again" className={BOOK_V3.primary}>
          {t("ph.tryAgain")}
        </button>
      ) : null}
      <button type="button" onClick={() => input.current?.click()} disabled={busy} data-testid="photo-add" className={primary && !kept ? BOOK_V3.primary : BOOK_V3.secondary}>
        {label}
      </button>
      <p role="status" className={busy ? BOOK_V3.hint : "sr-only"}>
        {step === "opening" ? t("ph.opening") : step === "sending" ? t("ph.sending") : step === "retry" ? t("ph.retry") : ""}
      </p>
      {error ? (
        <p role="alert" data-testid="photo-error" className="text-body-v3 text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
