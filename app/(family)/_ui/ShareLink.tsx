"use client";
import { useT } from "@/lib/i18n/client";
import { useState } from "react";

/** П1 (флаг narrator_link): кому ссылка. Рассказчику — сразу вопросы (/record), родным — сама книга (/f). */
export type ShareTo = "family" | "narrator";
export const sharePath = (token: string, to: ShareTo = "family") => (to === "narrator" ? `/record/${token}` : `/f/${token}`);

/** Действия со ссылкой на книгу: меню «Поделиться» телефона (нет — копируем) и «скопировать». */
export function useShareBook(token: string, title: string, to: ShareTo = "family") {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${sharePath(token, to)}`;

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
        await navigator.share({ title, text: to === "narrator" ? t("share.narrator.text") : t("share.text", { title }), url: url() });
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
// П1 (флаг narrator_link): `narrator` — две подписанные ссылки, «Рассказчику» (сразу вопросы) и «Родным» (книга).
export function ShareLink({ token, title, narrator = false }: { token: string; title: string; narrator?: boolean }) {
  const { t } = useT();
  const { copied, copy, share } = useShareBook(token, title);
  if (narrator)
    return (
      <div className="flex flex-col gap-5" data-testid="share-two">
        <ShareRow token={token} title={title} to="narrator" />
        <ShareRow token={token} title={title} to="family" />
      </div>
    );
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

function ShareRow({ token, title, to }: { token: string; title: string; to: ShareTo }) {
  const { t } = useT();
  const { copied, copy, share } = useShareBook(token, title, to);
  const main = to === "narrator" ? "bg-seal text-paper font-semibold" : "border border-line bg-paper text-ink";
  return (
    <div className="flex flex-col gap-2" role="group" aria-label={t(`share.${to}`)} data-testid={`share-${to}`} data-path={sharePath(token, to)}>
      <p className="font-semibold text-ink">{t(`share.${to}`)}</p>
      <p className="text-ink-soft">{t(`share.${to}.note`)}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => void share()} className={`press min-h-12 flex-1 rounded-button px-4 py-3 ${main}`}>
          {t(`share.${to}.send`)}
        </button>
        <button type="button" onClick={() => void copy()} className="press min-h-12 rounded-button px-4 py-3 text-ink underline underline-offset-4">
          {copied ? t("share.copied") : t("share.copy")}
        </button>
      </div>
    </div>
  );
}
