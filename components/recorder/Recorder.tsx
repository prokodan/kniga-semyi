"use client";
// Кнопка записи с таймером, паузой, прослушиванием и запасным путём «загрузить файл».
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { FailNote, SlowNote } from "@/components/ui/form";
import { ProgressFill } from "@/components/ui/motion/ProgressFill";
import { AutoSend } from "./AutoSend";
import { autoSendable } from "./auto-send";
import type { DraftMeta } from "./draft";
import { setLiveTake } from "./live-take";
import { timerView } from "./long";
import { formatTime } from "./mime";
import { fileDuration } from "./upload";
import { useRecorder, type RecorderOptions, type Take, type TakePart } from "./useRecorder";
import { REC_V3 } from "./record-v3";
import styles from "./RecorderV3.module.css";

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
  /**
   * Д3a (флаг design_v3): вид v3 — большая круглая медная кнопка, пульс и волна, крупный статус и время на тёмном экране.
   * Логика, кнопки, их порядок, тексты и data-testid те же. Не задан — прежняя разметка.
   */
  v3?: boolean;
  /** #816 (флаг send_on_done): «Готово» само отправляет рассказ через 10 секунд, если не нажали «Отменить». Не задан — как раньше. */
  autoSend?: boolean;
  /** #816: идёт отсчёт или отправка — экран закрывает кнопки, которые увели бы от записи */
  onAutoSend?: (busy: boolean) => void;
  /** #816: планшет центра — «Завершить» во время отсчёта отправляет запись сразу */
  sendNowRef?: RefObject<(() => void) | null>;
  /**
   * П1 (флаг kin_one_screen): согласие и запись на одном экране — пока согласие не дано, начать запись, выбрать файл и отправить
   * нельзя; текст (что осталось заполнить) стоит под кнопкой. Идущую запись остановить и прослушать можно всегда. Не задан — как раньше.
   */
  locked?: string | null;
}

/** #677 D: прослушать запись из нескольких частей подряд — один плеер, части сменяются сами. */
function PartsPlayer({ parts, v3 = false }: { parts: TakePart[]; v3?: boolean }) {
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
  const onEnded = () => {
    if (n + 1 >= parts.length) return;
    auto.current = true;
    setI(n + 1);
  };
  // Д3a (флаг design_v3): тот же плеер частей на тёмном экране — подписи 18 px, кнопки ≥ 56 px
  if (v3) {
    return (
      <div className="flex flex-col gap-3">
        <audio ref={audio} controls src={parts[n]!.url} className="w-full" preload="metadata" onEnded={onEnded} />
        <div className="flex flex-wrap items-center justify-between gap-3 text-lg text-on-dark">
          <span aria-live="polite">{t("rec.part", { n: n + 1, total: parts.length })}</span>
          <span className="flex gap-2">
            <button type="button" disabled={n === 0} onClick={() => setI(n - 1)} className={REC_V3.quiet}>
              {t("rec.prev")}
            </button>
            <button type="button" disabled={n + 1 >= parts.length} onClick={() => setI(n + 1)} className={REC_V3.quiet}>
              {t("rec.nextPart")}
            </button>
          </span>
        </div>
      </div>
    );
  }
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
    <div aria-hidden data-rec-wave className="rec-wave flex h-10 items-center gap-1" data-paused={paused ? "true" : "false"}>
      {WAVE.map((h, i) => (
        <span key={i} className={`w-1 rounded-full ${paused ? "bg-line" : i % 3 === 0 ? "bg-seal" : "bg-seal/50"}`} style={{ height: h, animationDelay: `${(i % 6) * 110}ms` }} />
      ))}
    </div>
  );
}

// Д3a (флаг design_v3): волна v3 — 12 полос (макет Product.html), только пока идёт запись; на паузе и при
// prefers-reduced-motion стоит (RecorderV3.module.css). Декоративная, как и прежняя: звук не анализирует — микрофон не трогаем.
const WAVE_V3 = [0, -0.3, -0.6, -0.9, -0.2, -0.5, -0.8, -0.1, -0.4, -0.7, -1, -0.15];

