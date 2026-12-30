"use client";
// Ф1 (#2166): «Надиктовать» описание фото — запись до минуты, текст дописывается в поле, сохраняет семья сама. Запись не хранится.
import { useCallback, useEffect, useRef, useState } from "react";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { formatTime } from "@/components/recorder/mime";
import { useRecorder, type Take } from "@/components/recorder/useRecorder";
import { useT } from "@/lib/i18n/client";
import { DICTATE_MAX_SEC } from "@/lib/photos/rules";
import { photoCall } from "./api";

export function Dictate({ token, onText, onBusy }: { token: string; onText: (text: string) => void; onBusy?: (busy: boolean) => void }) {
  const { t, locale } = useT();
  const r = useRecorder({ maxSec: DICTATE_MAX_SEC });
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sent = useRef<Take | null>(null);
  const { take, reset } = r;

  const read = useCallback(
    async (x: Take) => {
      setReading(true);
      setError(null);
      const form = new FormData();
      form.set("audio", x.blob, "caption");
      form.set("lang", locale);
      form.set("durationSec", String(x.durationSec));
      const a = await photoCall<{ text: string }>(token, "/dictate", { method: "POST", body: form });
      if (a.ok) onText(a.data.text);
      else setError(a.message ?? t("ph.err.generic"));
      setReading(false);
      reset();
    },
    [locale, onText, reset, t, token],
  );

  // запись закончилась (кнопкой или по времени) — сразу в текст, один раз на запись
  useEffect(() => {
    if (!take || sent.current === take) return;
    sent.current = take;
    void Promise.resolve().then(() => read(take));
  }, [take, read]);

  const live = r.state === "recording" || r.state === "paused" || r.state === "requesting";
  useEffect(() => onBusy?.(live || reading), [live, reading, onBusy]);

  return (
    <div className="flex flex-col gap-2">
      {live ? (
        <button type="button" onClick={() => r.stop()} disabled={r.state === "requesting"} data-testid="photo-dictate-stop" className={BOOK_V3.secondary}>
          {t("ph.caption.stop")} · {formatTime(r.elapsed)}
        </button>
      ) : (
        <button type="button" onClick={() => void r.start()} disabled={reading} data-testid="photo-dictate" className={BOOK_V3.secondary}>
          {t("ph.caption.dictate")}
        </button>
      )}
      <p role="status" className={live || reading ? BOOK_V3.hint : "sr-only"}>
        {live ? t("ph.caption.listening") : reading ? t("ph.caption.reading") : ""}
      </p>
      {error || r.error ? (
        <p role="alert" className="text-body-v3 text-danger">
          {error ?? r.error}
        </p>
      ) : null}
    </div>
  );
}
