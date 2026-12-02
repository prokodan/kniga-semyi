"use client";
// #593: пробы и замер скорости кандидатов голоса — по кандидату за вызов (пять фраз по очереди ≈ 25–40 с; функция живёт
// 60 с). «Все кандидаты» — по очереди, с итогом в строке; у карточки — «Синтезировать и замерить» / «Замерить заново».
import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnCls, btnGhostCls } from "@/components/admin/ui";
import { measureAction } from "../actions";

const sec = (ms: number | null) => (ms === null ? "—" : `${(ms / 1000).toFixed(1)} с`);

export function CandidateRunner({ keys }: { keys: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [line, setLine] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    try {
      for (const [i, key] of keys.entries()) {
        setLine(`${i + 1} из ${keys.length}: ${key}…`);
        const r = await measureAction({ key });
        if ("error" in r) setLine(`${key}: ${r.error}`);
      }
      setLine(`Готово: ${keys.length} кандидатов — сравните скорость и послушайте.`);
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" className={btnCls} disabled={busy} onClick={run}>
        {busy ? "Синтезируем и замеряем…" : `Синтезировать пробы и замерить скорость (${keys.length} кандидатов × 5 фраз)`}
      </button>
      <p className="text-sm text-muted" aria-live="polite">
        {line ?? "Фразы синтезируются по очереди, как в интервью; готовые пробы повторно не синтезируются."}
      </p>
    </div>
  );
}

export function MeasureButton({ candidate, measured }: { candidate: string; measured: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setMsg("Синтезируем пять фраз по очереди…");
    try {
      const r = await measureAction({ key: candidate, fresh: measured });
      setMsg("error" in r ? r.error : `Медиана ${sec(r.median)} по ${r.samples} фразам${r.failed ? ` · не вышло: ${r.failed}` : ""}`);
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={btnGhostCls} disabled={busy} onClick={run}>
        {measured ? "Замерить заново" : "Синтезировать и замерить"}
      </button>
      {msg ? <span className="text-sm text-muted">{msg}</span> : null}
    </div>
  );
}