function WaveV3({ paused }: { paused: boolean }) {
  return (
    <div aria-hidden data-rec-wave className={styles.wave} data-paused={paused ? "true" : "false"} data-testid="rec-wave-v3">
      {WAVE_V3.map((d, i) => (
        <span key={i} className={styles.bar} style={{ animationDelay: `${d}s` }} />
      ))}
    </div>
  );
}

// Плавная смена подписи: обе строки лежат в одной ячейке, меняется прозрачность (prefers-reduced-motion — сразу).
const FADE = "col-start-1 row-start-1 transition-opacity duration-[240ms] ease-out motion-reduce:transition-none";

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
  v3 = false,
  autoSend = false,
  onAutoSend,
  sendNowRef,
  locked = null,
}: RecorderProps) {
  const { t } = useT();
  const lockId = useId();
  const lock = locked ? { "aria-describedby": lockId } : {};
  const lockNote = locked ? (
    <p id={lockId} data-testid="record-locked" className={v3 ? REC_V3.soft : "text-ink-soft"}>
      {locked}
    </p>
  ) : null;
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
  // #816: отсчёт — один раз на запись: отменили или отправка не удалась — дальше прежняя карточка с «Отправить»
  const [handled, setHandled] = useState<Take | null>(null);
  const counting = autoSend && !locked && !sending && handled !== ready && autoSendable(ready);
  const autoBusy = counting || (autoSend && sending);
  const onAutoRef = useRef(onAutoSend);
  useEffect(() => {
    onAutoRef.current = onAutoSend;
  });
  useEffect(() => {
    onAutoRef.current?.(autoBusy);
  }, [autoBusy]);
  useEffect(() => () => onAutoRef.current?.(false), []);
  // Р2б: пока запись идёт или не отправлена, лист переключения книг в другую книгу не ведёт (live-take.ts)
  const live = sending || r.state === "requesting" || r.state === "recording" || r.state === "paused" || Boolean(ready);
  const [liveId] = useState(() => Symbol("take"));
  useEffect(() => {
    setLiveTake(liveId, live);
  }, [liveId, live]);
  useEffect(() => () => setLiveTake(liveId, false), [liveId]);

  async function send() {
    if (!r.take || sending || locked) return;
    setHandled(r.take);
    setSending(true);
    setSendError(null);
    setProgress(0);
    try {
      await onSend(r.take, setProgress);
      r.reset();
    } catch (e) {
      setSendError(errorText(e, t("act.err.net"), t("rec.err.send")));
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (!sendNowRef) return;
    sendNowRef.current = counting ? () => void send() : null;
    return () => {
      sendNowRef.current = null;
    };
  });
  const auto = counting && <AutoSend v3={v3} onDue={() => void send()} onCancel={() => setHandled(r.take)} onAgain={r.reset} />;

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
  // #2011: отказ — один, над кнопкой записи или отправки, и слышен диктору
  const reason = sendError ?? r.error;
  const fail = reason ? <FailNote text={reason} testId="record-fail" className={v3 ? REC_V3.error : cardCls("paper", "md", "text-danger", "border-danger/40")} /> : null;
  const pct = Math.round(progress * 100);
  // #2007: молчит — это когда проценты стоят: длинная запись на медленной связи идёт дольше 12 секунд, но идёт
  const slow = <SlowNote key={pct} busy={sending} className={v3 ? REC_V3.soft : "text-ink-soft"} />;
  const left = Math.max(0, maxSec - r.elapsed);
  // #677 D: до мягкого предела — «/ 5:00», после — «/ 20:00», другой цвет таймера и подсказка
  const long = softSec != null && softSec < maxSec;
  const { extended } = timerView(r.elapsed, { maxSec, softSec });

  // Д3a (флаг design_v3): вид v3. Те же состояния (готов / микрофон включается / идёт запись / пауза / запись готова /
  // отправка / ошибка), те же кнопки в том же порядке, тексты и data-testid; меняется только вид. Без флага — разметка ниже.
  if (v3) {
    return (
      <div className="flex flex-col gap-4" data-testid="recorder-v3" data-state={r.state}>
        {fail}
        {(r.state === "idle" || r.state === "error" || r.state === "requesting") && (
          <button data-testid="record-start" type="button" onClick={() => void r.start()} disabled={r.state === "requesting" || Boolean(locked)} {...lock} className={REC_V3.round} data-rec-main="start">
            <span aria-hidden className={REC_V3.circle} data-rec-circle>
              <span className="size-8 rounded-full bg-paper" />
            </span>
            <span>{r.state === "requesting" ? t("rec.micOn") : startLabel}</span>
          </button>
        )}

        {(recording || paused) && (
          <div className="flex flex-col items-center gap-4" data-rec-main="live">
            <div className="flex items-baseline gap-3" aria-live="polite">
              <span aria-hidden className={`inline-block size-4 self-center rounded-full ${recording ? "bg-copper-light motion-safe:animate-pulse" : "bg-on-dark-muted"}`} />
              <span
                data-testid="rec-timer"
                data-extended={extended ? "true" : "false"}
                className={`${REC_V3.timer} transition-colors duration-[240ms] ease-out motion-reduce:transition-none ${extended ? "text-copper-light" : "text-paper"}`}
              >
                {formatTime(r.elapsed)}
              </span>
              {long ? (
                <span className="grid text-lg text-on-dark-muted" data-testid="rec-limit">
                  <span className={`${FADE} ${extended ? "opacity-0" : "opacity-100"}`} aria-hidden={extended}>
                    / {formatTime(softSec)}
                  </span>
                  <span className={`${FADE} ${extended ? "opacity-100" : "opacity-0"}`} aria-hidden={!extended}>
                    / {formatTime(maxSec)}
                  </span>
                </span>
              ) : (
                <span className="text-lg text-on-dark-muted">/ {formatTime(maxSec)}</span>
              )}
            </div>
            {long && recording && left > 30 ? (
              <p className={`grid ${REC_V3.status}`}>
                <span className={`${FADE} ${extended ? "opacity-0" : "opacity-100"}`} aria-hidden={extended}>
                  {t("rec.recording")}
                </span>
                <span className={`${FADE} text-paper ${extended ? "opacity-100" : "opacity-0"}`} aria-hidden={!extended} data-testid="rec-continue">
                  {t("rec.keepGoing", { min: Math.round(maxSec / 60) })}
                </span>
              </p>
            ) : (
              <p className={REC_V3.status}>{recording ? (left <= 30 ? t("rec.left", { s: Math.ceil(left) }) : t("rec.recording")) : t("rec.paused")}</p>
            )}
            <WaveV3 paused={!recording} />
            {/* главное действие — «Готово» большой круглой кнопкой с пульсом; «Пауза» / «Продолжить» — второй уровень */}
            <button data-testid="record-done" type="button" onClick={r.stop} className={REC_V3.round}>
              <span aria-hidden className={REC_V3.circleBox} data-rec-circle-box>
                <span className={styles.ring} data-on={recording ? "true" : "false"} />
                <span className={REC_V3.circle} data-rec-circle>
                  <span className="size-9 rounded-lg bg-paper" />
                </span>
              </span>
              <span>{t("rec.done")}</span>
            </button>
            {recording ? (
              <button data-testid="record-pause" type="button" onClick={r.pause} className={REC_V3.secondary}>
                {t("rec.pause")}
              </button>
            ) : (
              <button data-testid="record-resume" type="button" onClick={r.resume} className={REC_V3.secondary}>
                {t("rec.resume")}
              </button>
            )}
          </div>
        )}

        {auto}
        {r.state === "stopped" && r.take && !counting && (
          <div className={REC_V3.card} data-rec-main="take">
            <p className={REC_V3.text}>
              {r.take.source === "file" ? t("rec.fileChosen") : t("rec.takeReady")}
              {r.take.durationSec > 0 ? ` · ${formatTime(r.take.durationSec)}` : ""}. {t("rec.listenFirst")}
            </p>
            {r.take.parts ? <PartsPlayer parts={r.take.parts} v3 /> : <audio controls src={r.take.url} className="w-full" preload="metadata" />}
            {sending && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-line-dark" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("rec.sending", { p: pct })}>
                <ProgressFill value={progress} className="bg-copper-light" />
              </div>
            )}
            {slow}
            <button data-testid="record-send" type="button" onClick={() => void send()} disabled={sending || Boolean(locked)} aria-busy={sending || undefined} {...lock} className={REC_V3.primary}>
              {sending ? t("rec.sending", { p: pct }) : sendLabel}
            </button>
            <button data-testid="record-again" type="button" onClick={r.reset} disabled={sending} className={REC_V3.secondary}>
              {t("rec.again")}
            </button>
          </div>
        )}

        {!recording && !paused && lockNote}
        {r.notice && <p className={REC_V3.warn}>{r.notice}</p>}

        {allowFile && !recording && !paused && !sending && !counting && (
          <>
            <button data-testid="record-upload" type="button" onClick={() => fileInput.current?.click()} disabled={Boolean(locked)} className={`${REC_V3.quiet} underline`}>
              {t("rec.upload")}
            </button>
            <input ref={fileInput} type="file" accept="audio/*,.m4a,.mp3,.ogg,.opus,.wav,.aac" className="hidden" onChange={(e) => void onFile(e)} />
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {fail}
      {(r.state === "idle" || r.state === "error" || r.state === "requesting") && (
        <button data-testid="record-start"
          type="button"
          onClick={() => void r.start()}
          disabled={r.state === "requesting" || Boolean(locked)}
          {...lock}
          className={buttonCls("primary", "lg", `gap-3 py-5 text-elder ${MAIN}`)}
          data-rec-main="start"
        >
          <span aria-hidden className="inline-block size-4 rounded-full bg-paper" />
          {r.state === "requesting" ? t("rec.micOn") : startLabel}
        </button>
      )}

      {(recording || paused) && (
        <div className={cardCls("paper", "md", "flex flex-col items-center gap-4")} data-rec-main="live">
          <div className="flex items-center gap-3" aria-live="polite">
            <span aria-hidden className={`inline-block size-4 rounded-full ${recording ? "motion-safe:animate-pulse bg-seal" : "bg-muted"}`} />
            <span
              data-testid="rec-timer"
              data-extended={extended ? "true" : "false"}
              className={`font-serif text-4xl tabular-nums transition-colors duration-[240ms] ease-out motion-reduce:transition-none ${extended ? "text-jade" : "text-ink"}`}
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

      {auto}
      {r.state === "stopped" && r.take && !counting && (
        <div className={cardCls("paper", "md", "flex flex-col gap-3")} data-rec-main="take">
          <p className="text-ink-soft">
            {r.take.source === "file" ? t("rec.fileChosen") : t("rec.takeReady")}
            {r.take.durationSec > 0 ? ` · ${formatTime(r.take.durationSec)}` : ""}. {t("rec.listenFirst")}
          </p>
          {r.take.parts ? <PartsPlayer parts={r.take.parts} /> : <audio controls src={r.take.url} className="w-full" preload="metadata" />}
          {sending && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("rec.sending", { p: pct })}>
              <ProgressFill value={progress} className="bg-jade" />
            </div>
          )}
          {slow}
          <button data-testid="record-send"
            type="button"
            onClick={() => void send()}
            disabled={sending || Boolean(locked)}
            aria-busy={sending || undefined}
            {...lock}
            className={buttonCls("primary", "lg", `py-4 text-elder ${MAIN}`)}
          >
            {sending ? t("rec.sending", { p: pct }) : sendLabel}
          </button>
          <button data-testid="record-again" type="button" onClick={r.reset} disabled={sending} className={buttonCls("secondary", "md", "text-ink-soft")}>
            {t("rec.again")}
          </button>
        </div>
      )}

      {!recording && !paused && lockNote}
      {r.notice && <p className={cardCls("paper", "md", "text-ink", "border-warning/40")}>{r.notice}</p>}

      {allowFile && !recording && !paused && !sending && !counting && (
        <>
          <button data-testid="record-upload" type="button" onClick={() => fileInput.current?.click()} disabled={Boolean(locked)} className={buttonCls("quiet", "md", "underline")}>
            {t("rec.upload")}
          </button>
          <input ref={fileInput} type="file" accept="audio/*,.m4a,.mp3,.ogg,.opus,.wav,.aac" className="hidden" onChange={(e) => void onFile(e)} />
        </>
      )}
    </div>
  );
}
