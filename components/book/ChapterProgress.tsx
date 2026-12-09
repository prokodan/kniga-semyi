"use client";
// Чат T (флаг chapter_fast): на странице раздела, пока глава собирается или обновляется после правки, — карточка
// «Собираем главу из ваших рассказов… обычно 1–2 минуты» с этапами (собираем → проверяем → переводим). Рассказы ниже
// читаются как обычно, остальное приложение не блокируем. Раз в 5 с — лёгкая ручка /api/chapter-status; сборка
// кончилась — router.refresh(): глава (или рассказы, если сборщик так решил) появляется без перезагрузки.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cardCls } from "@/components/ui/Card";
import { onceVisible, pollDelay, tabHidden } from "@/lib/poll/schedule";
import type { FastStage, FastView } from "@/lib/book/assemble/refresh-core";

export const POLL_MS = 5_000;

const STAGES: readonly { id: FastStage; label: string }[] = [
  { id: "assemble", label: "собираем" },
  { id: "check", label: "проверяем" },
  { id: "translate", label: "переводим" },
];

export function ChapterProgress({ token, section, initial }: { token: string; section: string; initial: FastView }) {
  const router = useRouter();
  const [view, setView] = useState<FastView>(initial);
  const version = useRef(initial.version);

  useEffect(() => {
    if (view.state !== "busy") return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unwatch: (() => void) | undefined;
    let changedAt = Date.now();
    let seen = "";
    // А1г № 6: раз в 5 с первые 2 минуты, дальше раз в 10 с, пока глава не меняется; в фоновой вкладке запросов нет
    const schedule = () => {
      if (stop) return;
      if (tabHidden()) {
        unwatch = onceVisible(() => void tick());
        return;
      }
      timer = setTimeout(tick, pollDelay(Date.now() - changedAt, POLL_MS));
    };
    const tick = async () => {
      try {
        const res = await fetch(`/api/chapter-status?section=${encodeURIComponent(section)}`, { headers: { "x-family-token": token }, cache: "no-store" });
        if (res.ok && !stop) {
          const next = (await res.json()) as FastView;
          if (stop) return;
          // глава на странице поменялась (собрана, переведена или решено «рассказами») — перерисовать без перезагрузки
          if (next.state === "idle" || (next.version && next.version !== version.current && next.stage === "translate")) router.refresh();
          version.current = next.version;
          const now = `${next.stage}|${next.version}`;
          if (now !== seen) {
            seen = now;
            changedAt = Date.now();
          }
          setView(next);
        }
      } catch {
        // сеть мигнула — спросим в следующий раз
      }
      schedule();
    };
    timer = setTimeout(tick, POLL_MS);
    return () => {
      stop = true;
      clearTimeout(timer);
      unwatch?.();
    };
  }, [view.state, section, token, router]);

  if (view.state !== "busy") return null;
  const at = STAGES.findIndex((s) => s.id === view.stage);
  return (
    <div role="status" aria-live="polite" data-testid="chapter-progress" data-stage={view.stage} className={cardCls("deep", "md", "flex flex-col gap-3 text-ink-soft")}>
      <p className="text-ink">
        {view.kind === "update" ? "Обновляем главу после вашей правки…" : "Собираем главу из ваших рассказов… обычно 1–2 минуты."}
      </p>
      <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Этапы">
        {STAGES.map((s, i) => (
          <li key={s.id} data-done={i < at || undefined} data-current={i === at || undefined} className={i === at ? "font-semibold text-seal" : i < at ? "text-ink" : "text-muted"}>
            {i < at ? "✓ " : ""}
            {s.label}
            {i < STAGES.length - 1 ? <span aria-hidden className="text-muted"> →</span> : null}
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted">Пока можно читать рассказы ниже — глава появится здесь сама.</p>
    </div>
  );
}
