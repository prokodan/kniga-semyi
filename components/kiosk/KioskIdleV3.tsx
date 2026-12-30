"use client";
// Д4a (флаг design_v3): заставка простоя киоска — memoroots на тёмном и медленная анимация (только transform / opacity,
// при «уменьшить движение» — без неё). Через IDLE_MS (idle.ts) без касаний на входе, в очереди дня и в архиве экран закрывается
// заставкой: со стороны зала не видно имён очереди и не «висит» брошенный экран. Касание (или клавиша) — заставка уходит,
// экран под ней тот же: ничего не сбрасывается и не нажимается (касание достаётся заставке — «щелчок насквозь» не проходит).
// Во время записи, на карточке старейшины и в показах заставки нет: там человек занят, а показ сам листает книги.
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { idleAllowed, idleMs } from "./idle";
import styles from "./KioskV3.module.css";
import { useCenterName } from "@/components/center/CenterName";
import { useT } from "@/lib/i18n/client";
import { IdleCovers } from "./center/IdleCovers";
import { CenterMark, MadeWith } from "./center/parts";
import { useKiosk } from "./KioskContext";

const ACTIVITY = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;

export function KioskIdleV3() {
  const org = useCenterName();
  const { t } = useT();
  const kiosk = useKiosk();
  const path = usePathname() ?? "";
  const allowed = idleAllowed(path);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!allowed) return;
    const ms = idleMs(window.location.search);
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), ms);
    };
    // клавиатура (планшет с клавиатурой, проверка) — тоже выход. #1699: слушатель один и стоит до показа заставки: повешенный
    // после показа (эффект по `idle`) пропускал клавишу, нажатую в тот же миг, и заставка оставалась
    const wake = () => setIdle(false);
    arm();
    for (const e of ACTIVITY) window.addEventListener(e, arm, { capture: true, passive: true });
    window.addEventListener("keydown", wake);
    return () => {
      window.clearTimeout(timer);
      for (const e of ACTIVITY) window.removeEventListener(e, arm, { capture: true });
      window.removeEventListener("keydown", wake);
    };
  }, [allowed, path]);

  if (!idle || !allowed) return null;
  // Ц4 (флаг centers_v1): на планшете центра — его логотип и приветствие, memoroots — маленькой строкой внизу
  const center = kiosk.kind === "tablet";
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={center ? t("ki.idle.touch") : "Заставка. Коснитесь экрана, чтобы продолжить"}
      data-testid="kiosk-idle"
      onClick={() => setIdle(false)}
      onKeyDown={() => setIdle(false)}
      className="fixed inset-0 z-[70] flex cursor-pointer touch-none flex-col items-center justify-center gap-10 overflow-hidden bg-walnut-deep px-8 text-center select-none"
    >
      <div aria-hidden className={styles.idleGlow} />
      <div className={styles.float} data-idle-float>
        {center && kiosk.idle === "covers" ? (
          <IdleCovers>
            <CenterMark size="xl" />
          </IdleCovers>
        ) : center ? (
          <CenterMark size="xl" />
        ) : (
          <Image src="/brand/memoroots-wordmark-light.svg" alt="memoroots" width={4809} height={924} unoptimized className="h-auto w-[min(72vw,560px)]" />
        )}
      </div>
      {center ? (
        <>
          <p className="relative text-kiosk break-words text-on-dark">{kiosk.greeting ?? t("ki.home.hello")}</p>
          <p className={`${styles.hint} text-elder text-on-dark-muted`}>{t("ki.idle.touch")}</p>
          <div className="absolute inset-x-0 bottom-6">
            <MadeWith />
          </div>
        </>
      ) : (
        <p className={`${styles.hint} text-kiosk text-on-dark`}>
          Книга семьи · Архив {org.of}
          <span className="mt-3 block text-elder text-on-dark-muted">
            Коснитесь экрана, чтобы продолжить · <span lang="ko">화면을 눌러 주세요</span>
          </span>
        </p>
      )}
    </div>
  );
}
