import "server-only";
// А3б: прежний адаптер FamilyStore на supabase-js — перенесён из lib/db/access.ts БЕЗ изменений (docs/REPOSITORY.md §5 п. 2).
// Путь Kysely — ./sql.ts; выбор — ./index.ts.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Family, Story, Storyteller } from "@/lib/types";
import { DEFAULT_DATA_REGION, defaultRegionFor, defaultsMap } from "@/lib/regions";
import { BUCKETS, routedRegion } from "../index";
import { readRegionDefaults } from "../regions";
import { getObjectStore } from "../storage";
import { ensureFamilyKeyOnCreate } from "../keys/server";
import { newToken } from "../token-core";
import { tokenConfig, tokenService } from "../tokens";
import { isTokenShape, langsToWrite, packsToWrite, type FamilyStore, type NewFamily, type NewStory, type StorySummary } from "./types";

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "нет данных"}`);
}

export class SupabaseFamilyStore implements FamilyStore {
  readonly persistent = true;
  constructor(private db: SupabaseClient) {}

  async createFamily(input: NewFamily) {
    // А1б: режим хэша — в families открытый токен не пишем (null), хэш — в family_tokens; токен вернётся вызывающему один раз
    const token = input.repeat?.token ?? newToken();
    const hashed = Boolean(tokenConfig().pepper);
    // А2г: регион данных новой семьи — region_defaults по стране рассказчика (нет таблицы / страны — eu). Пишем только
    // не-eu: eu — default колонки, а до миграции колонки нет (запись упала бы). Без флага: маршрутизация — regions_v1.
    // А2г-2: регион данных = где физически лягут строки (routedRegion): без regions_v1 — всегда eu, иначе data_region
    // разошёлся бы с базой (семья «kz1» в базе eu)
    const dataRegion = routedRegion(defaultRegionFor(input.region, defaultsMap(await readRegionDefaults(this.db))));
    const { data: family, error } = await this.db
      .from("families")
      .insert({
        ...(input.repeat ? { id: input.repeat.id } : {}),
        access_token: hashed ? null : token,
        name: input.name,
        gift_date: input.gift_date,
        contact: input.contact,
        source: "family",
        // А5: традиции пишем всегда (без выбора — общие); языки книги без выбора — умолчание базы
        culture_packs: packsToWrite(input),
        ...langsToWrite(input).family,
        // приглашение команды: флаги v2 (колонка #223); без приглашения не пишем — умолчание базы
        ...(input.labs?.length ? { labs: input.labs } : {}),
        // Чат 2C-1 (флаг family_region): страна рассказчика; без флага не пишем — колонки может ещё не быть
        ...(input.region ? { region: input.region } : {}),
        ...(dataRegion !== DEFAULT_DATA_REGION ? { data_region: dataRegion } : {}),
      })
      .select("*")
      .single();
    if (error || !family) fail("создание семьи", error);
    if (hashed) {
      try {
        await tokenService(this.db).register(family.id, token); // таблицы ещё нет — запишет в families, как раньше
      } catch (e) {
        await this.db.from("families").delete().eq("id", family.id); // семья без ссылки никому не нужна
        throw e;
      }
    }

    const { data: st, error: stError } = await this.db
      .from("storytellers")
      .insert({ family_id: family.id, ...input.storyteller, ...langsToWrite(input).storyteller })
      .select("*")
      .single();
    if (stError || !st) {
      await this.db.from("families").delete().eq("id", family.id); // не оставляем семью без рассказчика
      fail("создание рассказчика", stError);
    }

    // А4-2 (#1020): ключ семьи — сразу при создании (флаг files_enc и ключи региона; иначе — лениво при первой записи)
    await ensureFamilyKeyOnCreate(family.id, dataRegion);

    let storyteller = st as Storyteller;
    if (input.photo) {
      const path = `${family.id}/${storyteller.id}.jpg`;
      const uploaded = await getObjectStore(this.db)
        .put(BUCKETS.photos, path, input.photo.bytes, { contentType: input.photo.contentType, upsert: true })
        .then(() => true, (e: unknown) => {
          console.error("[access] фото не загрузилось:", e instanceof Error ? e.message : e); // фото не критично — семья создана
          return false;
        });
      if (uploaded) {
        const { data, error: e } = await this.db.from("storytellers").update({ photo_url: path }).eq("id", storyteller.id).select("*").single();
        if (!e && data) storyteller = data as Storyteller;
      }
    }
    return { family: { ...(family as Family), access_token: token }, storyteller };
  }

  async getFamilyByToken(token: string) {
    if (!isTokenShape(token)) return null;
    const hit = await tokenService(this.db).resolve(token);
    if (!hit || !("familyId" in hit)) return null;
    const view = await this.getFamilyById(hit.familyId);
    return view ? { ...view, family: { ...view.family, access_token: token } } : null;
  }

  async getFamilyById(familyId: string) {
    if (!/^[0-9a-f-]{36}$/i.test(familyId)) return null;
    const { data: family, error } = await this.db.from("families").select("*").eq("id", familyId).maybeSingle();
    if (error) fail("поиск семьи", error);
    if (!family) return null;
    const [st, stories] = await Promise.all([
      this.db.from("storytellers").select("*").eq("family_id", family.id).order("created_at", { ascending: true }),
      this.db
        .from("stories")
        .select("id, storyteller_id, question_id, block, status, parent_story_id, created_at, title")
        .eq("family_id", family.id)
        .neq("status", "skipped") // ответ-отказ — не глава и не прогресс
        .order("created_at", { ascending: true }),
    ]);
    if (st.error) fail("рассказчики семьи", st.error);
    if (stories.error) fail("истории семьи", stories.error);
    const storytellers = (st.data ?? []) as Storyteller[];
    // открытый токен из базы наружу не отдаём: по id ссылку строит serviceLinkToken
    return { family: { ...(family as Family), access_token: "" }, storytellers, storyteller: storytellers[0] ?? null, stories: (stories.data ?? []) as StorySummary[] };
  }

  async signAudioUpload(path: string) {
    try {
      return { signedUrl: (await getObjectStore(this.db).signPut(BUCKETS.audio, path)).url };
    } catch (e) {
      return fail("ссылка на загрузку", { message: e instanceof Error ? e.message : String(e) });
    }
  }

  async photoUrl(path: string) {
    return getObjectStore(this.db).signGet(BUCKETS.photos, path, 60 * 60).catch(() => null);
  }

  async saveConsent(storytellerId: string, audioPath: string) {
    const { data, error } = await this.db
      .from("storytellers")
      .update({ consent_audio_url: audioPath, consent_at: new Date().toISOString() })
      .eq("id", storytellerId)
      .select("*")
      .single();
    if (error || !data) fail("сохранение согласия", error);
    return data as Storyteller;
  }

  async createStory(familyId: string, input: NewStory) {
    const { data, error } = await this.db
      .from("stories")
      .insert({
        family_id: familyId,
        storyteller_id: input.storyteller_id,
        session_id: input.session_id,
        parent_story_id: input.parent_story_id,
        question_id: input.question_id,
        block: input.block,
        audio_url: input.audio_path,
        duration_sec: input.duration_sec,
        status: "uploaded",
      })
      .select("*")
      .single();
    if (error || !data) fail("создание истории", error);
    return data as Story;
  }

  async storyByAudio(familyId: string, storytellerId: string, audioPath: string): Promise<Pick<Story, "id" | "status"> | null> {
    const { data, error } = await this.db
      .from("stories")
      .select("id, status")
      .eq("family_id", familyId)
      .eq("storyteller_id", storytellerId)
      .eq("audio_url", audioPath)
      .neq("status", "failed")
      .order("created_at")
      .limit(1)
      .maybeSingle();
    if (error) fail("поиск рассказа по записи", error);
    return data ? (data as Pick<Story, "id" | "status">) : null;
  }
}

/** id и labs семьи (озвучка, статус главы, уточнения) — без историй и рассказчиков. Перенесено из access.ts без изменений. */
export async function supabaseFamilyRef(db: SupabaseClient, familyId: string): Promise<{ id: string; labs: string[] | null } | null> {
  const { data, error } = await db.from("families").select("id, labs").eq("id", familyId).maybeSingle();
  if (error) fail("поиск семьи", error);
  return data ? { id: String((data as { id: string }).id), labs: ((data as { labs?: string[] | null }).labs as string[] | null) ?? null } : null;
}

/** Есть ли семья и демо ли она (имя и токен не читаем). Перенесено из access-log.ts без изменений. */
export async function supabaseFamilyDemoFlag(db: SupabaseClient, id: string): Promise<{ isDemo: boolean } | null> {
  const { data, error } = await db.from("families").select("id, is_demo").eq("id", id).maybeSingle();
  if (error) throw new Error("families");
  return data ? { isDemo: Boolean((data as { is_demo: boolean | null }).is_demo) } : null;
}

/** access_log: строка журнала. Перенесено из access-log.ts без изменений. */
export async function supabaseAppendAccessLog(db: SupabaseClient, row: Record<string, unknown>): Promise<void> {
  const { error } = await db.from("access_log").insert(row);
  if (error) {
    console.error("[access_log] запись:", error.code ?? "", error.message.slice(0, 120));
    throw new Error("access_log");
  }
}

/** Т12 (А5-2, шум журнала): есть ли строка `read` этого сотрудника по этой семье и разделу с момента since. */
export async function supabaseRecentRead(db: SupabaseClient, k: { actor_id: string; family_id: string; resource: string }, since: string): Promise<boolean> {
  const { data, error } = await db
    .from("access_log")
    .select("id")
    .eq("family_id", k.family_id)
    .gte("at", since)
    .eq("action", "read")
    .eq("actor_id", k.actor_id)
    .eq("resource", k.resource)
    .limit(1);
  if (error) throw new Error("access_log");
  return (data ?? []).length > 0;
}

/** А5-2 (#1120): действие и семья строк журнала с момента since (для суточной сводки бота; без ролей, причин и сотрудников). */
export async function supabaseAccessRowsSince(db: SupabaseClient, since: string, limit: number): Promise<{ action: string; family_id: string | null }[]> {
  const { data, error } = await db.from("access_log").select("action, family_id").gte("at", since).order("at", { ascending: false }).limit(limit);
  if (error) throw new Error("access_log");
  return (data ?? []) as { action: string; family_id: string | null }[];
}
