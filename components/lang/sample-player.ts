"use client";
// Л3a (баг ▶, Данил 17.12): образцы голоса в листах языка. Состояние «играет» — по варианту (его id), а не по адресу клипа:
// у «По-русски», «По-русски, с казахскими словами» и «По-русски, иногда на корё мар» клип общий, и раньше ▶ у одного из
// них переключала в паузу все три. Теперь на весь лист одна активная кнопка, новое нажатие останавливает предыдущий звук
// (новый Audio, прежний — pause в очистке эффекта), по окончании клипа — снова ▶. Закрытие листа (unmount) — тишина.
import { useEffect, useState } from "react";

export interface Playing {
  /** id варианта (или кнопки карточки) — то, что подсвечивается «■» */
  key: string;
  url: string;
}

/** Следующее состояние после нажатия ▶ у варианта `key` (чистая функция — её проверяет тест). */
export function togglePlaying(cur: Playing | null, key: string, url: string): Playing | null {
  return cur?.key === key ? null : { key, url };
}

/** Играет ли вариант: сравниваем id варианта, не адрес клипа. */
export const isPlaying = (cur: Playing | null, key: string): boolean => cur?.key === key;

/** Один плеер образцов на лист / карточку. */
export function useSamplePlayer(): { isOn: (key: string) => boolean; toggle: (key: string, url: string) => void } {
  const [cur, setCur] = useState<Playing | null>(null);
  useEffect(() => {
    if (!cur) return;
    const a = new Audio(cur.url);
    const stop = () => setCur((c) => (c === cur ? null : c));
    a.addEventListener("ended", stop);
    a.addEventListener("error", stop);
    void a.play().catch(stop);
    return () => {
      a.pause();
      a.removeEventListener("ended", stop);
      a.removeEventListener("error", stop);
    };
  }, [cur]);
  return {
    isOn: (key) => isPlaying(cur, key),
    toggle: (key, url) => setCur((c) => togglePlaying(c, key, url)),
  };
}
