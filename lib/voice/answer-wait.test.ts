// Поправка 02.12: ожидание расшифровки на сервере — каждые 300 мс, не дольше 8 с; ответ сразу, как готово.
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { ANSWER_POLL_MS, ANSWER_WAIT_MAX_MS, pollReady, waitForTranscript } from "./answer-wait";

function clock() {
  let t = 0;
  const sleeps: number[] = [];
  return {
    deps: {
      now: () => t,
      sleep: async (ms: number) => {
        sleeps.push(ms);
        t += ms;
      },
    },
    sleeps,
    at: () => t,
  };
}

describe("ожидание расшифровки на сервере (флаг question_voice)", () => {
  it("расшифровка готова через 1,3 с — ответ на ближайшей проверке (1,5 с), а не через квант 2,5 с", async () => {
    const c = clock();
    let checks = 0;
    const ok = await pollReady(async () => (checks++, c.at() >= 1300), 8000, c.deps);
    expect(ok).toBe(true);
    expect(c.at()).toBe(1500);
    expect(checks).toBe(5);
    expect(c.sleeps.every((ms) => ms === ANSWER_POLL_MS)).toBe(true);
  });

  it("не готова — ждём ровно сколько просили, но не дольше 8 с; потом false (ручка ответит 409, как раньше)", async () => {
    const a = clock();
    expect(await pollReady(async () => false, 2000, a.deps)).toBe(false);
    expect(a.at()).toBe(2000);
    const b = clock();
    expect(await pollReady(async () => false, 60_000, b.deps)).toBe(false);
    expect(b.at()).toBe(ANSWER_WAIT_MAX_MS);
  });

  it("истории нет / ошибка базы — не ждём", async () => {
    const c = clock();
    expect(await pollReady(async () => null, 8000, c.deps)).toBe(false);
    expect(c.at()).toBe(ANSWER_POLL_MS);
  });

  it("без базы, без просьбы экрана (waitMs) — сразу false: поведение прежнее", async () => {
    const c = clock();
    expect(await waitForTranscript("s1", "t".repeat(64), 0, c.deps)).toBe(false);
    expect(await waitForTranscript("s1", "t".repeat(64), 8000, c.deps)).toBe(false); // в тестах базы нет
    expect(c.sleeps).toEqual([]);
  });
});
