"use client";
import { useT } from "@/lib/i18n/client";
import { useState } from "react";

/** Действия со ссылкой на книгу: меню «Поделиться» телефона (нет — копируем) и «скопировать». */
export function useShareBook(token: string, title: string) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}/f/${token}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
    } catch {
      window.prompt(t("share.prompt"), url()); // старые браузеры без Clipboard API
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: t("share.text", { title }), url: url() });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    await copy();
  }

  return { copied, copy, share };
}

// Ссылка на книгу: «отправить» (меню «Поделиться» телефона) и «скопировать».
export function ShareLink({ token, title }: { token: string; title: string }) {
  const { t } = useT();
  const { copied, copy, share } = useShareBook(token, title);
  return (
    <div className="grid grid-cols-2 gap-3">
      <button type="button" onClick={() => void share()} className="rounded-button bg-ink px-4 py-3 text-paper">
        {t("share.send")}
      </button>
      <button type="button" onClick={() => void copy()} className="rounded-button border border-line bg-paper px-4 py-3">
        {copied ? t("share.copied") : t("share.copy")}
      </button>
    </div>
  );
}
