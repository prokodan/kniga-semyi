"use client";
// #762 «Пересинтезировать только их» + баг 04.12 (Данил): плашка «Пересинтез запущен на сервере…» висела и после конца.
// Теперь: кнопка запускает пересинтез без перезагрузки страницы; пока идёт — раз в 4 с спрашиваем состояние запуска и
// показываем «готово N из M, ошибок K». Конец без ошибок — итог на несколько секунд, плашка исчезает, список обновляется.
// Ошибки или остановка — плашка остаётся с кнопкой «Повторить для ошибок».
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { btnCls, btnGhostCls, fmtUsd, Notice } from "@/components/admin/ui";
import type { JobView } from "@/lib/voice/library-job";
import { phrases, resynthPhase } from "@/lib/voice/resynth-phase";
import { libraryServerStatusAction, resynthMismatchedAction, resynthRetryAction } from "../actions";

const POLL_MS = 4000;
/** Сколько держим итог «Готово…» перед тем, как плашка исчезнет */
const DONE_MS = 5000;

export function ResynthRunner({ mismatched, initial, costUsd }: { mismatched: number; initial: JobView | null; costUsd?: number | null }) {
  const router = useRouter();
  const [job, setJob] = useState<JobView | null>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const phase = resynthPhase(job);
  // итог «Готово» показываем, только если пересинтез шёл при открытой странице: старый удачный — не показываем вовсе
  const [watched, setWatched] = useState(phase.kind === "running");
  const [hidden, setHidden] = useState(false);
  const refreshed = useRef(false);

  // опрос, пока идёт
  useEffect(() => {
    if (phase.kind !== "running") return;
    const t = setInterval(async () => {
      const r = await libraryServerStatusAction();
      if ("error" in r) setError(r.error);
      else {
        setError(null);
        setJob(r);
      }
    }, POLL_MS);
    return () => clearInterval(t);
  }, [phase.kind]);

  // готово — подержать итог и убрать плашку; список фраз и «Единый голос» — заново с сервера
  useEffect(() => {
    if (phase.kind !== "done" || !watched || hidden) return;
    const t = setTimeout(() => {
      setHidden(true);
      if (!refreshed.current) {
        refreshed.current = true;
        router.refresh();
      }
    }, DONE_MS);
    return () => clearTimeout(t);
  }, [phase.kind, watched, hidden, router]);

  async function start() {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      const r = await resynthMismatchedAction(true);
      if ("error" in r) setError(r.error);
      else if (!r.n || !r.job) setNote("Озвучивать заново нечего: голос уже единый.");
      else {
        setJob(r.job);
        setWatched(true);
        setHidden(false);
        refreshed.current = false;
      }
    } finally {
      setBusy(false);
    }
  }

  async function retry() {
    setBusy(true);
    setError(null);
    try {
      const r = await resynthRetryAction();
      if ("error" in r) setError(r.error);
      else {
        setJob(r);
        setWatched(true);
        setHidden(false);
        refreshed.current = false;
      }
    } finally {
      setBusy(false);
    }
  }

  const showPlaque = phase.kind === "running" || phase.kind === "problem" || (phase.kind === "done" && watched && !hidden);
  return (
    <div className="flex flex-col gap-2" data-resynth={phase.kind}>
      {mismatched > 0 && phase.kind !== "running" && phase.kind !== "problem" ? (
        <>
          <details className="disclosure">
            <summary className={`press ${btnGhostCls}`}>Озвучить заново только их</summary>
            <div className="disclosure-body mt-2 flex flex-col items-start gap-3 rounded-card bg-paper-deep p-3" data-resynth-ask="">
              <p>
                Озвучим заново: {phrases(mismatched)}, по три варианта{costUsd ? `, примерно ${fmtUsd(costUsd)}` : ""}. Выбранные у них варианты
                сбросятся, вернуть старые нельзя. Остальные фразы не трогаем.
              </p>
              <button type="button" className={btnCls} disabled={busy} onClick={start}>
                {busy ? "Запускаем…" : "Да, озвучить"}
              </button>
            </div>
          </details>
        </>
      ) : null}
      {showPlaque && phase.kind === "running" ? (
        <Notice tone="info">
          <span aria-live="polite" data-resynth-progress="">
            Озвучиваем заново на сервере: готово <b>{phase.ready}</b> из {phase.total} · ошибок <b>{phase.failed}</b>. Вкладку можно закрыть — сервер
            продолжит сам.
          </span>
        </Notice>
      ) : null}
      {showPlaque && phase.kind === "done" ? (
        <Notice tone="ok">
          <span data-resynth-result="">Готово: {phrases(phase.total)}, ошибок 0.</span>
        </Notice>
      ) : null}
      {phase.kind === "problem" ? (
        <Notice tone="err">
          <span className="flex flex-col gap-2" data-resynth-result="">
            <span>
              Озвучили заново {phase.ready} из {phase.total} · ошибок <b>{phase.failed}</b>
              {phase.left ? ` · осталось ${phase.left}` : ""}.{phase.reason ? ` ${phase.reason}` : ""}
            </span>
            <span>
              <button type="button" className={btnGhostCls} disabled={busy} onClick={retry}>
                {busy ? "Запускаем…" : phase.failed ? "Повторить для ошибок" : "Продолжить"}
              </button>
            </span>
          </span>
        </Notice>
      ) : null}
      {note ? <Notice tone="ok">{note}</Notice> : null}
      {error ? <Notice tone="err">{error}</Notice> : null}
    </div>
  );
}
