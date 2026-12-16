"use client";
// Л1d (флаг lang_live): список вариантов языка для LangSheet — радио + ▶ образец голоса (если есть) или пометка вместо него.
// Общий для листа «На каком языке спрашивать?» (экран записи) и листа «Язык сайта» (шапка, /account). Сам ничего не
// сохраняет: выбор — наружу через onPick. Играет один образец за раз; закрытие листа (unmount) останавливает звук.
import { useEffect, useState } from "react";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

export interface LangChoiceOption {
  id: string;
  label: string;
  /** клип-образец голоса; нет и задан noSample — вместо ▶ пометка */
  sample?: string;
  /** пометка вместо ▶ («вопросы будут текстом»); у списка без образцов вообще (язык сайта) не задаётся */
  noSample?: string;
  /** подпись языка для атрибута lang (язык сайта — на самом языке) */
  lang?: string;
}

const playBtn = "flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-walnut";

export function LangChoiceList({
  name,
  label,
  options,
  value,
  onPick,
  disabled = false,
  playLabel,
  stopLabel,
  testId,
}: {
  name: string;
  label: string;
  options: readonly LangChoiceOption[];
  value: string;
  onPick: (id: string) => void;
  disabled?: boolean;
  playLabel: string;
  stopLabel: string;
  testId: string;
}) {
  const [playing, setPlaying] = useState<string | null>(null);
  useEffect(() => {
    if (!playing) return;
    const a = new Audio(playing);
    const stop = () => setPlaying(null);
    a.addEventListener("ended", stop);
    a.addEventListener("error", stop);
    void a.play().catch(stop);
    return () => {
      a.pause();
      a.removeEventListener("ended", stop);
      a.removeEventListener("error", stop);
    };
  }, [playing]);

  return (
    <div className="flex flex-col gap-2" role="radiogroup" aria-label={label} data-testid={testId}>
      {options.map((o) => {
        const on = o.sample !== undefined && playing === o.sample;
        return (
          <div key={o.id} className="flex items-center gap-2">
            <label className={`${ENTRY_V3.option} min-w-0 flex-1`} data-testid={`${testId}-${o.id}`}>
              <input
                type="radio"
                name={name}
                value={o.id}
                checked={value === o.id}
                disabled={disabled}
                onChange={() => onPick(o.id)}
                className={ENTRY_V3.mark}
              />
              <span className="min-w-0" {...(o.lang ? { lang: o.lang } : {})}>
                {o.label}
              </span>
            </label>
            {o.sample ? (
              <button
                type="button"
                onClick={() => setPlaying(on ? null : o.sample!)}
                className={playBtn}
                aria-label={on ? stopLabel : playLabel}
                aria-pressed={on}
                data-testid={`${testId}-play-${o.id}`}
              >
                <span aria-hidden>{on ? "■" : "▶"}</span>
              </button>
            ) : o.noSample ? (
              <span className="w-24 shrink-0 text-center text-body-v3 leading-tight text-muted" data-testid={`${testId}-text-${o.id}`}>
                {o.noSample}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
