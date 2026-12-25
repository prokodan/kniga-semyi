"use client";
// А3 (флаг audiobook_v1, #1552): статусы сборки дорожек — «В очереди», «Собирается: N из M глав», «Готово», ошибка. Пока хоть
// одна дорожка в очереди или собирается, экран раз в 8 с спрашивает статус (GET /api/families/<токен>/audiobook) и при
// изменении перерисовывает страницу (новые главы попадают в плеер). Без вечной «загрузки»: 15 мин без движения — честная
// строка «идёт дольше обычного», ошибка — своя строка; страницу можно закрыть.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ProgressFill } from "@/components/ui/motion/ProgressFill";
import { buttonCls } from "@/components/ui/v3/Button";
import { building } from "./order";
import type { ProgressRow } from "./types";

export type ProgressLabels = Record<
  | "trackB"
  | "trackA"
  | "awaiting_payment"
  | "awaiting_confirm"
  | "queued"
  | "building"
  | "buildingStart"
  | "ready"
  | "failed"
  | "slow"
  | "note"
  | "confirmCta"
  // Х1 (#1567, #1568, #1526): ждём книгу, диктор не смог прочитать абзац, возврат, «Повторить»
  | "waitBook"
  | "failedSynth"
  | "refunded"
  | "retry"
  | "retryFailed"
  // Ф1 (#1620): новая версия собирается рядом — прежняя слушается
  | "prev",
  string
>;

export const POLL_MS = 8_000;
export const SLOW_MS = 15 * 60_000;

/** Строка статуса дорожки (чистая — тест без браузера). */
export function statusLine(r: ProgressRow, l: ProgressLabels): string {
  if (r.status === "queued" && r.error === "wait_book") return l.waitBook;
  if (r.status === "failed" && r.error === "refunded") return l.refunded;
  if (r.status === "failed" && r.error?.startsWith("synth:")) return l.failedSynth;
  if (r.status === "building") return r.chaptersTotal > 0 && r.chaptersDone > 0 ? l.building.replace("{done}", String(r.chaptersDone)).replace("{total}", String(r.chaptersTotal)) : l.buildingStart;
  return l[r.status];
}

const sig = (rows: readonly ProgressRow[]) => rows.map((r) => `${r.id}:${r.status}:${r.chaptersDone}:${r.chaptersTotal}:${r.error ?? ""}:${r.prev ? 1 : 0}`).join("|");

/** Х1 (#1567, #1568): бесплатный «Повторить» — только у ошибки сборки (после возврата денег — нет). */
export const canRetry = (r: ProgressRow) => r.status === "failed" && r.error !== "refunded" && r.error !== "redo_refunded"; // П1 (#1603): возврат переозвучки — без бесплатного повтора

export function AudiobookProgress({
  token,
  rows: initial,
  langNames,
  labels,
  confirmBase,
}: {
  token: string;
  rows: ProgressRow[];
  langNames: Record<string, string>;
  labels: ProgressLabels;
  /** Начало ссылки на проверку перед озвучкой (`/f/<токен>/audiobook/confirm`) — только тому, кто может её подтвердить */
  confirmBase: string | null;
}) {
  const router = useRouter();
  // опрос сервера сменяет строки страницы; пока не опрашивали — строки, которые отдала страница
  const [polled, setRows] = useState<ProgressRow[] | null>(null);
  const rows = polled ?? initial;
  const [slow, setSlow] = useState(false);
  const [retrying, setRetrying] = useState<Record<string, "busy" | "failed">>({});
  const changed = useRef(0);
  const last = useRef(sig(initial));

  const active = rows.some(building);
  useEffect(() => {
    if (!active) return;
    let stop = false;
    changed.current = Date.now();
    const tick = async () => {
      try {
        const res = await fetch(`/api/families/${encodeURIComponent(token)}/audiobook`, { cache: "no-store" });
        if (!res.ok || stop) return;
        const next = ((await res.json()) as { audiobooks?: ProgressRow[] }).audiobooks ?? [];
        const s = sig(next);
        if (s !== last.current) {
          last.current = s;
          changed.current = Date.now();
          setSlow(false);
          setRows(next);
          router.refresh(); // готовые главы — в плеер (новые ссылки подписывает сервер)
        } else if (Date.now() - changed.current > SLOW_MS) setSlow(true);
      } catch {
        /* сеть пропала — спросим в следующий раз */
      }
    };
    const id = window.setInterval(() => void tick(), POLL_MS);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [active, token, router]);

  const retry = async (id: string) => {
    setRetrying((m) => ({ ...m, [id]: "busy" }));
    try {
      const res = await fetch(`/api/families/${encodeURIComponent(token)}/audiobook/${encodeURIComponent(id)}/retry`, { method: "POST" });
      if (!res.ok) throw new Error(String(res.status));
      const row = ((await res.json()) as { audiobook?: ProgressRow }).audiobook;
      if (row) setRows(rows.map((x) => (x.id === id ? row : x)));
      setRetrying((m) => {
        const { [id]: _done, ...rest } = m;
        void _done;
        return rest;
      });
    } catch {
      setRetrying((m) => ({ ...m, [id]: "failed" }));
    }
  };

  const shown = rows.filter((r) => r.status !== "ready" || r.chaptersTotal === 0);
  if (!shown.length) return null;
  return (
    <section className="flex flex-col gap-3" data-testid="ab-progress" aria-live="polite">
      {shown.map((r) => {
        const pct = r.chaptersTotal ? Math.round((r.chaptersDone / r.chaptersTotal) * 100) : 0;
        const confirm = r.track === "A" && r.status === "awaiting_confirm" && confirmBase ? `${confirmBase}/${r.id}` : null;
        return (
          <div key={r.id} className="flex flex-col gap-3 rounded-card-v3 border border-line bg-paper p-5 text-walnut" data-testid={`ab-status-${r.track}-${r.lang}`} data-status={r.status}>
            <p className="font-semibold">
              {r.track === "B" ? labels.trackB : labels.trackA} · {langNames[r.lang] ?? r.lang}
            </p>
            <p className={r.status === "failed" ? "text-danger" : "text-ink-soft"}>{statusLine(r, labels)}</p>
            {r.prev && (
              <p className="text-ink-soft" data-testid={`ab-prev-${r.track}-${r.lang}`}>
                {labels.prev}
              </p>
            )}
            {building(r) && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-linen" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                <ProgressFill value={Math.max(4, pct) / 100} className="rounded-full bg-copper" />
              </div>
            )}
            {canRetry(r) && (
              <button type="button" className={buttonCls("secondary", "md", "light", "w-full")} onClick={() => void retry(r.id)} disabled={retrying[r.id] === "busy"} data-testid={`ab-retry-${r.track}-${r.lang}`}>
                {labels.retry}
              </button>
            )}
            {retrying[r.id] === "failed" && <p className="text-ink-soft" role="status">{labels.retryFailed}</p>}
            {confirm && (
              <Link href={confirm} className={buttonCls("primary", "lg", "light", "w-full")} data-testid="ab-confirm-link">
                {labels.confirmCta}
              </Link>
            )}
          </div>
        );
      })}
      {active && <p className="text-ink-soft">{slow ? labels.slow : labels.note}</p>}
    </section>
  );
}
