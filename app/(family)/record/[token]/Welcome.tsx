"use client";
// Чат G3 (флаг welcome_intro, #840): приветствие рассказчика перед первым рассказом — текстом и голосом.
//  - Текст рисуется сразу (страница сервера), звук — когда готов: экран не ждёт аудио и не прыгает (место кнопки занято заранее).
//  - Звук готов за WELCOME_AUDIO_DEADLINE_MS и это первый заход (welcome_autoplayed_at пуст) — стартует сам; браузер не пустил
//    (iPhone Safari без жеста) — без ошибки «▶ Послушать», welcome_autoplayed_at не ставим (следующий заход попробует снова).
//  - welcome_autoplayed_at — только по событию playing (звук реально пошёл).
//  - Звук молчит при уходе со страницы (размонтирование), свёрнутой вкладке (visibilitychange) и «К первому вопросу».
//  - Элемент аудио — общий с вопросами интервью (speak.ts): его разблокировал жест «Записать первый рассказ», два голоса
//    разом невозможны.
// Правила состояний — lib/welcome/rules.ts.
// З1 (флаг interview_lang_full): экран рассказчика — на языке рассказа (StoryLocale на странице); «К первому вопросу» — словарь
// (welcome.go; по-русски — та же строка, что WELCOME_GO_LABEL в lib/welcome/text.ts).
import { useT } from "@/lib/i18n/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { REC_V3 } from "@/components/recorder/record-v3";
import { RecordShellV3 } from "@/components/recorder/RecordShellV3";
import {
  marksAutoplayed,
  WELCOME_AUDIO_DEADLINE_MS,
  WELCOME_POLL_MAX_MS,
  WELCOME_POLL_MS,
  WELCOME_SERVER_WAIT_MS,
  welcomeButton,
  welcomeNext,
  type WelcomeAudio,
  type WelcomeEvent,
} from "@/lib/welcome/rules";
import { loadAudio, primeVoice, welcomePlayer, type WelcomePlayer } from "../../_ui/speak";

type Action = "voice" | "playing" | "done";

