// #413: глава ждёт ответа на уточнение (#296) — объяснить это семье на экране «Глава готовится», а не молчать.
// Чистая функция без server-only: её зовёт ручка GET /api/stories/:id/followup и тесты.
//
// Конвейер держит шаг edit, пока интервью стоит на вопросе этой истории (holdsStory): уточнение свежее
// (FOLLOWUP_IDLE_MS от followup_at, иначе от записи) и не дольше INTERVIEW_HOLD_MS от записи. Когда держать
// перестаёт, главу собирает следующий толчок /process (экран главы толкает каждые 20 с, в проде ещё pg_cron).
import { INTERVIEW_HOLD_MS } from "@/lib/pipeline/engine";
import { FOLLOWUP_IDLE_MS, holdsStory } from "@/lib/pipeline/repo";
import type { Story } from "@/lib/types";

export interface FollowupWait {
  /** Текст уточнения, на которое ждём ответ */
  text: string;
  /** Сессия интервью — для «Собрать без ответа» (как уход со страницы записи, #321) */
  sessionId: string;
  /** Когда глава перестанет ждать сама (ISO) */
  releaseAt: string;
  /** Сколько минут ждать, с запасом на саму сборку (≥ 1) */
  minutes: number;
}

/** Сборка главы после конца ожидания — ≈ минута в mock / на живых моделях. */
const BUILD_MS = 60_000;

type SessionLike = { id: string; ended_at?: string | null; state?: Record<string, unknown> | null } | null;

/**
 * Ждёт ли глава ответа на уточнение. null — не ждёт (нет сессии, интервью ушло дальше, уточнения нет, давно ушли со
 * страницы) — тогда экран показывает обычные шаги сборки.
 */
export function followupWait(
  session: SessionLike,
  story: Pick<Story, "id" | "question_id" | "created_at" | "status" | "parent_story_id">,
  now = Date.now(),
): FollowupWait | null {
  if (!session || story.parent_story_id || story.status === "ready" || story.status === "failed") return null;
  const st = (session.state ?? {}) as { pending_followup?: string | null; current_story_id?: string | null; followup_at?: string | null };
  const text = st.pending_followup?.trim();
  if (!text || st.current_story_id !== story.id) return null;
  const created = new Date(story.created_at).getTime();
  if (!Number.isFinite(created) || now - created >= INTERVIEW_HOLD_MS) return null;
  if (!holdsStory(session, story, now)) return null;
  const since = st.followup_at ? new Date(st.followup_at).getTime() : created;
  const release = Math.min((Number.isFinite(since) ? since : created) + FOLLOWUP_IDLE_MS, created + INTERVIEW_HOLD_MS);
  return {
    text,
    sessionId: session.id,
    releaseAt: new Date(release).toISOString(),
    minutes: Math.max(1, Math.ceil((release - now + BUILD_MS) / 60_000)),
  };
}

export { waitTitle } from "./wait-text";
