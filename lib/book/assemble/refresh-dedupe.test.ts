// А2б: лишние вызовы chapter_refresh_mark — правила «отметку можно не писать» и ключи заданий очереди сборки.
import { describe, expect, it } from "vitest";
import {
  keyFrom,
  keyPayload,
  memoryRefreshStore,
  pendingMark,
  recentlyMarked,
  REFRESH_WINDOW_MS,
  refreshJobKey,
  refreshRunKey,
  refreshSpec,
  TIMER_WINDOW_BUSY_MS,
  TIMER_WINDOW_SETTLED_MS,
  timerKey,
  windowFor,
} from "./refresh-core";

const K = { familyId: "11111111-1111-1111-1111-111111111111", storytellerId: "22222222-2222-2222-2222-222222222222", block: "roots" as const };
const T = Date.parse("2026-12-10T10:00:00Z");

describe("pendingMark: отметка без окна на созревшую строку ничего не меняет", () => {
  it("созрела и не собирается — отметку не пишем; захват возьмёт и так", async () => {
    const store = memoryRefreshStore();
    const row = await store.mark(K, "closed", 0, T);
    expect(pendingMark(row, 0, T + 1000)).toBe(true);
    // та же отметка изменила бы только reasons / updated_at: due_at ≤ now и до, и после
    const again = await store.mark(K, "closed", 0, T + 1000);
    expect(again.dueAt <= T + 1000 && row.dueAt <= T + 1000).toBe(true);
    expect(again.rerun).toBe(false);
  });

  it("окно тишины (правка) — пишем всегда: оно сдвигает due_at", () => {
    expect(pendingMark({ dueAt: T - 1, runningUntil: null }, windowFor("edit"), T)).toBe(false);
  });

  it("идёт сборка — пишем: отметка ставит rerun; строки нет или ещё не созрела — пишем", async () => {
    const store = memoryRefreshStore();
    await store.mark(K, "closed", 0, T);
    await store.claim(K, "run-1", T);
    const live = await store.get(K);
    expect(pendingMark(live, 0, T + 1000)).toBe(false);
    expect(pendingMark(null, 0, T)).toBe(false);
    expect(pendingMark({ dueAt: T + 30_000, runningUntil: null }, 0, T)).toBe(false); // припаркована на 30 с
  });
});

describe("recentlyMarked: второй beacon «ушли» той же страницы — не новая причина", () => {
  it("в пределах окна тишины после отметки — дубль; позже — новая причина", () => {
    expect(recentlyMarked({ dueAt: T }, T + 500)).toBe(true);
    expect(recentlyMarked({ dueAt: T }, T + REFRESH_WINDOW_MS + 1)).toBe(false);
  });
});

describe("ключи заданий сборки (jobs_v2)", () => {
  it("заход и продолжение захваченной сборки — разные key; тело задания читается обратно", () => {
    expect(refreshJobKey(K)).not.toBe(refreshRunKey(K));
    expect(keyFrom(keyPayload(K))).toEqual(K);
    expect(keyFrom({ family: K.familyId, storyteller: K.storytellerId, block: "нет-такого" })).toBeNull();
    expect(refreshSpec(K, T)).toMatchObject({ kind: "chapter.refresh", key: refreshJobKey(K), runAt: T, maxAttempts: 3 });
  });

  it("таймер: то же изменение раздела в том же окне — тот же key (второй раз не встанет)", () => {
    const st = { print: "ru:ready:2026-12-09T10:00:00Z|ko:ready:2026-12-09T10:01:00Z", busy: false };
    const due = { ...K, since: "2026-12-09T11:00:00Z" };
    const s0 = Math.floor(T / TIMER_WINDOW_SETTLED_MS) * TIMER_WINDOW_SETTLED_MS;
    expect(timerKey(due, st, s0)).toBe(timerKey(due, st, s0 + 5 * 60_000));
    expect(timerKey(due, st, s0)).toBe(timerKey(due, st, s0 + TIMER_WINDOW_SETTLED_MS - 1)); // в окне 6 ч
    // новая история (since) или шаг главы (print) — новый key сразу
    expect(timerKey({ ...due, since: "2026-12-10T09:59:00Z" }, st, T)).not.toBe(timerKey(due, st, T));
    expect(timerKey(due, { ...st, print: st.print.replace("ko:ready", "ko:checking") }, T)).not.toBe(timerKey(due, st, T));
  });

  it("глава в работе (шаг завис) — повтор не чаще окна 10 мин; собрана — окна 6 ч", () => {
    const busy = { print: "ru:assembling:x", busy: true };
    const due = { ...K, since: "x" };
    const at = Math.floor(T / TIMER_WINDOW_BUSY_MS) * TIMER_WINDOW_BUSY_MS;
    expect(timerKey(due, busy, at)).toBe(timerKey(due, busy, at + TIMER_WINDOW_BUSY_MS - 1));
    expect(timerKey(due, busy, at)).not.toBe(timerKey(due, busy, at + TIMER_WINDOW_BUSY_MS));
    const settled = { print: "ru:ready:x", busy: false };
    const s0 = Math.floor(T / TIMER_WINDOW_SETTLED_MS) * TIMER_WINDOW_SETTLED_MS;
    expect(timerKey(due, settled, s0)).not.toBe(timerKey(due, settled, s0 + TIMER_WINDOW_SETTLED_MS));
  });

  it("цикл «история новее главы, хэш тот же»: 48 ч таймера раз в 5 мин — 576 отметок раньше, ≤ 9 заходов теперь", () => {
    const st = { print: "ru:ready:2026-12-09T10:00:00Z", busy: false };
    const due = { ...K, since: "2026-12-09T11:00:00Z" };
    const keys = new Set<string>();
    for (let t = T; t < T + 48 * 3600_000; t += 5 * 60_000) keys.add(timerKey(due, st, t));
    expect(keys.size).toBeLessThanOrEqual(9);
  });
});
