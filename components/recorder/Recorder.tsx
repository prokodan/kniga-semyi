"use client";
// Кнопка записи с таймером, паузой, прослушиванием и запасным путём «загрузить файл».
import { useEffect, useRef, useState } from "react";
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
          Часть {n + 1} из {parts.length}
        </span>
        <span className="flex gap-2">
          <button type="button" disabled={n === 0} onClick={() => setI(n - 1)} className="rounded-button border border-line bg-paper px-4 py-2 text-ink-soft disabled:opacity-40">
            ← Назад
          </button>
          <button type="button" disabled={n + 1 >= parts.length} onClick={() => setI(n + 1)} className="rounded-button border border-line bg-paper px-4 py-2 text-ink-soft disabled:opacity-40">
            Дальше →
          </button>
        </span>
      </div>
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
  sendLabel = "Отправить",
  startLabel = "Начать запись",
  allowFile = true,
  draftKey,
  draftMeta,
  onTakeChange,
}: RecorderProps) {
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
      setSendError(e instanceof Error ? e.message : "Не получилось отправить. Попробуйте ещё раз.");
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
      r.setError("Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav).");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      r.setError("Файл больше 50 МБ. Выберите запись покороче.");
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
        <button
          type="button"
          onClick={() => void r.start()}
          disabled={r.state === "requesting"}
          className="flex items-center justify-center gap-3 rounded-button bg-seal px-6 py-5 text-elder font-semibold text-paper shadow-card active:bg-seal-dark disabled:opacity-60"
        >
          <span aria-hidden className="inline-block size-4 rounded-full bg-paper" />
          {r.state === "requesting" ? "Включаем микрофон…" : startLabel}
        </button>
      )}

      {(recording || paused) && (
        <div className="flex flex-col items-center gap-4 rounded-card bg-paper-deep p-5 shadow-card">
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
                Идёт запись — говорите спокойно, не торопитесь
              </span>
              <span className={`${FADE} text-ink-soft ${extended ? "opacity-100" : "opacity-0"}`} aria-hidden={!extended} data-testid="rec-continue">
                Можете продолжать рассказ — до {Math.round(maxSec / 60)} минут
              </span>
            </p>
          ) : (
            <p className="text-sm text-muted">
              {recording ? (left <= 30 ? `Осталось ${Math.ceil(left)} секунд` : "Идёт запись — говорите спокойно, не торопитесь") : "Пауза"}
            </p>
          )}
          <div className="grid w-full grid-cols-2 gap-3">
            {recording ? (
              <button type="button" onClick={r.pause} className="rounded-button border border-line bg-paper px-4 py-3 text-lg">
                Пауза
              </button>
            ) : (
              <button type="button" onClick={r.resume} className="rounded-button border border-line bg-paper px-4 py-3 text-lg">
                Продолжить
              </button>
            )}
            <button type="button" onClick={r.stop} className="rounded-button bg-ink px-4 py-3 text-lg text-paper">
              Готово
            </button>
          </div>
        </div>
      )}

      {r.state === "stopped" && r.take && (
        <div className="flex flex-col gap-3 rounded-card bg-paper-deep p-5 shadow-card">
          <p className="text-ink-soft">
            {r.take.source === "file" ? "Файл выбран" : "Запись готова"}
            {r.take.durationSec > 0 ? ` · ${formatTime(r.take.durationSec)}` : ""}. Прослушайте перед отправкой:
          </p>
          {r.take.parts ? <PartsPlayer parts={r.take.parts} /> : <audio controls src={r.take.url} className="w-full" preload="metadata" />}
          {sending && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(progress * 100)}>
              <div className="h-full bg-jade transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
          )}
          <button
            type="button"
            onClick={() => void send()}
            disabled={sending}
            className="rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
          >
            {sending ? `Отправляем… ${Math.round(progress * 100)}%` : sendLabel}
          </button>
          <button type="button" onClick={r.reset} disabled={sending} className="rounded-button border border-line px-4 py-3 text-ink-soft">
            Записать заново
          </button>
        </div>
      )}

      {r.notice && <p className="rounded-card border border-warning/40 bg-paper p-4 text-ink">{r.notice}</p>}
      {(r.error || sendError) && <p className="rounded-card border border-danger/40 bg-paper p-4 text-danger">{sendError ?? r.error}</p>}

      {allowFile && !recording && !paused && !sending && (
        <>
          <button type="button" onClick={() => fileInput.current?.click()} className="text-center text-ink-soft underline underline-offset-4">
            или загрузить запись из диктофона
          </button>
          <input ref={fileInput} type="file" accept="audio/*,.m4a,.mp3,.ogg,.opus,.wav,.aac" className="hidden" onChange={(e) => void onFile(e)} />
        </>
      )}
    </div>
  );
}
