"use client";
// Д3c (флаг design_v3): плеер страницы голоса — кнопка 96 px, перемотка, время. Логика цепочки записей — та же, что у
// прежнего плеера (useVoiceChain); здесь только вид. Размеры SVG — атрибутами: без стилей они не растянутся на весь экран.
import { useSyncExternalStore } from "react";
import { fmt, recordingOf, useVoiceChain, type VoiceChain, type VoicePart } from "@/components/chapter/VoicePlayer";
import s from "./Listen.module.css";

export function ListenControls({ chain, label = "Слушать голос" }: { chain: VoiceChain; label?: string }) {
  const { playing, total, global } = chain;
  const progress = total ? Math.min(1000, Math.round((global / total) * 1000)) : 0;
  return (
    <>
      <button type="button" onClick={() => void chain.toggle()} aria-label={playing ? "Пауза" : label} className={s.play}>
        {playing ? (
          <svg viewBox="0 0 24 24" width={40} height={40} fill="currentColor" aria-hidden>
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width={44} height={44} fill="currentColor" aria-hidden>
            <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
          </svg>
        )}
      </button>
      <div className={s.track}>
        <span className={s.time}>{fmt(global)}</span>
        <input
          type="range"
          min={0}
          max={1000}
          value={progress}
          onChange={(e) => total && chain.seekGlobal((Number(e.target.value) / 1000) * total)}
          aria-label="Перемотка"
          className={s.range}
          disabled={!total}
        />
        <span className={s.time}>{fmt(total)}</span>
      </div>
    </>
  );
}

/** Отказ телефона воспроизвести запись: ссылка на файл текущей записи. */
export function ListenFailed({ src }: { src: string }) {
  return (
    <div className={s.card}>
      <p>Телефон не смог воспроизвести запись здесь.</p>
      <a href={src} className={s.link}>
        Открыть запись отдельно
      </a>
    </div>
  );
}

const never = () => () => {};

/**
 * Старый iPhone, на котором скрипты страницы не запустились: кнопка ▶ нарисована, но молчит. Через 6 секунд CSS
 * показывает прямые ссылки на записи; как только скрипты ожили, блока нет.
 */
export function ListenDirectLinks({ parts }: { parts: readonly VoicePart[] }) {
  const alive = useSyncExternalStore(never, () => true, () => false);
  if (alive) return null;
  return (
    <div className={s.late} data-testid="listen-direct">
      <p>Кнопка не играет? Откройте запись напрямую:</p>
      {parts.map((p, i) => (
        <a key={i} href={p.src} className={s.link}>
          {parts.length > 1 ? `Запись ${i + 1}` : "Открыть запись"}
        </a>
      ))}
    </div>
  );
}

export function ListenPlayer({ parts }: { parts: VoicePart[] }) {
  const [audio, chain] = useVoiceChain(parts);
  if (chain.failed) return <ListenFailed src={parts[chain.index]?.src ?? parts[0]!.src} />;
  const rec = recordingOf(parts, chain.index);

  return (
    <div className={s.player}>
      <audio ref={audio} src={chain.initialSrc} preload="metadata" playsInline />
      <ListenControls chain={chain} />
      {!chain.playing && chain.global === 0 && <p className={s.note}>Нажмите, чтобы услышать живой голос</p>}
      {rec.of > 1 && (
        <p className={s.sub}>
          Запись {rec.n} из {rec.of}: рассказ и ответы на уточнения
        </p>
      )}
      <ListenDirectLinks parts={parts} />
    </div>
  );
}
