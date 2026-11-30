// #413: «Ждём ответ на уточнение — соберём главу через ~N мин» вместо молчаливого «собираем…» (ожидание #296).
// Пример staging «Книга Семьи Прокопенко»: последний ответ 15:42:49, глава 15:45:14 — это и есть ожидание уточнения.
import { describe, expect, it } from "vitest";
import { INTERVIEW_HOLD_MS } from "@/lib/pipeline/engine";
import { FOLLOWUP_IDLE_MS } from "@/lib/pipeline/repo";
import { LEFT_AT } from "./engine";
import { followupWait, waitTitle } from "./waiting";

const t0 = Date.parse("2026-11-29T15:41:30Z");
const story = { id: "st-main", question_id: "roots-02", created_at: new Date(t0).toISOString(), status: "editing" as const, parent_story_id: null };
const session = (state: Record<string, unknown>, ended_at: string | null = null) => ({ id: "sess-1", ended_at, state });
const onFollowup = (at: number, extra: Record<string, unknown> = {}) =>
  session({ current_question_id: "roots-02", current_story_id: "st-main", pending_followup: "А где это было?", followup_at: new Date(at).toISOString(), ...extra });

describe("followupWait", () => {
  it("свежее уточнение: текст, когда отпустим и сколько минут (с запасом на сборку)", () => {
    const asked = t0 + 60_000;
    const w = followupWait(onFollowup(asked), story, asked + 30_000)!;
    expect(w.text).toBe("А где это было?");
    expect(w.sessionId).toBe("sess-1");
    expect(Date.parse(w.releaseAt)).toBe(asked + FOLLOWUP_IDLE_MS);
    expect(w.minutes).toBe(6); // 4,5 мин ожидания + минута сборки
  });

  it("ушли со страницы (#321), интервью ушло дальше, уточнения нет, сессия закрыта — не ждём", () => {
    const now = t0 + 60_000;
    expect(followupWait(onFollowup(Date.parse(LEFT_AT)), story, now)).toBeNull();
    expect(followupWait(onFollowup(now, { current_question_id: "roots-03" }), story, now)).toBeNull();
    expect(followupWait(onFollowup(now, { pending_followup: null }), story, now)).toBeNull();
    expect(followupWait(onFollowup(now, { answered_question_ids: ["roots-02"] }), story, now)).toBeNull();
    expect(followupWait({ ...onFollowup(now), ended_at: new Date(now).toISOString() }, story, now)).toBeNull();
    expect(followupWait(null, story, now)).toBeNull();
  });

  it("готовая глава, уточнение-запись и потолок 20 мин — не ждём", () => {
    const now = t0 + 60_000;
    expect(followupWait(onFollowup(now), { ...story, status: "ready" }, now)).toBeNull();
    expect(followupWait(onFollowup(now), { ...story, parent_story_id: "x" }, now)).toBeNull();
    expect(followupWait(onFollowup(t0 + INTERVIEW_HOLD_MS), story, t0 + INTERVIEW_HOLD_MS + 1)).toBeNull();
  });

  it("старая сессия без followup_at — считаем от записи", () => {
    const st = onFollowup(t0);
    delete (st.state as Record<string, unknown>).followup_at;
    expect(Date.parse(followupWait(st, story, t0 + 1000)!.releaseAt)).toBe(t0 + FOLLOWUP_IDLE_MS);
  });

  it("waitTitle склоняет минуты", () => {
    expect(waitTitle(1)).toBe("Ждём ответ на уточнение — соберём главу через ~1 минуту");
    expect(waitTitle(3)).toBe("Ждём ответ на уточнение — соберём главу через ~3 минуты");
    expect(waitTitle(6)).toBe("Ждём ответ на уточнение — соберём главу через ~6 минут");
    expect(waitTitle(11)).toBe("Ждём ответ на уточнение — соберём главу через ~11 минут");
    expect(waitTitle(21)).toBe("Ждём ответ на уточнение — соберём главу через ~21 минуту");
  });
});
