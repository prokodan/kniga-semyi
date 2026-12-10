import "server-only";
// А3б: запросы ручек на Kysely (docs/REPOSITORY.md §5). Тот же контракт, что SupabaseRoutesRepo (api.test.ts).
// id не uuid → null (как PostgREST: «не найдено»), иначе pg ответил бы ошибкой 22P02; ai_usage.cost_usd — numeric (запись числом ок).
import type { DbOrTx } from "../../sql/core";
import { isUuidId, type FollowupSessionRow, type FollowupStoryRow, type ProbeClipRow, type RoutesRepo, type UsageInsert } from "./core";

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

export class SqlRoutesRepo implements RoutesRepo {
  constructor(private db: DbOrTx) {}

  async followupStory(id: string) {
    if (!isUuidId(id)) return null;
    const row = await this.db
      .selectFrom("stories")
      .select(["id", "family_id", "session_id", "question_id", "created_at", "status", "parent_story_id"])
      .where("id", "=", id)
      .executeTakeFirst()
      .catch(() => undefined); // как у прежнего пути: сбой чтения = «истории нет»
    return (row as FollowupStoryRow | undefined) ?? null;
  }

  async followupSession(id: string) {
    if (!isUuidId(id)) return null;
    const row = await this.db.selectFrom("sessions").select(["id", "ended_at", "state"]).where("id", "=", id).executeTakeFirst().catch(() => undefined);
    return (row as FollowupSessionRow | undefined) ?? null;
  }

  async firstStorytellerId(familyId: string) {
    const row = await this.db
      .selectFrom("storytellers")
      .select("id")
      .where("family_id", "=", familyId)
      .orderBy("created_at", "asc")
      .limit(1)
      .executeTakeFirst()
      .catch(() => undefined);
    return row?.id ?? null;
  }

  async insertUsage(row: UsageInsert) {
    try {
      await this.db.insertInto("ai_usage").values(row as never).execute();
      return null;
    } catch (e) {
      return msg(e);
    }
  }

  async probeClips(takes: readonly number[]) {
    if (takes.length === 0) return [];
    try {
      const rows = await this.db
        .selectFrom("voice_clips")
        .select(["hash", "kind", "take", "audio", "path", "public", "orig_path"])
        .where("kind", "=", "library")
        .where("take", "in", [...takes])
        .execute();
      return rows as ProbeClipRow[];
    } catch (e) {
      throw new Error(`voice_clips: ${msg(e)}`);
    }
  }

  async deleteClips(hashes: string[]) {
    if (hashes.length === 0) return;
    try {
      await this.db.deleteFrom("voice_clips").where("hash", "in", hashes).execute();
    } catch (e) {
      throw new Error(`voice_clips: ${msg(e)}`);
    }
  }

  async deleteVoiceSetting(key: string) {
    try {
      return (await this.db.deleteFrom("voice_settings").where("key", "=", key).returning("key").execute()).length;
    } catch (e) {
      throw new Error(`voice_settings: ${msg(e)}`);
    }
  }
}
