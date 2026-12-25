"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/lib/i18n/client";
import { statusTextIn, translatingStepIn } from "@/lib/i18n/tails";
import type { Locale } from "@/lib/i18n/locales";
import type { T } from "@/lib/i18n/translate";
import { pollDelay } from "@/lib/poll/backoff";
import { onceVisible, tabHidden } from "@/lib/poll/visibility";
import { isBudgetWait, isConsentWait } from "@/lib/pipeline/wait-mark";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { releaseFollowup } from "./release";
import { STORY_PIPELINE, type BookLang, type StoryStatus } from "@/lib/types";

// Экран ожидания главы: опрашивает GET /api/stories/:id (токен семьи) и обновляет страницу, когда глава готова.
// Конвейер двигает сервер (цепочка в /process + kick-stuck раз в 10 мин); экран — подстраховка: стоит 20 с → POST /process.
// Стоит дольше 45 с или failed — кнопка «Перезапустить сборку»: продолжает с застрявшего шага (restart: true).
// #293: шаг перевода — по языкам книги («на корейский» / «на казахский»), книга только RU — без шага перевода.
// Языки не переданы — как раньше (RU + KR).
// #413: глава ждёт ответа на уточнение (#296, интервью ещё на вопросе) — вместо молчаливого «Собираем главу»:
// «Ждём ответ на уточнение — соберём главу через ~N мин», само уточнение, «Ответить» (на запись) и — с флагом
// interview_ux — «Собрать без ответа» (GET / POST /api/stories/:id/followup). Ответ ручки без waiting — экран как раньше.
// #340 / #373 (флаг lang_change): докупленный язык («Добавить язык» — третий в языках книги) конвейер переводит вместе со
// вторым — шаг называет оба: «Переводим на корейский и казахский» (translatingStep); сообщение — с сервера
// (statusMessage → translatingMessage), без переопределения здесь. Два языка — подписи прежние, байт в байт.
// #1925: кончился бюджет ИИ — «Соберём чуть позже, нажимать ничего не нужно»: сборку не дёргаем, кнопки и «1–3 минут» нет,
// главу продолжит сервер (подстраховка раз в час). Первый показ — по отметке в initial.error, дальше — waiting из ручки.
function steps(t: T, locale: Locale, langs?: readonly BookLang[]): { status: StoryStatus; label: string }[] {
  // Ф2 (#1450): шаг перевода — на языке интерфейса (на русском — как было)
  const translating = langs ? translatingStepIn(locale, langs) : t("ch.sw.toKo");
  return [
    { status: "uploaded", label: t("ch.sw.uploaded") },
    { status: "transcribing", label: t("ch.sw.transcribing") },
    { status: "editing", label: t("ch.sw.editing") },
    ...(translating ? [{ status: "translating" as const, label: translating }] : []),
  ];
}
const POLL_MS = 3000;
const STALL_MS = 20000;
const SHOW_RESTART_MS = 45000;

interface Wait {
  text: string;
  minutes: number;
  recordUrl: string;
  canRelease: boolean;
}

interface View {
  status: StoryStatus;
  done: boolean;
  message: string;
  error: string | null;
  updatedAt: string;
  waiting?: string | null;
}

