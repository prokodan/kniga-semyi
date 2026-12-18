"use client";
// Чат T (флаг chapter_fast): на странице раздела, пока глава собирается или обновляется после правки, — карточка
// «Собираем главу из ваших рассказов… обычно 1–2 минуты» с этапами (собираем → проверяем → переводим). Рассказы ниже
// читаются как обычно, остальное приложение не блокируем. Раз в 5 с — лёгкая ручка /api/chapter-status; сборка
// кончилась — router.refresh(): глава (или рассказы, если сборщик так решил) появляется без перезагрузки.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cardCls } from "@/components/ui/Card";
import { pollDelay } from "@/lib/poll/backoff";
import { onceVisible, tabHidden } from "@/lib/poll/visibility";
import { useT } from "@/lib/i18n/client";
import type { Key } from "@/lib/i18n/translate";
import type { FastStage, FastView } from "@/lib/book/assemble/refresh-core";

export const POLL_MS = 5_000;

const STAGES: readonly { id: FastStage; label: Key }[] = [
  { id: "assemble", label: "ch.pr.assemble" },
  { id: "check", label: "ch.pr.check" },
  { id: "translate", label: "ch.pr.translate" },
];

// Флаг poll_backoff (хвост А1г № 6, чат Т1): `pollBackoff` — решает сервер страницы; 5 с, после двух минут без изменений 10 с.
// Ф1 (staging 11.12): `multi` — книга на нескольких языках; на одном языке этапа «переводим» нет (и сервер опроса знает об
// этом: &multi=0). Страница перерисовалась с сервера (router.refresh) с более новым состоянием — карточка берёт его, а не
// держит своё старое «проверяем» до перезагрузки.
export function ChapterProgress({
  token,
  section,
  initial,
  pollBackoff = false,
  multi = true,
}: {
  token: string;
  section: string;
  initial: FastView;
  pollBackoff?: boolean;
  multi?: boolean;
}) {
  const router = useRouter();
  const { t } = useT();
  const [view, setView] = useState<FastView>(initial);
  const version = useRef(initial.version);
  const viewStage = useRef(initial.stage);
  const stages = multi ? STAGES : STAGES.filter((s) => s.id !== "translate");

  // свежий снимок с сервера (перерисовка страницы) — главнее того, что карточка помнит
  const [seen, setSeen] = useState(initial);
  if (initial !== seen && (initial.version !== seen.version || initial.state !== seen.state || initial.stage !== seen.stage)) {
    setSeen(initial);
    setView(initial);
  }
  useEffect(() => {
    version.current = view.version;
    viewStage.current = view.stage;
  }, [view]);

  useEffect(() => {
    if (view.state !== "busy") return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unwatch: (() => void) | undefined;
    let changedAt = Date.now(); // poll_backoff: когда в последний раз менялись этап / версия
    // А1г № 6: в фоновой вкладке запросов нет; вернулись на вкладку — опрос сразу. Шаг в видимой вкладке прежний (5 с)
    const schedule = () => {
      if (stop) return;
      if (tabHidden()) {
        unwatch = onceVisible(() => void tick());
        return;
      }
      timer = setTimeout(tick, pollDelay(POLL_MS, Date.now() - changedAt, pollBackoff));
    };
    const tick = async () => {
      try {
        const res = await fetch(`/api/chapter-status?section=${encodeURIComponent(section)}${multi ? "" : "&multi=0"}`, { headers: { "x-family-token": token }, cache: "no-store" });
        if (res.ok && !stop) {
          const next = (await res.json()) as FastView;
          if (stop) return;
          // глава на странице поменялась (собрана, переведена или решено «рассказами») — перерисовать без перезагрузки
          if (next.state === "idle" || (next.version && next.version !== version.current && next.stage === "translate")) router.refresh();
          if (next.version !== version.current || next.stage !== viewStage.current) changedAt = Date.now();
          version.current = next.version;
          viewStage.current = next.stage;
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
  }, [view.state, section, token, router, pollBackoff, multi]);

  if (view.state !== "busy") return null;
  const at = stages.findIndex((s) => s.id === view.stage);
  return (
    <div role="status" aria-live="polite" data-testid="chapter-progress" data-stage={view.stage} className={cardCls("deep", "md", "flex flex-col gap-3 text-ink-soft")}>
      <p className="text-ink">
        {view.kind === "update" ? t("ch.pr.update") : t("ch.pr.build")}
      </p>
      <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label={t("ch.pr.stages")}>
        {stages.map((s, i) => (
          <li key={s.id} data-done={i < at || undefined} data-current={i === at || undefined} className={i === at ? "font-semibold text-seal" : i < at ? "text-ink" : "text-muted"}>
            {i < at ? "✓ " : ""}
            {t(s.label)}
            {i < stages.length - 1 ? <span aria-hidden className="text-muted"> →</span> : null}
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted">{t("ch.pr.readBelow")}</p>
    </div>
  );
}
