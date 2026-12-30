"use client";
// П3 (#2163): пересчёт по мере ввода. Ждём, пока человек допишет число; ответ на старые цифры не перекрывает новый; обрыв связи — словами.
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { unstable_rethrow } from "next/navigation";

type Got<T> = { error: string } | { error: null; preview: T };
const WAIT_MS = 450;

export function useLive<T>(form: RefObject<HTMLFormElement | null>, ask: (fd: FormData) => Promise<Got<T>>): { got: Got<T> | null; busy: boolean; touch: () => void } {
  const [got, setGot] = useState<Got<T> | null>(null);
  const [busy, setBusy] = useState(true);
  const turn = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const run = useCallback(async () => {
    const el = form.current;
    if (!el) return;
    const mine = ++turn.current;
    let next: Got<T>;
    try {
      next = await ask(new FormData(el));
    } catch (e) {
      unstable_rethrow(e);
      next = { error: "Нет связи. Измените любое поле, чтобы посчитать ещё раз." };
    }
    if (mine !== turn.current) return;
    setGot(next);
    setBusy(false);
  }, [form, ask]);

  const touch = useCallback(() => {
    turn.current++;
    setBusy(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void run(), WAIT_MS);
  }, [run]);

  useEffect(() => {
    timer.current = setTimeout(() => void run(), 0);
    return () => clearTimeout(timer.current);
  }, [run]);

  return { got, busy, touch };
}
