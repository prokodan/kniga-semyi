"use client";
// А3 (флаг audiobook_v1, #1552): «Поделиться с родными» — ссылка только на прослушивание (/listen/audiobook/<семья>?s=…, та же,
// что в QR книги) и QR на экране. Кнопка «Отправить» — системное меню телефона (navigator.share), иначе копирование.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { buttonCls } from "@/components/ui/v3/Button";

export function ShareAudiobook({
  url,
  qr,
  labels,
  revokeUrl,
}: {
  url: string;
  /** Х1 (#1570): POST — отозвать ссылку (старые ссылки и QR прежнего PDF перестают открываться); null — кнопки нет (нет права) */
  revokeUrl?: string | null;
  /** SVG QR (lib/book/qr.qrSvg — свой вывод, без внешних данных) */
  qr: string;
  labels: { title: string; note: string; copy: string; copied: string; send: string; qrNote: string; revoke?: string; revokeAsk?: string; revokeFailed?: string };
}) {
  const [copied, setCopied] = useState(false);
  const [revoking, setRevoking] = useState<"idle" | "busy" | "failed">("idle");
  const router = useRouter();
  const revoke = async () => {
    if (!revokeUrl || !window.confirm(labels.revokeAsk ?? "")) return;
    setRevoking("busy");
    try {
      const r = await fetch(revokeUrl, { method: "POST" });
      if (!r.ok) throw new Error(String(r.status));
      setRevoking("idle");
      router.refresh();
    } catch {
      setRevoking("failed");
    }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* без доступа к буферу — ссылка видна в поле ниже */
    }
  };
  return (
    <section className="flex flex-col gap-4 rounded-card-v3 border border-line bg-paper p-6 text-walnut" data-testid="ab-share">
      <h2 className="font-display text-2xl font-bold">{labels.title}</h2>
      <p className="text-ink-soft">{labels.note}</p>
      <div className="flex items-center gap-4">
        <div className="size-28 shrink-0 text-walnut" aria-hidden dangerouslySetInnerHTML={{ __html: qr }} />
        <p className="text-ink-soft">{labels.qrNote}</p>
      </div>
      <input readOnly value={url} className="min-h-12 w-full rounded-button border border-line bg-linen px-4 text-ink-soft" aria-label={labels.title} data-testid="ab-share-url" onFocus={(e) => e.currentTarget.select()} />
      <div className="flex flex-col gap-2 sm:flex-row">
        {canShare && (
          <button type="button" className={buttonCls("primary", "md", "light", "w-full")} onClick={() => void navigator.share({ url }).catch(() => undefined)}>
            {labels.send}
          </button>
        )}
        <button type="button" className={buttonCls("secondary", "md", "light", "w-full")} onClick={() => void copy()} data-testid="ab-share-copy">
          {copied ? labels.copied : labels.copy}
        </button>
      </div>
      {revokeUrl && labels.revoke && (
        <div className="flex flex-col gap-1">
          <button type="button" className={buttonCls("secondary", "md", "light", "w-full")} onClick={() => void revoke()} disabled={revoking === "busy"} data-testid="ab-share-revoke">
            {labels.revoke}
          </button>
          {revoking === "failed" && <p className="text-ink-soft" role="status">{labels.revokeFailed}</p>}
        </div>
      )}
    </section>
  );
}
