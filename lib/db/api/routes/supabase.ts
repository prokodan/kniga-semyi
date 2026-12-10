import "server-only";
// А3б: прежние запросы ручек на supabase-js — перенесены из app/api/{stories/[id]/followup,chapter-status,ai/usage,voice/vertex-probe} БЕЗ изменений.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { FollowupSessionRow, FollowupStoryRow, ProbeClipRow, RoutesRepo, UsageInsert } from "./core";

export class SupabaseRoutesRepo implements RoutesRepo {
  constructor(private db: SupabaseClient) {}

  async followupStory(id: string) {
    const { data: story } = await this.db
      .from("stories")
      .select("id, family_id, session_id, question_id, created_at, status, parent_story_id")
      .eq("id", id)
      .maybeSingle();
    return (story as FollowupStoryRow | null) ?? null;
  }

  async followupSession(id: string) {
    const { data } = await this.db.from("sessions").select("id, ended_at, state").eq("id", id).maybeSingle();
    return (data as FollowupSessionRow | null) ?? null;
  }

  async firstStorytellerId(familyId: string) {
    const { data: st } = await this.db.from("storytellers").select("id").eq("family_id", familyId).order("created_at", { ascending: true }).limit(1).maybeSingle();
    return st ? (st as { id: string }).id : null;
  }

  async insertUsage(row: UsageInsert) {
    const { error } = await this.db.from("ai_usage").insert(row);
    return error ? error.message : null;
  }

  async probeClips(takes: readonly number[]) {
    const found = await this.db.from("voice_clips").select("hash, kind, take, audio, path, public, orig_path").eq("kind", "library").in("take", [...takes]);
    if (found.error) throw new Error(`voice_clips: ${found.error.message}`);
    return (found.data ?? []) as ProbeClipRow[];
  }

  async deleteClips(hashes: string[]) {
    const del = await this.db.from("voice_clips").delete().in("hash", hashes);
    if (del.error) throw new Error(`voice_clips: ${del.error.message}`);
  }

  async deleteVoiceSetting(key: string) {
    const setting = await this.db.from("voice_settings").delete().eq("key", key).select("key");
    if (setting.error) throw new Error(`voice_settings: ${setting.error.message}`);
    return (setting.data ?? []).length;
  }
}
