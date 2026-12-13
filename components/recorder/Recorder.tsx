"use client";
// Кнопка записи с таймером, паузой, прослушиванием и запасным путём «загрузить файл».
import { useT } from "@/lib/i18n/client";
import { useEffect, useRef, useState } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import type { DraftMeta } from "./draft";
import { timerView } from "./long";
import { formatTime } from "./mime";
import { fileDuration } from "./upload";
import { useRecorder, type RecorderOptions, type Take, type TakePart } from "./useRecorder";

const MAX_FILE_BYTES = 50 * 1024 * 1024;

export interface RecorderProps {
  /** Лимит записи, секунд (по умолчанию 5 минут) */
  maxSec?: number;
  /**
   * #677 D (флаг long_record): мягкий предел, секунд. До него экран показывает его как предел записи (5:00); после —
   * таймер плавно меняет цвет, предел становится `maxSec` (20:00), под таймером — «Можете продолжать рассказ».
   */
  softSec?: number;
  /** #677 D: длина файла-части, секунд — запись идёт частями, готовая часть уходит в `onPart`. Без неё — один файл. */
  partSec?: number;
  onPart?: RecorderOptions["onPart"];
  /** Отправить дубль. Бросить ошибку — дубль останется, можно повторить. */
  onSend: (take: Take, onProgress: (p: number) => void) => Promise<void>;
  sendLabel?: string;
  startLabel?: string;
  /** Показывать «загрузить файл» */
  allowFile?: boolean;
  /** #65: ключ черновика на телефоне (запись не теряется при закрытии вкладки). Без ключа — как раньше. */
  draftKey?: string;
  /** Что сохранить вместе с черновиком (вопрос), вернётся в `take.restored` */
  draftMeta?: DraftMeta;
  /** Готовый неотправленный дубль появился / пропал */
  onTakeChange?: (take: Take | null) => void;
}

/** #677 D: прослушать запись из нескольких частей подряд — один плеер, части сменяются сами. */
function PartsPlayer({ parts }: { parts: TakePart[] }) {
  const { t } = useT();
  const [i, setI] = useState(0);
  const auto = useRef(false);
  const audio = useRef<HTMLAudioElement>(null);
  const n = Math.min(i, parts.length - 1);
  useEffect(() => {
    if (!auto.current) return;
    auto.current = false;
    void audio.current?.play().catch(() => undefined);
  }, [n]);
  return (
    <div className="flex flex-col gap-2">
      <audio
        ref={audio}
        controls
        src={parts[n]!.url}
        className="w-full"
        preload="metadata"
        onEnded={() => {
          if (n + 1 >= parts.length) return;
          auto.current = true;
          setI(n + 1);
        }}
      />
      <div className="flex items-center justify-between gap-3 text-sm text-muted">
        <span aria-live="polite">
          {t("rec.part", { n: n + 1, total: parts.length })}
        </span>
        <span className="flex gap-2">
          <button type="button" disabled={n === 0} onClick={() => setI(n - 1)} className={buttonCls("secondary", "md", "py-2 text-ink-soft disabled:opacity-40")}>
            {t("rec.prev")}
          </button>
          <button type="button" disabled={n + 1 >= parts.length} onClick={() => setI(n + 1)} className={buttonCls("secondary", "md", "py-2 text-ink-soft disabled:opacity-40")}>
            {t("rec.nextPart")}
          </button>
        </span>
      </div>
    </div>
  );
}

// D2 «Переплёт»: волна под таймером — декоративная (aria-hidden), без анализа звука: только стиль.
// Высоты — постоянные, «дышат» общим CSS (.rec-wave в app/globals.css); на паузе и при prefers-reduced-motion стоят.
const WAVE = [10, 18, 28, 16, 34, 22, 12, 26, 38, 20, 14, 30, 24, 36, 18, 10, 22, 32, 16, 28, 12, 24, 34, 18];

