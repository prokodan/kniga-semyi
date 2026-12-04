// Баг 04.12: плашка пересинтеза в /admin/voice — идёт / готово (исчезает) / ошибки (остаётся с «Повторить для ошибок»).
import { describe, expect, it } from "vitest";
import type { JobView } from "./library-job";
import { phrases, resynthPhase } from "./resynth-phase";

type J = Pick<JobView, "status" | "alive" | "focus" | "message" | "last_error">;
const job = (over: Partial<J> & { focus: J["focus"] }): J => ({ status: "running", alive: true, message: null, last_error: null, ...over });
const f = (total: number, ready: number, failed: number) => ({ total, ready, failed, remaining: total - ready - failed, takesFailed: failed });

describe("resynthPhase", () => {
  it("без пересинтеза — нет плашки", () => {
    expect(resynthPhase(null)).toEqual({ kind: "none" });
    expect(resynthPhase(job({ focus: null }))).toEqual({ kind: "none" });
    expect(resynthPhase(job({ focus: undefined }))).toEqual({ kind: "none" });
  });
  it("идёт: готово N из M, ошибок K", () => {
    expect(resynthPhase(job({ focus: f(5, 2, 1) }))).toEqual({ kind: "running", ready: 2, total: 5, failed: 1 });
  });
  it("все фразы готовы — итог, даже если запуск ещё идёт по остальной библиотеке", () => {
    expect(resynthPhase(job({ focus: f(5, 5, 0) }))).toEqual({ kind: "done", ready: 5, total: 5 });
    expect(resynthPhase(job({ status: "failed", alive: false, focus: f(5, 5, 0) }))).toMatchObject({ kind: "done" });
  });
  it("закончился с ошибками — плашка остаётся с причиной", () => {
    const p = resynthPhase(job({ status: "failed", alive: false, focus: f(5, 4, 1), last_error: "429" }));
    expect(p).toEqual({ kind: "problem", ready: 4, total: 5, failed: 1, left: 0, reason: "Последняя ошибка: 429" });
  });
  it("остановился (лимит / кнопка) или цепочка прервалась — тоже проблема, не «идёт»", () => {
    expect(resynthPhase(job({ status: "stalled", alive: false, focus: f(5, 1, 0), message: "лимит" }))).toMatchObject({ kind: "problem", left: 4, reason: "лимит" });
    expect(resynthPhase(job({ status: "running", alive: false, focus: f(5, 1, 0) }))).toMatchObject({ kind: "problem", left: 4 });
  });
  it("склонение «фраза»", () => {
    expect([1, 2, 5, 11, 12, 21, 22, 25, 111].map(phrases)).toEqual(["1 фраза", "2 фразы", "5 фраз", "11 фраз", "12 фраз", "21 фраза", "22 фразы", "25 фраз", "111 фраз"]);
  });
});
