"use client";
// Ф1 (#2166): описание фото — до 200 знаков, необязательно, можно надиктовать. Предложенных описаний нет: только слова семьи.
import { useCallback, useId, useState } from "react";
import { useLeaveGuard } from "@/components/draft/leave";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { useT } from "@/lib/i18n/client";
import { fitCaption } from "@/lib/photos/rules";
import { CAPTION_MAX } from "@/lib/photos/types";
import { photoCall } from "./api";
import { Dictate } from "./Dictate";

export function CaptionEditor({ token, id, caption, onDone }: { token: string; id: string; caption: string | null; onDone: (saved: boolean) => void }) {
  const { t, locale } = useT();
  const field = useId();
  const [text, setText] = useState(caption ?? "");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = text.trim() !== (caption ?? "").trim();
  const release = useLeaveGuard(dirty, t("ph.caption.leave"));
  const said = useCallback((words: string) => setText((was) => fitCaption(was.trim() ? `${was.trim()} ${words}` : words)), []);

  const save = async () => {
    setBusy(true);
    setError(null);
    const a = await photoCall(token, `/${id}`, { method: "PATCH", body: JSON.stringify({ caption: text, lang: locale }) });
    setBusy(false);
    if (!a.ok) return setError(a.message ?? t("ph.err.generic"));
    release();
    onDone(true);
  };

  return (
    <div className="flex flex-col gap-3" data-testid="photo-caption-editor">
      <label htmlFor={field} className="text-body-v3 font-semibold text-walnut">
        {t("ph.caption.label")}
      </label>
      <textarea
        id={field}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={CAPTION_MAX}
        rows={3}
        aria-describedby={`${field}-hint`}
        className="w-full rounded-card-v3 border border-line bg-paper p-4 text-body-v3 text-walnut"
      />
      <p id={`${field}-hint`} className={BOOK_V3.hint}>
        {text.length > CAPTION_MAX - 50 ? t("ph.caption.left", { n: Math.max(0, CAPTION_MAX - text.length) }) : t("ph.caption.hint", { max: CAPTION_MAX })}
      </p>
      <Dictate token={token} onText={said} onBusy={setVoice} />
      {error ? (
        <p role="alert" className="text-body-v3 text-danger">
          {error}
        </p>
      ) : null}
      <button type="button" onClick={() => void save()} disabled={busy || voice || !dirty} data-testid="photo-caption-save" className={BOOK_V3.primary}>
        {t("ph.caption.save")}
      </button>
      <button type="button" onClick={() => onDone(false)} disabled={busy || voice} className={BOOK_V3.secondary}>
        {t("ph.caption.cancel")}
      </button>
    </div>
  );
}
