"use client";
// Ц6 (docs/v3/CENTERS.md §7.1): «Скопировать» ссылку для семьи. Поле видно целиком: не сработала кнопка — выделяют руками.
import { useState } from "react";
import { CV3 } from "@/components/center/v3";
import { useT } from "@/lib/i18n/client";

export function CopyLink({ url }: { url: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <>
      <input readOnly value={url} aria-label={t("ch.hand.link")} className={CV3.input} data-testid="hand-url" onFocus={(e) => e.currentTarget.select()} />
      <button type="button" onClick={() => void copy()} className={CV3.ghost} data-testid="hand-copy" aria-live="polite">
        {t(copied ? "ch.hand.copied" : "ch.hand.copy")}
      </button>
    </>
  );
}
