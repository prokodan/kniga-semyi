"use client";
// Ц4 (docs/v3/CENTERS.md §4.4): открытый экран с книгами раз в 20 секунд спрашивает сервер, какие из них ещё можно показывать. Согласие
// отозвали — книги в ответе нет, и экран её убирает. Нет сети дольше минуты — книг на экране нет совсем: проверить нечем.
import { useCallback, useEffect, useRef, useState } from "react";
import { CENTER } from "@/lib/centers/settings";
import { ask, useLeave } from "./leave";

/** Ответы сервера → что можно показывать. Чистая часть — для теста. */
export function aliveNext(prev: { ids: ReadonlySet<string>; at: number }, answer: readonly string[] | null, now: number): { ids: ReadonlySet<string>; at: number; offline: boolean } {
  if (!answer) return { ...prev, offline: now - prev.at > CENTER.showOfflineMs };
  const same = answer.length === prev.ids.size && answer.every((id) => prev.ids.has(id));
  return { ids: same ? prev.ids : new Set(answer), at: now, offline: false };
}

export interface Alive {
  ids: ReadonlySet<string>;
  offline: boolean;
  /** Спросить сейчас: можно ли открыть эту книгу */
  allowed: (id: string) => Promise<boolean>;
}

export function useAlive(initial: readonly string[], on = true): Alive {
  const leave = useLeave();
  const state = useRef<{ ids: ReadonlySet<string>; at: number }>({ ids: new Set(initial), at: 0 });
  const [view, setView] = useState<{ ids: ReadonlySet<string>; offline: boolean }>(() => ({ ids: new Set(initial), offline: false }));

  const check = useCallback(async () => {
    const r = await ask("/api/kiosk/show/alive", undefined, "GET");
    if (r.status === 401 || r.status === 404) {
      leave("/kiosk"); // отключили планшет или закончился вход
      return null;
    }
    const next = aliveNext(state.current, r.ok && Array.isArray(r.ids) ? r.ids : null, Date.now());
    state.current = next;
    setView((v) => (v.ids === next.ids && v.offline === next.offline ? v : { ids: next.ids, offline: next.offline }));
    return next;
  }, [leave]);

  useEffect(() => {
    if (!on) return;
    if (!state.current.at) state.current.at = Date.now();
    void check();
    const id = window.setInterval(() => void check(), CENTER.showAliveMs);
    return () => window.clearInterval(id);
  }, [on, check]);

  const allowed = useCallback(
    async (id: string) => {
      const s = await check();
      return Boolean(s && !s.offline && s.ids.has(id));
    },
    [check],
  );
  return { ...view, allowed };
}
