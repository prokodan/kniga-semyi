"use client";
// «2. Библиотека»: дубли одной фразы. Нажали дубль — он выбран сразу и сохраняется в фоне (POST /api/voice/take), страница
// не перезагружается; можно идти по фразам подряд. Что играет продукт: выбранный дубль, не выбран — лучший (lib/voice/best-take.ts).
import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { btnGhostCls } from "@/components/admin/ui";
import { createTakeSaver, type TakeState } from "./take-saver";

export interface TakeView {
  /** pruned — убран уборкой staging: остался один лучший дубль ([Р-Ф1]) */
  status: "ready" | "failed" | "pending" | "none" | "pruned";
  url: string | null;
  /** Чем синтезирован: «Vertex», «прежний ключ, до Vertex»… */
  via: string | null;
  viaKey: string | null;
  /** Г2: автопроверка дубля (фразы не по-русски): ok / fail / listen (проверить на слух, [П3]) / error и причина; null — не проверяли */
  check?: { status: "ok" | "fail" | "listen" | "error"; reason: string; heard: string | null; /** #1822: можно сказать «Звучит верно» */ vouch?: boolean } | null;
  /** Г4: оценка модели «звучит как носитель» 1–5 и проблемы (значками); null — не оценивали. Только подсказка */
  judge?: { native: number; low: boolean; issues: string[]; notes: string } | null;
}

async function send(key: string, take: number): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch("/api/voice/take", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, take }) });
  const j = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
  return { ok: res.ok && j.ok === true, ...(j.message ? { message: j.message } : {}) };
}

/** #1822 «Звучит верно»: послушали — решили. Кнопка вне подписи дубля, чтобы не переключать выбор. */
function SoundsRight({ textKey, take, save }: { textKey: string; take: number; save: Vouch }) {
  const [busy, start] = useTransition();
  const [answer, setAnswer] = useState<{ ok: boolean; message: string } | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-2 pl-7">
      {answer?.ok ? null : (
        <button
          type="button"
          disabled={busy}
          className={btnGhostCls}
          onClick={() => start(async () => setAnswer(await save(textKey, take).catch(() => ({ ok: false, message: "Нет связи. Попробуйте ещё раз." }))))}
        >
          {busy ? "Сохраняем…" : `Вариант ${take + 1}: звучит верно`}
        </button>
      )}
      <span role="status" className={`text-sm ${answer && !answer.ok ? "text-danger" : "text-muted"}`}>
        {answer?.message}
      </span>
    </div>
  );
}

type Vouch = (key: string, take: number) => Promise<{ ok: boolean; message: string }>;

export function TakePicker({
  textKey,
  chosen: initial,
  best,
  takes,
  onVouch,
}: {
  textKey: string;
  chosen: number | null;
  best: number;
  takes: TakeView[];
  onVouch?: Vouch;
}) {
  const [chosen, setChosen] = useState<number | null>(initial);
  const [state, setState] = useState<TakeState>({ status: "idle" });
  // Очередь сохранения — одна на всё время жизни карточки. Страница может перерисоваться сама (закончилась генерация на
  // сервере → router.refresh) и принести прежний `chosen`: новый выбор в этой вкладке важнее, очередь не пересоздаём.
  const [saver] = useState(() =>
    createTakeSaver({
      initial,
      send: (take) => send(textKey, take),
      on: (s) => {
        setState(s);
        if (s.status === "error") setChosen(s.take);
      },
    }),
  );

  // #1728: у готовой библиотеки почти 4000 плееров. Браузер строит каждый (кнопки, полоса, время) прямо при разборе страницы: Android —
  // 12 с, iPhone — больше 45 с, и всё это время страница не отвечает. Плеер ставим, когда карточка подходит к экрану; место под него есть.
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !box.current) return;
    const seen = new IntersectionObserver((list) => list.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "800px 0px" });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, [near]);

  return (
    <div ref={box} className="mt-2 flex flex-col gap-2" data-take-picker={textKey}>
      {takes.map((c, i) => (
        <Fragment key={i}>
        <label className="flex min-h-12 flex-wrap items-center gap-2">
          <input
            type="radio"
            name={`take-${textKey}`}
            value={i}
            checked={(chosen ?? best) === i}
            disabled={c.status === "pruned"}
            onChange={() => {
              setChosen(i);
              saver.pick(i);
            }}
            className="size-5"
          />
          <span className="w-16 text-sm">Вариант {i + 1}</span>
          {c.status === "ready" && c.via ? (
            <span className="text-xs text-muted" data-via={c.viaKey ?? "before"}>
              {c.via}
            </span>
          ) : null}
          {c.status === "ready" && c.url ? (
            near ? (
              <audio controls preload="none" src={c.url} className="min-w-0 flex-1" />
            ) : (
              <span className="h-14 min-w-0 flex-1" data-audio-later />
            )
          ) : (
            <span className="text-sm text-muted">{c.status === "pruned" ? "убран: остался лучший" : c.status === "failed" ? "не вышло" : c.status === "pending" ? "синтезируется…" : "нет"}</span>
          )}
          {c.status === "ready" && c.check ? (
            <span
              className={`basis-full pl-7 text-xs ${c.check.status === "fail" ? "text-danger" : "text-muted"}`}
              data-check={c.check.status}
              title={c.check.heard ? `Распознано: ${c.check.heard}` : undefined}
            >
              {c.check.status === "ok" ? (c.check.reason.startsWith("послушано") ? `✓ ${c.check.reason}` : "проверка ✓") : c.check.status === "fail" ? `проверка ✗ — ${c.check.reason}` : c.check.status === "listen" ? `проверить на слух — ${c.check.reason}` : `проверка не выполнена — ${c.check.reason}`}
              {c.check.status !== "ok" && c.check.heard ? ` · распознано: «${c.check.heard}»` : ""}
            </span>
          ) : null}
          {c.status === "ready" && c.judge ? (
            <span className="flex basis-full flex-wrap items-center gap-1 pl-7 text-xs" data-judge={c.judge.native} title={c.judge.notes || undefined}>
              <span className={c.judge.low ? "text-danger" : "text-muted"}>оценка {c.judge.native}/5</span>
              {c.judge.issues.map((label) => (
                <span key={label} className={`rounded-full border px-2 py-0.5 ${c.judge!.low ? "border-danger text-danger" : "border-line text-muted"}`}>
                  {label}
                </span>
              ))}
            </span>
          ) : null}
        </label>
        {onVouch && c.status === "ready" && c.check?.vouch ? <SoundsRight textKey={textKey} take={i} save={onVouch} /> : null}
        </Fragment>
      ))}
      <p className={`min-h-6 text-sm ${state.status === "error" ? "text-danger" : "text-muted"}`} data-take-state={state.status} role="status">
        {state.status === "saving"
          ? `Сохраняем вариант ${state.take + 1}…`
          : state.status === "saved"
            ? `Сохранено: играет вариант ${state.take + 1} ✓`
            : state.status === "error"
              ? state.message
              : chosen === null
                ? `Вариант не выбран — играет лучший: вариант ${best + 1}. Нажмите на нужный: сохранится сам.`
                : `Играет вариант ${chosen + 1}. Нажмите на другой — сохранится сам.`}
      </p>
    </div>
  );
}