// Флаг poll_backoff (хвост А1г № 6, чат Т1): `pollBackoff` — решает сервер страницы; шаг 3 → 5 → 10 с по времени без изменений.
export function StoryWaiting({ storyId, token, initial, langs, pollBackoff = false }: { storyId: string; token: string; initial: View; langs?: readonly BookLang[]; pollBackoff?: boolean }) {
  const router = useRouter();
  const { t, tp } = useT();
  const { locale } = useLocale();
  const [view, setView] = useState<View>(initial);
  const [busy, setBusy] = useState(false);
  const [stalled, setStalled] = useState(false);
  const [wait, setWait] = useState<Wait | null>(null);
  const [releasing, setReleasing] = useState(false);
  const [releaseFailed, setReleaseFailed] = useState(false);
  const last = useRef({ updatedAt: initial.updatedAt, since: 0, changed: 0, kicking: false });

  async function kick(restart = false) {
    if (last.current.kicking) return;
    last.current.kicking = true;
    setBusy(true);
    try {
      await fetch(`/api/stories/${storyId}/process`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify(restart ? { restart: true } : {}),
      });
    } catch {
      /* сеть — повторим на следующем круге */
    } finally {
      last.current.kicking = false;
      last.current.since = Date.now();
      setBusy(false);
    }
  }

  /** #413: ждёт ли глава ответа на уточнение. Сбой / старый сервер — как раньше (null). */
  async function loadWait(status: StoryStatus) {
    if (status === "failed" || status === "translating" || status === "ready") return setWait(null);
    try {
      const res = await fetch(`/api/stories/${storyId}/followup?token=${encodeURIComponent(token)}`, { cache: "no-store" });
      const body = res.ok ? ((await res.json()) as { waiting?: Wait | null }) : null;
      setWait(body?.waiting ?? null);
    } catch {
      /* нет сети — оставим как было */
    }
  }

  async function release() {
    setReleasing(true);
    setReleaseFailed(false);
    const ok = await releaseFollowup(storyId, token);
    setReleasing(false);
    if (!ok) return setReleaseFailed(true); // #1967: отказ сервера или нет сети — говорим, кнопка остаётся
    setWait(null);
    last.current.changed = Date.now();
    setView((v) => ({ ...v, message: t("ch.sw.released") }));
  }

  useEffect(() => {
    const first = setTimeout(() => void loadWait(initial.status), 0); // #413: ждёт ли глава уточнения — сразу, не через 3 с
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unwatch: (() => void) | undefined;
    last.current.since = Date.now();
    last.current.changed = Date.now();
    // А1г № 6: в фоновой вкладке запросов нет; вернулись на вкладку — опрос сразу. Шаг в видимой вкладке прежний (3 с)
    function schedule() {
      if (stop) return;
      if (tabHidden()) {
        unwatch = onceVisible(() => void tick());
        return;
      }
      timer = setTimeout(tick, pollDelay(POLL_MS, Date.now() - last.current.changed, pollBackoff));
    }
    async function tick() {
      try {
        const res = await fetch(`/api/stories/${storyId}?token=${encodeURIComponent(token)}`, { cache: "no-store" });
        if (res.ok) {
          const v = (await res.json()) as View;
          if (stop) return;
          setView(v);
          if (v.done) return router.refresh();
          void loadWait(v.status);
          if (v.updatedAt !== last.current.updatedAt) {
            last.current = { ...last.current, updatedAt: v.updatedAt, since: Date.now(), changed: Date.now() };
            setStalled(false);
          } else {
            if (v.status !== "failed" && v.waiting !== "budget" && v.waiting !== "consent" && Date.now() - last.current.since > STALL_MS) void kick();
            if (Date.now() - last.current.changed > SHOW_RESTART_MS) setStalled(true);
          }
        }
      } catch {
        /* нет сети — ждём */
      }
      schedule();
    }
    timer = setTimeout(tick, POLL_MS);
    return () => {
      stop = true;
      clearTimeout(timer);
      unwatch?.();
      clearTimeout(first);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- один цикл опроса на страницу
  }, [storyId, token]);

  const current = STORY_PIPELINE.indexOf(view.status);
  const failed = view.status === "failed";
  const waiting = !failed && wait;
  const consent = !failed && !waiting && (view.waiting === "consent" || isConsentWait(view.error)); // #1715: ждём согласия семьи
  const budget = !failed && !waiting && (view.waiting === "budget" || isBudgetWait(view.error));

  // Ф2 (#1450): сообщение сервера — по-русски (statusMessage); на другом языке интерфейса — то же по статусу из словаря.
  // Свои подписи экрана («собираем без ответа», «пробуем ещё раз») уже на языке интерфейса — их не подменяем.
  const own = view.message === t("ch.sw.released") || view.message === t("ch.sw.retrying");
  const shownMessage = locale === "ru" || own ? view.message : statusTextIn(locale, view.status, langs);
  return (
    <section className={cardCls("deep", "lg", "flex flex-col gap-5")} aria-live="polite">
      <h2 className="font-serif text-2xl">{failed ? t("ch.sw.failedTitle") : t("ch.sw.title")}</h2>
      <p className="text-elder text-ink-soft">
        {failed ? t("ch.sw.failedText") : waiting ? tp("ch.sw.wait", waiting.minutes) : consent ? t("ch.sw.consent") : budget ? t("ch.sw.later") : shownMessage}
      </p>
      {consent && (
        <Link href={`/consent/${token}`} className={buttonCls("primary", "lg", `button ${MAIN}`)}>
          {t("ch.sw.consentOpen")}
        </Link>
      )}
      {waiting && (
        <div className={cardCls("paper", "md", "flex flex-col gap-3")} role="status">
          <p className="text-sm text-muted">{t("ch.sw.unanswered")}</p>
          <p className="font-serif text-xl">«{waiting.text}»</p>
          <p className="text-ink-soft">{t("ch.sw.calm")}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={waiting.recordUrl} className={buttonCls("primary", "lg", `button ${MAIN}`)}>
              {t("ch.sw.answer")}
            </Link>
            {waiting.canRelease && (
              <button
                type="button"
                disabled={releasing}
                onClick={() => void release()}
                className={buttonCls("secondary", "lg")}
              >
                {releasing ? t("ch.sw.releasing") : t("ch.sw.release")}
              </button>
            )}
          </div>
          {releaseFailed && (
            <p role="alert" data-testid="release-failed" className="text-danger">
              {t("ch.sw.releaseFailed")}
            </p>
          )}
        </div>
      )}
      {!failed && (
        <ol className="flex flex-col gap-3">
          {steps(t, locale, langs).map((s, i) => {
            const state = i < current ? "done" : i === current ? "now" : "later";
            return (
              <li key={s.status} className={`flex items-center gap-3 ${state === "later" ? "text-muted" : "text-ink"}`}>
                <span
                  aria-hidden
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm ${
                    state === "done" ? "bg-jade text-paper" : state === "now" ? "motion-safe:animate-pulse bg-seal text-paper" : "bg-line"
                  }`}
                >
                  {state === "done" ? "✓" : i + 1}
                </span>
                {s.label}
              </li>
            );
          })}
        </ol>
      )}
      {failed && view.error && <p className="text-sm text-muted">{view.error}</p>}
      {(failed || (stalled && !waiting && !budget && !consent)) && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void kick(true).then(() => {
              last.current.changed = Date.now();
              setStalled(false);
              setView((v) => ({ ...v, status: v.status === "failed" ? "uploaded" : v.status, message: t("ch.sw.retrying") }));
            })
          }
          className={buttonCls("primary", "lg", `button ${MAIN}`)}
        >
          {busy ? t("ch.sw.starting") : t("ch.sw.restart")}
        </button>
      )}
      {!budget && !consent && <p className="text-sm text-muted">{t("ch.sw.usually")}</p>}
    </section>
  );
}
