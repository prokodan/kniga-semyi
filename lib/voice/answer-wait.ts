import "server-only";
// Поправка 02.12 (флаг question_voice): ожидание расшифровки на сервере, без «кванта» клиента. Раньше экран после
// 409 not_ready спал 2,5 с — расшифровка, готовая через 1,2–1,8 с, ждала следующего опроса. Теперь ручка
// /api/sessions/:id/answer сама ждёт готовую расшифровку (проверка каждые 300 мс, до ~8 с) и отвечает сразу, как она
// появилась; не появилась — 409, как раньше. Только семьям с флагом и только если экран попросил (waitMs в теле): без
// флага и у старого клиента поведение прежнее.
import { getDbOrNull } from "@/lib/db";
import { voiceFamily, voiceOn } from "./family";

/** Дольше сервер расшифровку не ждёт: за ней — completeness и next_question (до ≈ 42 с при отказах моделей), а функция живёт 60 с */
export const ANSWER_WAIT_MAX_MS = 8_000;
export const ANSWER_POLL_MS = 300;

export interface PollDeps {
  now: () => number;
  sleep: (ms: number) => Promise<void>;
}

const real: PollDeps = { now: Date.now, sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };

/**
 * Ждать, пока ready() не скажет true: проверка каждые ANSWER_POLL_MS, не дольше waitMs (и не дольше ANSWER_WAIT_MAX_MS).
 * ready() → null — ждать нечего (истории нет, ошибка базы): сразу false.
 */
export async function pollReady(ready: () => Promise<boolean | null>, waitMs: number, deps: PollDeps = real): Promise<boolean> {
  const until = deps.now() + Math.max(0, Math.min(waitMs, ANSWER_WAIT_MAX_MS));
  for (;;) {
    const left = until - deps.now();
    if (left <= 0) return false;
    await deps.sleep(Math.min(ANSWER_POLL_MS, left));
    const r = await ready();
    if (r === null) return false;
    if (r) return true;
  }
}

/**
 * Расшифровка истории появилась за waitMs? Только для семьи с флагом question_voice (иначе сразу false — как было).
 * Читаем одну строку stories своей семьи; ничего не пишем.
 */
export async function waitForTranscript(storyId: string, token: string | null | undefined, waitMs: number, deps: PollDeps = real): Promise<boolean> {
  if (!waitMs || waitMs <= 0) return false;
  const db = getDbOrNull();
  if (!db) return false;
  const family = await voiceFamily(token);
  if (!voiceOn(family)) return false;
  return pollReady(
    async () => {
      const { data, error } = await db.from("stories").select("family_id, transcript").eq("id", storyId).maybeSingle();
      const row = data as { family_id: string; transcript: string | null } | null;
      if (error || !row || row.family_id !== family.id) return null;
      return Boolean(row.transcript?.trim());
    },
    waitMs,
    deps,
  );
}
