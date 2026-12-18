"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import type { BookProgress } from "@/lib/book/progress";
import { useT } from "@/lib/i18n/client";
import type { T } from "@/lib/i18n/translate";

// D2: главное действие экрана — одно (тень MAIN), остальное — secondary
const primary = buttonCls("primary", "lg", `button w-full ${MAIN}`);
const secondary = buttonCls("secondary", "md", "button w-full");

const STAGE_KEY = { queued: "pdf.stage.queued", chapters: "pdf.stage.chapters", layout: "pdf.stage.layout", save: "pdf.stage.save" } as const;
const stageText = (t: T, stage: string) => (stage in STAGE_KEY ? t(STAGE_KEY[stage as keyof typeof STAGE_KEY]) : t("pdf.stage.other"));
const POLL_MS = 3000;

// Кнопки экрана книги: «Собрать / пересобрать» (POST /api/books/:id/build) и «Открыть / скачать PDF».
// А2д (jobs_heavy): «Собрать PDF» ставит задание и не держит запрос — экран показывает этап и опрашивает ход (GET того же адреса).
export function BookActions({
  familyId,
  token,
  hasPdf,
  building,
  canBuild,
  heavy = false,
  progress: initial,
}: {
  familyId: string;
  token: string;
  hasPdf: boolean;
  building: boolean;
  canBuild: boolean;
  heavy?: boolean;
  progress?: BookProgress;
}) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(building);
  const [message, setMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState<BookProgress | null>(heavy && initial?.active ? initial : null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pdf = `/api/books/${familyId}/pdf?token=${encodeURIComponent(token)}`;

  // ход фоновой сборки: пока задание идёт — раз в 3 секунды; закончилось — экран обновляется (готово или «не получилось»)
  useEffect(() => {
    if (!heavy || !progress?.active) return;
    let stopped = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/books/${familyId}/build`, { headers: { "x-family-token": token }, cache: "no-store" });
        const data = (await res.json().catch(() => null)) as { progress?: BookProgress; status?: string; error?: string | null } | null;
        if (stopped) return;
        if (data?.progress?.active) {
          setProgress(data.progress);
          timer.current = setTimeout(tick, POLL_MS);
          return;
        }
        setProgress(null);
        setBusy(false);
        if (data?.status === "failed") setMessage(data.error ?? t("pdf.err.build"));
        router.refresh();
      } catch {
        if (!stopped) timer.current = setTimeout(tick, POLL_MS * 2);
      }
    };
    timer.current = setTimeout(tick, POLL_MS);
    return () => {
      stopped = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [heavy, progress?.active, familyId, token, router, t]);

  async function build() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/books/${familyId}/build${heavy ? "?background=1" : ""}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: "{}",
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string | null };
      if (!res.ok) setMessage(data.message ?? t("pdf.err.build"));
      if (res.status === 202) {
        const q = (data as { progress?: BookProgress }).progress;
        setProgress(q?.active ? q : { active: true, stage: "queued", step: 0, of: 3, pct: 0 });
        return; // дальше — опрос; busy остаётся, пока задание идёт
      }
    } catch {
      setMessage(t("pdf.err.net"));
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      {hasPdf && (
        <>
          <a href={pdf} target="_blank" rel="noopener" className={primary}>
            {t("pdf.btn.open")}
          </a>
          <a href={`${pdf}&download=1`} className={secondary}>
            {t("pdf.btn.download")}
          </a>
        </>
      )}
      <button type="button" onClick={build} disabled={busy || !canBuild} className={hasPdf ? secondary : primary}>
        {busy
          ? heavy
            ? t("pdf.btn.buildingPdf")
            : t("pdf.btn.building")
          : hasPdf
            ? t("pdf.btn.rebuild")
            : heavy
              ? t("pdf.btn.buildPdf")
              : t("pdf.btn.build")}
      </button>
      {heavy && progress?.active && (
        <div data-testid="book-progress" role="status" className="flex flex-col gap-2 text-center">
          <div className="h-2 w-full overflow-hidden rounded-full bg-paper-deep" aria-hidden>
            <div className="h-full bg-seal transition-all" style={{ width: `${progress.pct}%` }} />
          </div>
          <p>
            {t("pdf.progress", { stage: stageText(t, progress.stage ?? "queued"), pct: progress.pct })}
          </p>
        </div>
      )}
      {message && (
        <p role="alert" className="text-center text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
