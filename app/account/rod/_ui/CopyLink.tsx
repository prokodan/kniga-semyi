"use client";
// Р5в (флаг rod_v1): ссылка для родни и «Скопировать ссылку». Без JavaScript ссылку можно выделить в поле.
import { useState } from "react";
import { useT } from "@/lib/i18n/client";

export function CopyLink({ link, field, button }: { link: string; field: string; button: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  return (
    <>
      <input readOnly value={link} aria-label={t("rod.inv.title")} className={field} data-testid="rod-link" onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className={button} data-testid="rod-copy" onClick={() => void navigator.clipboard?.writeText(link).then(() => setCopied(true), () => undefined)}>
        {t(copied ? "acc.form.link.copied" : "acc.form.link.copy")}
      </button>
    </>
  );
}
