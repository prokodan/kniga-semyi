"use client";
// Ц7: «Скопировать ссылку». Буфер недоступен — адрес рядом, его можно выделить руками.
import { useState } from "react";
import { useT } from "@/lib/i18n/client";

export function CopyButton({ url, className }: { url: string; className: string }) {
  const { t } = useT();
  const [done, setDone] = useState(false);
  async function copy() {
    const ok = await navigator.clipboard.writeText(url).then(
      () => true,
      () => false,
    );
    setDone(ok);
    if (ok) setTimeout(() => setDone(false), 2500);
  }
  return (
    <button type="button" onClick={() => void copy()} className={className} data-testid="copy-link">
      <span aria-live="polite">{t(done ? "cm.copied" : "cm.copy")}</span>
    </button>
  );
}
