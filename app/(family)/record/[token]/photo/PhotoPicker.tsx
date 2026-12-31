"use client";
// Ф2 (#2169): выбрать снимок на тёмном экране записи. Сжатие, повтор при обрыве и отказ от HEIC — те же, что у фото глав
// (components/photos/AddPhoto.tsx); адрес свой: снимок ещё без главы.
import { useEffect, useRef, useState } from "react";
import { REC_V3 } from "@/components/recorder/record-v3";
import { useT } from "@/lib/i18n/client";
import { shrinkPhoto } from "@/lib/photos/compress";
import type { PhotoView } from "@/lib/photos/rules";
import { inLine, sendPhoto } from "@/lib/photos/upload";

export function PhotoPicker({ token, label, primary, onDone }: { token: string; label: string; primary: boolean; onDone: (photo: PhotoView) => void }) {
  const { t } = useT();
  const input = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"idle" | "opening" | "sending" | "retry">("idle");
  const [kept, setKept] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = step !== "idle";
  useEffect(() => {
    if (!busy) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [busy]);

  const send = async (blob: Blob) => {
    setError(null);
    setStep("sending");
    const r = await inLine(() => sendPhoto({ token, slot: "", blob }, { fetch: (_, init) => fetch("/api/photo-story", init), onRetry: () => setStep("retry") }));
    setStep("idle");
    if (r.ok) {
      setKept(null);
      return onDone(r.photo);
    }
    setKept(["offline", "generic", "unavailable"].includes(r.code) ? blob : null);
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
        data-testid="ps-file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // тот же снимок можно выбрать ещё раз
          if (file) void pick(file);
        }}
      />
      {kept ? (
        <button type="button" onClick={() => void send(kept)} data-testid="ps-again" className={REC_V3.primary}>
          {t("ph.tryAgain")}
        </button>
      ) : null}
      <button type="button" onClick={() => input.current?.click()} disabled={busy} data-testid="ps-add" className={primary && !kept ? REC_V3.primary : REC_V3.secondary}>
        {label}
      </button>
      <p role="status" className={busy ? REC_V3.status : "sr-only"}>
        {step === "opening" ? t("ph.opening") : step === "sending" ? t("ph.sending") : step === "retry" ? t("ph.retry") : ""}
      </p>
      {error ? (
        <p role="alert" data-testid="ps-error" className={REC_V3.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