function Wave({ paused }: { paused: boolean }) {
  return (
    <div aria-hidden className="rec-wave flex h-10 items-center gap-1" data-paused={paused ? "true" : "false"}>
      {WAVE.map((h, i) => (
        <span key={i} className={`w-1 rounded-full ${paused ? "bg-line" : i % 3 === 0 ? "bg-seal" : "bg-seal/50"}`} style={{ height: h, animationDelay: `${(i % 6) * 110}ms` }} />
      ))}
    </div>
  );
}

// Плавная смена подписи: обе строки лежат в одной ячейке, меняется прозрачность (prefers-reduced-motion — сразу).
const FADE = "col-start-1 row-start-1 transition-opacity duration-700 ease-out motion-reduce:transition-none";

export function Recorder({
  maxSec = 300,
  softSec,
  partSec,
  onPart,
  onSend,
  sendLabel: sendLabelProp,
  startLabel: startLabelProp,
  allowFile = true,
  draftKey,
  draftMeta,
  onTakeChange,
}: RecorderProps) {
  const { t } = useT();
  const sendLabel = sendLabelProp ?? t("rec.send");
  const startLabel = startLabelProp ?? t("rec.start");
  const r = useRecorder({ maxSec, draftKey, draftMeta, partSec, onPart });
  const ready = r.state === "stopped" ? r.take : null;
  const onTakeRef = useRef(onTakeChange);
  useEffect(() => {
    onTakeRef.current = onTakeChange;
  });
  useEffect(() => {
    onTakeRef.current?.(ready);
  }, [ready]);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sendError, setSendError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function send() {
    if (!r.take || sending) return;
    setSending(true);
    setSendError(null);
    setProgress(0);
    try {
      await onSend(r.take, setProgress);
      r.reset();
    } catch (e) {
      setSendError(e instanceof Error ? e.message : t("rec.err.send"));
    } finally {
      setSending(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const type = file.type || (/\.m4a$/i.test(file.name) ? "audio/mp4" : "");
    if (!type.startsWith("audio/") && !type.startsWith("video/")) {
      r.setError(t("rec.err.notAudio"));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      r.setError(t("rec.err.tooBig"));
      return;
    }
    const url = URL.createObjectURL(file);
    const durationSec = await fileDuration(url);
    r.loadFile({ blob: file, url, mime: type, durationSec, source: "file" });
  }

  const recording = r.state === "recording";
  const paused = r.state === "paused";
  const left = Math.max(0, maxSec - r.elapsed);
  // #677 D: до мягкого предела — «/ 5:00», после — «/ 20:00», другой цвет таймера и подсказка
  const long = softSec != null && softSec < maxSec;
  const { extended } = timerView(r.elapsed, { maxSec, softSec });

  return (
    <div className="flex flex-col gap-4">
      {(r.state === "idle" || r.state === "error" || r.state === "requesting") && (
        <button data-testid="record-start"
          type="button"
          onClick={() => void r.start()}
          disabled={r.state === "requesting"}
          className={buttonCls("primary", "lg", `gap-3 py-5 text-elder ${MAIN}`)}
        >
          <span aria-hidden className="inline-block size-4 rounded-full bg-paper" />
          {r.state === "requesting" ? t("rec.micOn") : startLabel}
        </button>
      )}

      {(recording || paused) && (
        <div className={cardCls("paper", "md", "flex flex-col items-center gap-4")}>
          <div className="flex items-center gap-3" aria-live="polite">
            <span aria-hidden className={`inline-block size-4 rounded-full ${recording ? "animate-pulse bg-seal" : "bg-muted"}`} />
            <span
              data-testid="rec-timer"
              data-extended={extended ? "true" : "false"}
              className={`font-serif text-4xl tabular-nums transition-colors duration-1000 ease-out motion-reduce:transition-none ${extended ? "text-jade" : "text-ink"}`}
            >
              {formatTime(r.elapsed)}
            </span>
            {long ? (
              <span className="grid text-muted" data-testid="rec-limit">
                <span className={`${FADE} ${extended ? "opacity-0" : "opacity-100"}`} aria-hidden={extended}>
                  / {formatTime(softSec)}
                </span>
                <span className={`${FADE} ${extended ? "opacity-100" : "opacity-0"}`} aria-hidden={!extended}>
                  / {formatTime(maxSec)}
                </span>
              </span>
            ) : (
              <span className="text-muted">/ {formatTime(maxSec)}</span>
            )}
          </div>
          {long && recording && left > 30 ? (
            <p className="grid text-center text-sm text-muted">
              <span className={`${FADE} ${extended ? "opacity-0" : "opacity-100"}`} aria-hidden={extended}>
                {t("rec.recording")}
              </span>
              <span className={`${FADE} text-ink-soft ${extended ? "opacity-100" : "opacity-0"}`} aria-hidden={!extended} data-testid="rec-continue">
                {t("rec.keepGoing", { min: Math.round(maxSec / 60) })}
              </span>
            </p>
          ) : (
            <p className="text-sm text-muted">
              {recording ? (left <= 30 ? t("rec.left", { s: Math.ceil(left) }) : t("rec.recording")) : t("rec.paused")}
            </p>
          )}
          <Wave paused={!recording} />
          {/* D2: главное действие — «Готово» печатью во всю ширину; «Пауза» / «Продолжить» — второй уровень */}
          <button data-testid="record-done" type="button" onClick={r.stop} className={buttonCls("primary", "lg", `w-full text-xl ${MAIN}`)}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
            {t("rec.done")}
          </button>
          {recording ? (
            <button data-testid="record-pause" type="button" onClick={r.pause} className={buttonCls("secondary", "md", "w-full text-lg")}>
              {t("rec.pause")}
            </button>
          ) : (
            <button data-testid="record-resume" type="button" onClick={r.resume} className={buttonCls("secondary", "md", "w-full text-lg")}>
              {t("rec.resume")}
            </button>
          )}
        </div>
      )}

      {r.state === "stopped" && r.take && (
        <div className={cardCls("paper", "md", "flex flex-col gap-3")}>
          <p className="text-ink-soft">
            {r.take.source === "file" ? t("rec.fileChosen") : t("rec.takeReady")}
            {r.take.durationSec > 0 ? ` · ${formatTime(r.take.durationSec)}` : ""}. {t("rec.listenFirst")}
          </p>
          {r.take.parts ? <PartsPlayer parts={r.take.parts} /> : <audio controls src={r.take.url} className="w-full" preload="metadata" />}
          {sending && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(progress * 100)}>
              <div className="h-full bg-jade transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
          )}
          <button data-testid="record-send"
            type="button"
            onClick={() => void send()}
            disabled={sending}
            className={buttonCls("primary", "lg", `py-4 text-elder ${MAIN}`)}
          >
            {sending ? t("rec.sending", { p: Math.round(progress * 100) }) : sendLabel}
          </button>
          <button data-testid="record-again" type="button" onClick={r.reset} disabled={sending} className={buttonCls("secondary", "md", "text-ink-soft")}>
            {t("rec.again")}
          </button>
        </div>
      )}

      {r.notice && <p className={cardCls("paper", "md", "text-ink", "border-warning/40")}>{r.notice}</p>}
      {(r.error || sendError) && <p className={cardCls("paper", "md", "text-danger", "border-danger/40")}>{sendError ?? r.error}</p>}

      {allowFile && !recording && !paused && !sending && (
        <>
          <button data-testid="record-upload" type="button" onClick={() => fileInput.current?.click()} className={buttonCls("quiet", "md", "underline")}>
            {t("rec.upload")}
          </button>
          <input ref={fileInput} type="file" accept="audio/*,.m4a,.mp3,.ogg,.opus,.wav,.aac" className="hidden" onChange={(e) => void onFile(e)} />
        </>
      )}
    </div>
  );
}
