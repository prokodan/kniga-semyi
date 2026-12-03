// Выбор дубля без перезагрузки страницы: очередь сохранения одной фразы. Нажали дубль — экран меняется сразу, запрос
// уходит в фоне. Нажали другой дубль, пока первый запрос в пути, — он не отменяется, а следующим уйдёт только последний
// выбор (промежуточные пропускаем): на сервере не может остаться более старый выбор поверх нового. Сохранить не вышло —
// экран возвращается к последнему сохранённому дублю. У каждой фразы своя очередь: разные фразы сохраняются параллельно.

export type TakeState =
  | { status: "idle" }
  | { status: "saving"; take: number }
  | { status: "saved"; take: number }
  /** take — к какому дублю вернуть выбор на экране (последний сохранённый; null — выбора не было) */
  | { status: "error"; take: number | null; message: string };

export function createTakeSaver(o: { initial: number | null; send: (take: number) => Promise<{ ok: boolean; message?: string }>; on: (s: TakeState) => void }) {
  let saved = o.initial;
  let busy = false;
  let next: number | null = null;

  async function run(take: number): Promise<void> {
    busy = true;
    o.on({ status: "saving", take });
    let ok = false;
    let message = "Не удалось сохранить — попробуйте ещё раз.";
    try {
      const r = await o.send(take);
      ok = r.ok;
      if (r.message) message = r.message;
    } catch {
      message = "Нет связи — выбор не сохранён.";
    }
    if (ok) saved = take;
    if (next !== null) {
      const n = next;
      next = null;
      if (n !== saved) return run(n);
      ok = true; // вернулись к уже сохранённому дублю — слать нечего
    }
    busy = false;
    o.on(ok ? { status: "saved", take: saved! } : { status: "error", take: saved, message });
  }

  return {
    /** Нажали дубль */
    pick(take: number): void {
      if (busy) {
        next = take;
        o.on({ status: "saving", take });
        return;
      }
      if (take === saved) return void o.on({ status: "saved", take });
      void run(take);
    },
    saved: () => saved,
  };
}
