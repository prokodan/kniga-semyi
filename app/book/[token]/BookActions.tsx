"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ProgressFill } from "@/components/ui/motion/ProgressFill";
import { buttonCls, MAIN } from "@/components/ui/Button";
import type { BookProgress } from "@/lib/book/progress";
import { useT } from "@/lib/i18n/client";
import { refreshOnline } from "@/lib/net-error";
import type { T } from "@/lib/i18n/translate";

// D2: главное действие экрана — одно (тень MAIN), остальное — secondary
const primary = buttonCls("primary", "lg", `button w-full ${MAIN}`);
const secondary = buttonCls("secondary", "md", "button w-full");

const STAGE_KEY = { queued: "pdf.stage.queued", chapters: "pdf.stage.chapters", layout: "pdf.stage.layout", save: "pdf.stage.save" } as const;
const stageText = (t: T, stage: string) => (stage in STAGE_KEY ? t(STAGE_KEY[stage as keyof typeof STAGE_KEY]) : t("pdf.stage.other"));
const POLL_MS = 3000;

/** Готовый PDF с древом семьи: когда собран (уже на языке экрана) и сколько страниц; null — ещё не собирали */
export interface FamilyTreePdf {
  file: { at: string; pages: number } | null;
}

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
  familyTree = null,
  auto = false,
}: {
  familyId: string;
  token: string;
  hasPdf: boolean;
  building: boolean;
  canBuild: boolean;
  heavy?: boolean;
  progress?: BookProgress;
  /** Р4б (флаг family_names): галочка «Добавить древо семьи» — только владельцу с двумя книгами; null — экран как раньше */
  familyTree?: FamilyTreePdf | null;
  /** П1 (steps_forward): первого PDF ещё не было — собрать сразу, без нажатия (lib/book/first-build.ts) */
  auto?: boolean;
}) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(building || auto);
  const [message, setMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState<BookProgress | null>(heavy && initial?.active ? initial : null);
  const [withTree, setWithTree] = useState(false);
  const [treeNote, setTreeNote] = useState<{ unlinked: boolean; left: string[] } | null>(null);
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

  async function build(self = false) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/books/${familyId}/build${heavy ? "?background=1" : ""}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: "{}",
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string | null };
      // кто-то из родных уже собирает — это не ошибка того, кто просто открыл экран
      if (!res.ok && !(self && res.status === 409)) setMessage(data.message ?? t("pdf.err.build"));
      if (res.status === 202) {
        const q = (data as { progress?: BookProgress }).progress;
        setProgress(q?.active ? q : { active: true, stage: "queued", step: 0, of: 3, pct: 0 });
        return; // дальше — опрос; busy остаётся, пока задание идёт
      }
    } catch {
      // #1909: без связи router.refresh() уводит на пустой экран браузера — остаёмся на странице с причиной
      setMessage(t("pdf.err.net"));
      setBusy(false);
      return;
    }
    setBusy(false);
    refreshOnline(router);
  }

  // П1 (steps_forward): первый PDF — сам и один раз за открытие экрана
  const started = useRef(false);
  useEffect(() => {
    if (!auto || started.current) return;
    started.current = true;
    void build(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- один раз при открытии
  }, []);

  // Р4б: книга с древом семьи — отдельный файл: обычный PDF, его кнопки и ход сборки не трогаем
  const treePdf = `/api/books/${familyId}/family-pdf?token=${encodeURIComponent(token)}`;
  async function buildWithTree() {
    setBusy(true);
    setMessage(null);
    setTreeNote(null);
    try {
      const res = await fetch(`/api/books/${familyId}/family-pdf`, { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: "{}" });
      const data = (await res.json().catch(() => null)) as { kind?: string; left?: string[] } | null;
      if (res.status === 409) setMessage(t("pdf.building"));
      else if (!res.ok || !data) setMessage(t("pdf.err.build"));
      else setTreeNote({ unlinked: data.kind === "unlinked", left: data.left ?? [] });
    } catch {
      // #1909: без связи router.refresh() уводит на пустой экран браузера — остаёмся на странице с причиной
      setMessage(t("pdf.err.net"));
      setBusy(false);
      return;
    }
    setBusy(false);
    refreshOnline(router);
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
      {familyTree && (
        <div className="flex flex-col gap-1">
          <label className="flex min-h-12 cursor-pointer items-center gap-3 text-elder">
            <input type="checkbox" data-testid="family-tree-pdf" checked={withTree} disabled={busy} aria-describedby={withTree ? "family-tree-hint" : undefined} onChange={(e) => setWithTree(e.target.checked)} className="size-6 shrink-0 accent-seal" />
            {t("pdf.fam.add")}
          </label>
          {withTree && (
            <p id="family-tree-hint" className="text-ink-soft">
              {t("pdf.fam.hint")}
            </p>
          )}
        </div>
      )}
      <button type="button" onClick={() => void (withTree ? buildWithTree() : build())} disabled={busy || !canBuild} className={hasPdf ? secondary : primary}>
        {withTree
          ? t(busy ? "pdf.fam.building" : "pdf.fam.build")
          : busy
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
            <ProgressFill value={progress.pct / 100} className="bg-seal" />
          </div>
          <p>
            {t("pdf.progress", { stage: stageText(t, progress.stage ?? "queued"), pct: progress.pct })}
          </p>
        </div>
      )}
      {treeNote?.unlinked && (
        <div role="status" data-testid="family-tree-unlinked" className="flex flex-col gap-2">
          <p>{t("pdf.fam.unlinked")}</p>
          <a href="/account/links" className={secondary}>
            {t("fl.link")}
          </a>
        </div>
      )}
      {treeNote && treeNote.left.length > 0 && (
        <p role="status" className="text-ink-soft">
          {t("fam.skipped", { names: treeNote.left.join(", ") })}
        </p>
      )}
      {familyTree?.file && (
        <section aria-labelledby="family-tree-file" data-testid="family-tree-file" className="flex flex-col gap-3 border-t border-line pt-4">
          <h2 id="family-tree-file" className="font-serif text-xl">
            {t("pdf.fam.title")}
          </h2>
          <p className="text-ink-soft">{t("pdf.fam.built", { at: familyTree.file.at, n: familyTree.file.pages })}</p>
          <a href={treePdf} target="_blank" rel="noopener" className={secondary}>
            {t("pdf.fam.open")}
          </a>
          <a href={`${treePdf}&download=1`} className={secondary}>
            {t("pdf.fam.download")}
          </a>
        </section>
      )}
      {message && (
        <p role="alert" className="text-center text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