async function call(token: string, action: Action, extra: Record<string, unknown> = {}, timeoutMs = 8000): Promise<{ urls?: string[] | null; failed?: boolean } | null> {
  try {
    const r = await fetch("/api/welcome", {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": token },
      body: JSON.stringify({ action, ...extra }),
      keepalive: action !== "voice",
      signal: AbortSignal.timeout(timeoutMs),
    });
    return r.ok ? ((await r.json()) as { urls?: string[] | null; failed?: boolean }) : null;
  } catch {
    return null;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Welcome({
  token,
  title,
  paragraphs,
  autoplay,
  v3 = false,
}: {
  token: string;
  title: string;
  paragraphs: string[];
  autoplay: boolean;
  /** #1222 (флаг design_v3): тёмный экран, как у записи */
  v3?: boolean;
}) {
  const router = useRouter();
  const { t } = useT();
  const [audio, setAudio] = useState<WelcomeAudio>("wait");
  const [leaving, setLeaving] = useState(false);
  const state = useRef<WelcomeAudio>("wait");
  const player = useRef<WelcomePlayer | null>(null);

  const dispatch = useCallback(
    (e: WelcomeEvent): WelcomeAudio => {
      const prev = state.current;
      const next = welcomeNext(prev, e);
      if (marksAutoplayed(prev, e)) void call(token, "playing");
      state.current = next;
      setAudio(next);
      return next;
    },
    [token],
  );

  useEffect(() => {
    let alive = true;
    const t0 = performance.now();
    const ev = (e: WelcomeEvent) => (alive ? dispatch(e) : state.current);
    void (async () => {
      while (alive && performance.now() - t0 < WELCOME_POLL_MAX_MS) {
        const r = await call(token, "voice", { waitMs: WELCOME_SERVER_WAIT_MS });
        if (!alive) return;
        if (r?.failed) return void ev({ type: "failed" });
        if (r?.urls?.length) {
          let blob: Blob;
          try {
            const parts = await Promise.all(r.urls.map((u) => loadAudio(u)));
            blob = new Blob(parts, { type: "audio/mpeg" });
          } catch {
            await sleep(WELCOME_POLL_MS);
            continue;
          }
          if (!alive) return;
          player.current = welcomePlayer(blob, {
            playing: () => ev({ type: "playing" }),
            notAllowed: () => ev({ type: "notAllowed" }),
            paused: () => ev({ type: "paused" }),
            ended: () => ev({ type: "ended" }),
          });
          // не успели к сроку — текст уже прочитан глазами, автозапуска в этот заход нет
          const inTime = performance.now() - t0 <= WELCOME_AUDIO_DEADLINE_MS;
          if (ev({ type: "ready", autoplay: autoplay && inTime }) === "starting") player.current.play();
          return;
        }
        await sleep(WELCOME_POLL_MS);
      }
      ev({ type: "failed" });
    })();

    const hide = () => {
      if (document.visibilityState === "hidden") player.current?.pause();
    };
    const away = () => player.current?.pause();
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", away);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", away);
      player.current?.stop();
      player.current = null;
    };
  }, [token, autoplay, dispatch]);

  function toggle() {
    const p = player.current;
    if (!p) return;
    const before = state.current;
    const next = dispatch({ type: "tap" });
    if (next === "starting") p.play(); // нажатие — жест: iPhone пустит звук
    else if (before === "playing" || before === "starting") p.pause();
  }

  async function go() {
    if (leaving) return;
    setLeaving(true);
    player.current?.stop();
    dispatch({ type: "stop" });
    primeVoice(); // жест «К первому вопросу»: первый вопрос прозвучит сам
    await call(token, "done", {}, 4000);
    // ?welcome=done — экран не покажется, даже если запись не дошла (сервер повторит её сам)
    router.replace(`/record/${token}?welcome=done`);
  }

  const btn = welcomeButton(audio);
  // #1222 (флаг design_v3): тот же экран в виде v3 — те же тексты, кнопки, порядок и data-testid. Без флага — разметка ниже.
  if (v3) {
    return (
      <RecordShellV3
        className={REC_V3.mainSticky}
        data-welcome={audio}
        // и логотип в шапке, и «← К книге» — звук молчит сразу по нажатию
        onScreenClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("a[href]")) player.current?.pause();
        }}
      >
        <Link href={`/f/${token}`} className={REC_V3.back}>
          {t("nav.backToBook")}
        </Link>
        <h1 className={REC_V3.h1}>{title}</h1>
        <div className="flex flex-col gap-4">
          {paragraphs.map((p) => (
            <p key={p} className={REC_V3.text}>
              {p}
            </p>
          ))}
        </div>
        <div data-welcome-actions className={REC_V3.actions}>
          {/* место кнопки звука занято всегда — как в прежнем виде */}
          <button
            data-testid="welcome-listen"
            type="button"
            onClick={toggle}
            disabled={!btn}
            aria-hidden={!btn || undefined}
            tabIndex={btn ? undefined : -1}
            className={`${REC_V3.secondary} ${btn ? "" : "invisible"}`}
            aria-pressed={btn ? btn === "pause" : undefined}
          >
            {btn === "pause" ? t("welcome.pause") : t("welcome.play")}
          </button>
          <button data-testid="welcome-go" type="button" onClick={go} disabled={leaving} className={REC_V3.primary}>
            {t("welcome.go")}
          </button>
        </div>
      </RecordShellV3>
    );
  }
  return (
    <main
      className="mx-auto flex min-h-dvh max-w-xl flex-col gap-5 px-5 pt-6"
      data-welcome={audio}
      // «← К книге» — звук молчит сразу по нажатию, не дожидаясь, пока загрузится страница книги и экран размонтируется
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("a[href]")) player.current?.pause();
      }}
    >
      <AppHeader back={{ href: `/f/${token}`, label: t("nav.backToBook") }} />
      <h1 className="font-serif text-3xl leading-tight text-ink">{title}</h1>
      <div className="flex flex-col gap-4 text-elder text-ink">
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {/* кнопки закреплены внизу экрана (как «Оплатить» на оплате): видны всегда, даже на маленьком телефоне и крупным шрифтом */}
      <div data-welcome-actions className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-3 border-t border-line bg-paper px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {/* место кнопки звука занято всегда (невидима, пока нет звука): появилась — экран не сдвигается */}
        <button
          data-testid="welcome-listen"
          type="button"
          onClick={toggle}
          disabled={!btn}
          aria-hidden={!btn || undefined}
          tabIndex={btn ? undefined : -1}
          className={buttonCls("secondary", "lg", `w-full ${btn ? "" : "invisible"}`)}
          aria-pressed={btn ? btn === "pause" : undefined}
        >
          {btn === "pause" ? t("welcome.pause") : t("welcome.play")}
        </button>
        <button data-testid="welcome-go" type="button" onClick={go} disabled={leaving} className={buttonCls("primary", "lg", `w-full text-xl ${MAIN}`)}>
          {t("welcome.go")}
        </button>
      </div>
    </main>
  );
}
