"use client";
// #572: «Сгенерировать библиотеку» — пачками по 4 фразы × 3 дубля (функция живёт 60 с), пока не останется 0.
// Пачка без единой новой готовой фразы (лимит модели в минуту) — пауза 20 с и ещё раз; три такие подряд — стоп.
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { btnCls, btnGhostCls } from "@/components/admin/ui";
import { libraryBatchAction } from "../actions";

export function LibraryRunner({ env, remaining: initial }: { env: string; remaining: number }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const stop = useRef(false);

  async function run() {
    setRunning(true);
    stop.current = false;
    let stalls = 0;
    let lastReady = -1;
    try {
      while (!stop.current) {
        const r = await libraryBatchAction();
        if ("error" in r) {
          setLine(`Ошибка: ${r.error}`);
          break;
        }
        setLine(`Готово ${r.ready} из ${r.total}${r.failed ? ` · не вышло в этой пачке: ${r.failed}` : ""}`);
        if (r.remaining === 0) {
          setLine(`Библиотека готова: ${r.ready} из ${r.total} фраз, по 3 дубля.`);
          break;
        }
        if (r.ready <= lastReady) {
          stalls++;
          if (stalls >= 3) {
            setLine(`Остановились: ${r.remaining} фраз не синтезируются — смотрите /admin/ai (шаг tts) и повторите позже.`);
            break;
          }
          await new Promise((res) => setTimeout(res, 20_000));
        } else stalls = 0;
        lastReady = r.ready;
      }
    } finally {
      setRunning(false);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnCls} disabled={running} onClick={run}>
          {running ? "Генерируем…" : `Сгенерировать библиотеку (${env})`}
        </button>
        {running ? (
          <button type="button" className={btnGhostCls} onClick={() => (stop.current = true)}>
            Остановить
          </button>
        ) : null}
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {line ?? (initial ? `Не готово: ${initial} фраз.` : "Все фразы готовы.")}
      </p>
    </div>
  );
}
