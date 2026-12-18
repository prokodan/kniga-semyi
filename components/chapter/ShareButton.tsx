"use client";
import { useState } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { useT } from "@/lib/i18n/client";

// «Отправить семье»: меню «Поделиться» телефона (Web Share API), запасной вариант — копирование,
// WhatsApp и Telegram. Отправляется публичная ссылка на голос (без токена семьи — её нельзя использовать для записи).
export function ShareButton({ url, title, text }: { url: string; title: string; text: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const [more, setMore] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt(t("share.prompt"), url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    setMore(true);
  }

  const msg = encodeURIComponent(`${text} ${url}`);
  // три способа в ряд на 390 px — поля узкие, иначе «WhatsApp» переносится; вид — как у кнопки secondary
  const link = "press flex items-center justify-center rounded-button border border-line bg-paper px-2 py-3 text-ink active:bg-paper-deep";

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={() => void share()} className={buttonCls("primary", "lg", `button w-full ${MAIN}`)}>
        {t("share.send")}
      </button>
      {!more && (
        <button type="button" onClick={() => setMore(true)} className={buttonCls("quiet")}>
          {t("ch.share.more")}
        </button>
      )}
      {more && (
        <div className="grid grid-cols-3 gap-2">
          <a className={`${link} min-h-12`} href={`https://wa.me/?text=${msg}`} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a
            className={`${link} min-h-12`}
            href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Telegram
          </a>
          <button type="button" onClick={() => void copy()} className={`${link} min-h-12`}>
            {copied ? t("ch.share.done") : t("ch.share.link")}
          </button>
        </div>
      )}
    </div>
  );
}
