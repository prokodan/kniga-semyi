"use client";
// #1976: шаги внутри одной страницы, которые понимает системная кнопка «Назад» (и «Вперёд»). Шаг — запись в истории вкладки с тем же
// адресом: «Назад» возвращает на шаг раньше, а не уводит со страницы вместе с введённым. Имена и ответы в историю не пишем, только имя шага.
import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "ksStep";
interface Mark<S> {
  id: string;
  step: S;
  depth: number;
}

export interface BackSteps<S extends string> {
  /** null — начало страницы, шагов ещё не было */
  step: S | null;
  /** Следующий шаг */
  go: (step: S) => void;
  /** То же, что системная «Назад» */
  back: () => void;
  /** Вернуться к началу страницы: перед уходом, чтобы шаги не остались в истории */
  rewind: () => Promise<void>;
}

export function useBackSteps<S extends string>(id: string): BackSteps<S> {
  const [step, setStep] = useState<S | null>(null);
  const checked = useRef(false);

  const mark = useCallback((): Mark<S> | null => {
    const m = (window.history.state as Record<string, Mark<S> | undefined> | null)?.[KEY];
    return m?.id === id ? m : null;
  }, [id]);

  useEffect(() => {
    const onPop = () => setStep(mark()?.step ?? null);
    window.addEventListener("popstate", onPop);
    // страницу открыли заново посреди шагов (обновили, вернулись с другой) — введённого уже нет, начинаем с начала
    const left = checked.current ? 0 : (mark()?.depth ?? 0);
    checked.current = true;
    if (left > 0) window.history.go(-left);
    return () => window.removeEventListener("popstate", onPop);
  }, [mark]);

  const go = useCallback(
    (next: S) => {
      window.history.pushState({ [KEY]: { id, step: next, depth: (mark()?.depth ?? 0) + 1 } }, ""); // остальное состояние Next допишет сам
      setStep(next);
    },
    [id, mark],
  );

  const back = useCallback(() => {
    if (mark()) window.history.back();
    else setStep(null);
  }, [mark]);

  const rewind = useCallback(async () => {
    const depth = mark()?.depth ?? 0;
    if (depth === 0) return;
    await new Promise<void>((done) => {
      window.addEventListener("popstate", () => done(), { once: true });
      setTimeout(done, 1000); // не дождались — уходим и так
      window.history.go(-depth);
    });
  }, [mark]);

  return { step, go, back, rewind };
}
