// А3-3: PipelineOps в памяти — вторая сторона контрактного теста (память = Kysely на PGlite). Только тесты; в проде не используется.
import { HOURLY_WAITS } from "@/lib/pipeline/wait-mark";
import type { FamilyLangsRow, HealRow, KickRow, PipelineOps } from "./types";

export interface MemoryStoryRow extends KickRow {
  parent_story_id: string | null;
  updated_at: string;
  created_at: string;
  step_started_at: string | null;
}

const kickRow = ({ id, family_id, status, kick_attempts, error }: MemoryStoryRow): KickRow => ({ id, family_id, status, kick_attempts, error });

export class MemoryPipelineOps implements PipelineOps {
  stories = new Map<string, MemoryStoryRow>();
  usage: { story_id: string; status: string; error: string | null; created_at: string }[] = [];
  families = new Map<string, FamilyLangsRow>();

  private t = (s: string) => new Date(s).getTime();

  async stuckStories(q: { statuses: readonly string[]; before: string; limit: number }) {
    return [...this.stories.values()]
      .filter((s) => q.statuses.includes(s.status) && this.t(s.updated_at) < this.t(q.before) && !HOURLY_WAITS.includes(s.error ?? ""))
      .sort((a, b) => this.t(a.updated_at) - this.t(b.updated_at))
      .slice(0, q.limit)
      .map(kickRow);
  }
  async budgetWaiting(q: { statuses: readonly string[]; before: string; limit: number }) {
    return [...this.stories.values()]
      .filter((s) => HOURLY_WAITS.includes(s.error ?? "") && q.statuses.includes(s.status) && this.t(s.updated_at) < this.t(q.before))
      .sort((a, b) => this.t(a.updated_at) - this.t(b.updated_at))
      .slice(0, q.limit)
      .map(kickRow);
  }
  async lateFailedStories(q: { errorPrefix: string; retriedBefore: string; createdAfter: string; attemptsBelow: number; limit: number }) {
    return [...this.stories.values()]
      .filter(
        (s) =>
          s.status === "failed" &&
          (s.error ?? "").startsWith(q.errorPrefix) &&
          s.parent_story_id === null &&
          this.t(s.updated_at) < this.t(q.retriedBefore) &&
          this.t(s.created_at) > this.t(q.createdAfter) &&
          s.kick_attempts < q.attemptsBelow,
      )
      .sort((a, b) => this.t(a.updated_at) - this.t(b.updated_at))
      .slice(0, q.limit)
      .map(kickRow);
  }
  async lastAiFailure(storyId: string) {
    const rows = this.usage.filter((u) => u.story_id === storyId && u.status !== "ok" && u.status !== "cache_hit").sort((a, b) => this.t(b.created_at) - this.t(a.created_at));
    return rows[0] ? { status: rows[0].status, error: rows[0].error } : null;
  }
  async failStory(id: string, fromStatus: string, error: string) {
    const s = this.stories.get(id);
    if (s && s.status === fromStatus) Object.assign(s, { status: "failed", error, step_started_at: null });
  }
  async claimAttempt(id: string, from: number, to: number) {
    const s = this.stories.get(id);
    if (!s || s.kick_attempts !== from) return false;
    s.kick_attempts = to;
    return true;
  }
  async setAttempts(id: string, tries: number) {
    const s = this.stories.get(id);
    if (s) s.kick_attempts = tries;
  }
  async healCandidates(q: { familyId: string; statuses: readonly string[]; before: string; limit: number }) {
    return [...this.stories.values()]
      .filter((s) => s.family_id === q.familyId && q.statuses.includes(s.status) && this.t(s.updated_at) < this.t(q.before))
      .sort((a, b) => this.t(a.updated_at) - this.t(b.updated_at))
      .slice(0, q.limit)
      .map(({ id, status, updated_at, step_started_at }) => ({ id, status, updated_at, step_started_at }) as HealRow);
  }
  async familyLangs(familyId: string) {
    return this.families.get(familyId) ?? null;
  }
}
