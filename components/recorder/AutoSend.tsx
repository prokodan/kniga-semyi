"use client";
// #816 (флаг send_on_done): карточка после «Готово» — «Отправляем…», секунды, «Отменить» и «Записать заново».
// Закрыли вкладку в эти 10 секунд — запись остаётся черновиком на устройстве (draft.ts) и найдётся при следующем открытии.
import { useEffect, useRef, useState } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useT } from "@/lib/i18n/client";
import { AUTO_SEND_SEC, secondsLeft } from "./auto-send";
import { REC_V3 } from "./record-v3";

export function AutoSend({ v3 = false, onDue, onCancel, onAgain }: { v3?: boolean; onDue: () => void; onCancel: () => void; onAgain: () => void }) {
  const { t } = useT();
  const [left, setLeft] = useState(AUTO_SEND_SEC);
  const dueRef = useRef(onDue);
  useEffect(() => {
    dueRef.current = onDue;
  });
  useEffect(() => {
    const due = Date.now() + AUTO_SEND_SEC * 1000;
    let fired = false;
    const tick = () => {
      const s = secondsLeft(due, Date.now());
      setLeft(s);
      if (s > 0 || fired) return;
      fired = true;
      clearInterval(id);
      dueRef.current();
    };
    const id = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick); // вернулись на экран — не ждём следующего тика
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const C = v3
    ? { card: REC_V3.card, title: "font-display text-3xl leading-tight font-bold text-paper", left: REC_V3.soft, main: REC_V3.primary, again: REC_V3.secondary }
    : {
        card: cardCls("paper", "md", "flex flex-col gap-3"),
        title: "font-serif text-2xl text-ink",
        left: "text-ink-soft",
        main: buttonCls("primary", "lg", `py-4 text-elder ${MAIN}`),
        again: buttonCls("secondary", "md", "text-ink-soft"),
      };
  return (
    <div className={C.card} data-rec-main="auto" data-testid="record-auto">
      {/* голосом — одна фраза; секунды меняются только на экране, иначе программа чтения говорила бы каждую секунду */}
      <p role="status" className={C.title}>
        {t("rec.auto.title")}
        <span className="sr-only"> {t("rec.auto.left", { s: AUTO_SEND_SEC })}</span>
      </p>
      <p aria-hidden="true" data-testid="record-auto-left" className={`tabular-nums ${C.left}`}>
        {t("rec.auto.left", { s: left })}
      </p>
      <button data-testid="record-auto-cancel" type="button" onClick={onCancel} className={C.main}>
        {t("rec.auto.cancel")}
      </button>
      <button data-testid="record-again" type="button" onClick={onAgain} className={C.again}>
        {t("rec.again")}
      </button>
    </div>
  );
}
