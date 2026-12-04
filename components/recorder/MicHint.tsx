"use client";
// #413 (флаг interview_ux): Safari на iPhone спрашивает разрешение на микрофон при каждом визите, если у сайта стоит
// «Спрашивать». Это настройка браузера — подсказываем, где её поменять. Только iPhone / iPad (WebKit), только пока
// разрешение не «granted», скрыть — «Понятно» (запоминаем на этом устройстве).
import { useEffect, useState } from "react";
import { isAppleWebKit } from "./mime";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";

const KEY = "ks:mic-hint-hidden";

export const MIC_HINT = "Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить».";

export function MicHint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        if (localStorage.getItem(KEY)) return;
      } catch {
        /* приватный режим — просто покажем */
      }
      if (!isAppleWebKit(navigator.userAgent, navigator.maxTouchPoints)) return;
      try {
        const st = await navigator.permissions?.query({ name: "microphone" as PermissionName });
        if (st?.state === "granted") return; // уже «Разрешить» — подсказка не нужна
      } catch {
        /* старый Safari не знает microphone в permissions — покажем */
      }
      if (alive) setShow(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!show) return null;
  return (
    <div className={cardCls("deep", "sm", "flex flex-col gap-2 text-sm text-ink-soft")} role="note" aria-label="Подсказка про микрофон">
      <p>🎙 {MIC_HINT}</p>
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.setItem(KEY, "1");
          } catch {
            /* не запомним — не страшно */
          }
          setShow(false);
        }}
        className={buttonCls("secondary", "md", "self-start")}
      >
        Понятно
      </button>
    </div>
  );
}
