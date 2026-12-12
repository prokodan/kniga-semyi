"use client";
// #413 (флаг interview_ux): Safari на iPhone спрашивает разрешение на микрофон при каждом визите, если у сайта стоит
// «Спрашивать». Это настройка браузера — подсказываем, где её поменять. Только iPhone / iPad (WebKit), только пока
// разрешение не «granted», скрыть — «Понятно» (запоминаем на этом устройстве).
import { useT } from "@/lib/i18n/client";
import { useEffect, useState } from "react";
import { isAppleWebKit } from "./mime";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";

const KEY = "ks:mic-hint-hidden";

export function MicHint() {
  const { t } = useT();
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
    <div className={cardCls("deep", "sm", "flex flex-col gap-2 text-sm text-ink-soft")} role="note" aria-label={t("mic.aria")}>
      <p>🎙 {t("mic.hint")}</p>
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
        {t("mic.ok")}
      </button>
    </div>
  );
}
