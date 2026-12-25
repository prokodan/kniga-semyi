"use client";
// #578: «Запустить на сервере» — библиотека генерируется цепочкой серверных функций (/api/voice/library), вкладку можно
// закрыть. Здесь — кнопка и прогресс: готово / упало / осталось / $. Пока запуск идёт, раз в 4 с спрашиваем состояние.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { btnCls, btnGhostCls, fmtUsd } from "@/components/admin/ui";
import type { JobView } from "@/lib/voice/library-job";
import { libraryServerStatusAction, startLibraryServerAction, stopLibraryServerAction } from "../actions";

const POLL_MS = 4000;

const STATUS: Record<JobView["status"], string> = {
  none: "ещё не запускали",
  running: "идёт",
  done: "готово",
  failed: "закончено, но часть вариантов не озвучилась",
  stalled: "остановилось: нет движения",
  stopped: "остановлено",
};

export function ServerRunner({ env, initial }: { env: string; initial: JobView | null }) {
  const router = useRouter();
  const [job, setJob] = useState<JobView | null>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [takes, setTakes] = useState(3);
  const wasRunning = useRef(initial?.status === "running");

  const running = job?.status === "running";
  // «идёт», но давно не обновлялось — цепочка прервалась (функция упала, деплой): предложить продолжить
  const broken = running && !job.alive;

  useEffect(() => {
    if (!running) {
      if (wasRunning.current) router.refresh(); // закончилось — показать новые дубли в списке ниже
      wasRunning.current = false;
      return;
    }
    wasRunning.current = true;
    const t = setInterval(async () => {
      const r = await libraryServerStatusAction();
      if ("error" in r) setError(r.error);
      else setJob(r);
    }, POLL_MS);
    return () => clearInterval(t);
  }, [running, router]);

  async function call(fn: () => Promise<JobView | { error: string }>) {
    setBusy(true);
    setError(null);
    try {
      const r = await fn();
      if ("error" in r) setError(r.error);
      else setJob(r);
    } finally {
      setBusy(false);
    }
  }

  const cost = job ? (job.usd_usage ? job.usd_usage : job.usd_estimate) : 0;
  return (
    <div className="flex flex-col gap-2" data-server-runner="">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnCls} disabled={busy || (running && !broken)} onClick={() => call(() => startLibraryServerAction(takes))}>
          {running && !broken ? "Сервер озвучивает…" : broken ? `Продолжить на сервере (${env})` : `Запустить на сервере (${env})`}
        </button>
        {running ? (
          <button type="button" className={btnGhostCls} disabled={busy} onClick={() => call(stopLibraryServerAction)}>
            Остановить
          </button>
        ) : (
          <label className="flex min-h-12 w-full min-w-0 flex-wrap items-center gap-2 text-sm sm:w-auto">
            вариантов на фразу
            <select className="min-h-12 max-w-full min-w-0 rounded-button border border-line bg-paper px-3" value={takes} onChange={(e) => setTakes(Number(e.target.value))}>
              <option value={3}>3 — полная библиотека</option>
              <option value={1}>1 — чтобы зазвучали все фразы</option>
            </select>
          </label>
        )}
      </div>
      {job ? (
        <p aria-live="polite" data-server-progress="">
          На сервере: {STATUS[job.status]} · готово <b>{job.ready}</b> из {job.total} фраз · упало <b>{job.failed}</b> · осталось <b>{job.remaining}</b> ·{" "}
          {job.usd_usage ? "" : "≈ "}
          {fmtUsd(cost)}
        </p>
      ) : null}
      {job && job.status !== "none" ? (
        <p className="text-sm text-muted">
          Уже звучит из библиотеки (есть готовый вариант): {job.playable} из {job.total} фраз · все три варианта — у {job.full}
          {job.takes < 3 ? ` · этот запуск — вариантов на фразу: ${job.takes}` : ""} · вариантов готово {job.takesReady} из {job.takesTotal}
          {job.takesFailed ? ` · не синтезировались: ${job.takesFailed}` : ""} · в этом запуске синтезировано {job.synthesized} ({Math.round(job.seconds)} с звука), пачек{" "}
          {job.batches} · голос {job.voice}
          {job.message ? ` · ${job.message}` : ""}
          {job.status !== "done" && job.last_error ? ` · последняя ошибка: ${job.last_error}` : ""}
        </p>
      ) : null}
      {broken ? <p className="text-sm text-muted">Запуск не обновлялся больше двух минут — цепочка прервалась. Нажмите «Продолжить на сервере».</p> : null}
      <p className="text-sm text-muted">
        Вкладку можно закрыть: сервер идёт пачками сам и продолжает с места. Сначала — первый вариант каждой фразы, потом вторые и третьи.
        Вариант с ошибкой повторяется до 2 раз; голос и модель — только выбранные, запасные модели выключены. У провайдера суточный лимит запросов:
        упёрлись — запуск остановится и скажет почему, позже продолжит с места.
      </p>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
