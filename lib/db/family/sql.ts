import "server-only";
// А3б: FamilyStore на Kysely + pg (docs/REPOSITORY.md §5). Тот же контракт, что MemoryFamilyStore и SupabaseFamilyStore —
// контрактный тест lib/db/family/family.test.ts (память = Kysely на PGlite). Отличия от supabase-js (§3): время приходит
// как «…123Z», stories.duration_sec — numeric (строка → Number), нет строки → undefined (→ null), ошибки — «<что>: <текст>».
// Колонки перечислены явно (§2 п. 7): открытый families.access_token не читается вообще — ссылку строят по хэшу.
import type { Family, Story, Storyteller } from "@/lib/types";
import { DEFAULT_DATA_REGION, defaultRegionFor, defaultsMap, type RegionDefaultRow } from "@/lib/regions";
import { BUCKETS, routedRegion } from "../index";
import { withTx, type DbOrTx } from "../sql/core";
import { objectStore } from "../storage/server";
import { ensureFamilyKeyOnCreate } from "../keys/server";
import { newToken } from "../token-core";
import { tokenConfig, TokenService } from "../tokens";
import { SqlTokenRows } from "./tokens-sql";
import { isTokenShape, langsToWrite, packsToWrite, type FamilyStore, type NewFamily, type NewStory, type StorySummary } from "./types";

/** А2г: region_defaults (страна → регион); таблицы нет / ошибка — null (тогда eu), как readRegionDefaults на supabase-js. */
export async function sqlRegionDefaults(db: DbOrTx): Promise<RegionDefaultRow[] | null> {
  try {
    return (await db.selectFrom("region_defaults").select(["country", "region_id"]).orderBy("country").execute()) as RegionDefaultRow[];
  } catch {
    return null;
  }
}

export const FAMILY_COLS = [
  "id",
  "name",
  "gift_date",
  "source",
  "contact",
  "archive_consent",
  "is_demo",
  "created_at",
  "updated_at",
  "labs",
  "book_langs",
  "culture_packs",
  "welcome_autoplayed_at",
  "welcome_done_at",
  "region",
  "data_region",
] as const;

const STORYTELLER_COLS = [
  "id",
  "family_id",
  "name",
  "name_ko",
  "birth_year",
  "death_year",
  "birth_place",
  "photo_url",
  "consent_audio_url",
  "consent_at",
  "created_at",
  "updated_at",
  "spoken_langs",
  "entity_id",
  "gender",
] as const;

/** Все колонки Story (тип домена) — INSERT … RETURNING новой истории; содержимое не читается больше, чем отдавал select("*"). */
const STORY_COLS = [
  "id",
  "family_id",
  "storyteller_id",
  "session_id",
  "parent_story_id",
  "question_id",
  "block",
  "audio_url",
  "duration_sec",
  "transcript",
  "text_ru",
  "text_ko",
  "title",
  "title_ko",
  "quote",
  "quote_ko",
  "facts",
  "followups",
  "status",
  "error",
  "sort_order",
  "kick_attempts",
  "deferred_followup",
  "step_started_at",
  "addition_pending",
  "question_text",
  "touched",
  "fragments",
  "audio_parts",
  "transcript_live",
  "asr_unsure",
  "created_at",
  "updated_at",
] as const;

const SUMMARY_COLS = ["id", "storyteller_id", "question_id", "block", "status", "parent_story_id", "created_at", "title"] as const;

function fail(what: string, e: unknown): never {
  throw new Error(`${what}: ${e instanceof Error ? e.message : "нет данных"}`);
}

/** Именованный шаг: ошибка базы → «<что>: <текст>», как у supabase-js-пути. */
async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    return fail(what, e);
  }
}

const toFamily = (row: Record<string, unknown>, accessToken: string): Family => ({ ...(row as unknown as Family), access_token: accessToken });
const toStoryteller = (row: unknown): Storyteller => row as Storyteller;
/** numeric приходит строкой (§3): длительность — число, как отдавал PostgREST. */
const toStory = (row: { duration_sec: string | number | null }): Story =>
  ({ ...row, duration_sec: row.duration_sec == null ? null : Number(row.duration_sec) }) as unknown as Story;

/** Строки новой семьи до фото: то, что пишется транзакцией. */
export interface InsertedFamily {
  family: Family;
  storyteller: Storyteller;
  dataRegion: string;
}

/**
 * А2г: регион данных — по стране рассказчика; пишем только не-eu (eu — default колонки). Зовите ДО транзакции: «таблицы нет»
 * (42P01) внутри неё оборвало бы всю транзакцию.
 * А2г-2: регион данных = где физически лягут строки (routedRegion): без regions_v1 — всегда eu, иначе data_region разошёлся бы с
 * базой (семья «kz1» в базе eu).
 */
export async function familyDataRegion(db: DbOrTx, input: Pick<NewFamily, "region">): Promise<string> {
  return routedRegion(defaultRegionFor(input.region, defaultsMap(await sqlRegionDefaults(db))));
}

/**
 * Строки семьи и рассказчика — в чужой транзакции (Ц1: книга центра создаётся вместе со строкой org_books). source — «kiosk» только у
 * новых книг АКНЦ. А1б: режим хэша — в families открытый токен не пишем (null), хэш — в family_tokens; токен вернётся один раз.
 */
export async function insertFamily(
  tx: DbOrTx,
  input: NewFamily,
  o: { token: string; dataRegion: string; source?: Family["source"]; archiveConsent?: boolean },
): Promise<InsertedFamily> {
  const hashed = Boolean(tokenConfig().pepper);
  const family = await step("создание семьи", () =>
    tx
      .insertInto("families")
      .values({
        ...(input.repeat ? { id: input.repeat.id } : {}),
        access_token: hashed ? null : o.token,
        name: input.name,
        gift_date: input.gift_date,
        contact: input.contact,
        source: o.source ?? "family",
        ...(o.archiveConsent ? { archive_consent: true } : {}),
        culture_packs: packsToWrite(input),
        ...langsToWrite(input).family,
        ...(input.labs?.length ? { labs: input.labs } : {}),
        ...(input.region ? { region: input.region } : {}),
        ...(o.dataRegion !== DEFAULT_DATA_REGION ? { data_region: o.dataRegion } : {}),
      })
      .returning(FAMILY_COLS)
      .executeTakeFirstOrThrow(),
  );
  const st = await step("создание рассказчика", () =>
    tx
      .insertInto("storytellers")
      .values({
        family_id: family.id,
        name: input.storyteller.name,
        name_ko: input.storyteller.name_ko,
        birth_year: input.storyteller.birth_year,
        birth_place: input.storyteller.birth_place,
        ...(input.storyteller.gender !== undefined ? { gender: input.storyteller.gender } : {}),
        ...langsToWrite(input).storyteller,
      })
      .returning(STORYTELLER_COLS)
      .executeTakeFirstOrThrow(),
  );
  return { family: toFamily(family, o.token), storyteller: toStoryteller(st), dataRegion: o.dataRegion };
}

/** После транзакции: ключ семьи и фото рассказчика. Ни то ни другое создание не отменяет. */
export async function finishFamily(db: DbOrTx, made: InsertedFamily, input: Pick<NewFamily, "photo">): Promise<{ family: Family; storyteller: Storyteller }> {
  // А4-2 (#1020): ключ семьи — сразу при создании (флаг files_enc и ключи региона; иначе — лениво при первой записи)
  await ensureFamilyKeyOnCreate(made.family.id, made.dataRegion);
  let { storyteller } = made;
  if (input.photo) {
    const path = `${made.family.id}/${storyteller.id}.jpg`;
    const uploaded = await objectStore()
      .put(BUCKETS.photos, path, input.photo.bytes, { contentType: input.photo.contentType, upsert: true })
      .then(() => true, (e: unknown) => {
        console.error("[access] фото не загрузилось:", e instanceof Error ? e.message : e); // фото не критично — семья создана
        return false;
      });
    if (uploaded) {
      const upd = await db
        .updateTable("storytellers")
        .set({ photo_url: path })
        .where("id", "=", storyteller.id)
        .returning(STORYTELLER_COLS)
        .executeTakeFirst()
        .catch(() => undefined);
      if (upd) storyteller = toStoryteller(upd);
    }
  }
  return { family: made.family, storyteller };
}

export class SqlFamilyStore implements FamilyStore {
  readonly persistent = true;
  private tokens: TokenService;
  constructor(private db: DbOrTx) {
    this.tokens = new TokenService(new SqlTokenRows(db), tokenConfig());
  }

  async createFamily(input: NewFamily) {
    const dataRegion = await familyDataRegion(this.db, input);
    const token = input.repeat?.token ?? newToken();
    const hashed = Boolean(tokenConfig().pepper);
    // Семья и рассказчик — одной транзакцией: сбой рассказчика откатывает и семью (раньше — удаление «руками»).
    const created = await withTx(this.db, (tx) => insertFamily(tx, input, { token, dataRegion }));
    if (hashed) {
      try {
        // вне транзакции: «таблицы family_tokens ещё нет» (42P01) внутри неё оборвало бы всю транзакцию — работаем по-старому
        await this.tokens.register(created.family.id, token);
      } catch (e) {
        await this.db.deleteFrom("families").where("id", "=", created.family.id).execute(); // семья без ссылки никому не нужна
        throw e;
      }
    }
    return finishFamily(this.db, created, input);
  }

  async getFamilyByToken(token: string) {
    if (!isTokenShape(token)) return null;
    const hit = await this.tokens.resolve(token);
    if (!hit || !("familyId" in hit)) return null;
    const view = await this.getFamilyById(hit.familyId);
    return view ? { ...view, family: { ...view.family, access_token: token } } : null;
  }

  async getFamilyById(familyId: string) {
    if (!/^[0-9a-f-]{36}$/i.test(familyId)) return null;
    const family = await step("поиск семьи", () => this.db.selectFrom("families").select(FAMILY_COLS).where("id", "=", familyId).executeTakeFirst());
    if (!family) return null;
    const [st, stories] = await Promise.all([
      step("рассказчики семьи", () => this.db.selectFrom("storytellers").select(STORYTELLER_COLS).where("family_id", "=", family.id).orderBy("created_at", "asc").execute()),
      step("истории семьи", () =>
        this.db
          .selectFrom("stories")
          .select(SUMMARY_COLS)
          .where("family_id", "=", family.id)
          .where("status", "!=", "skipped") // ответ-отказ — не глава и не прогресс
          .orderBy("created_at", "asc")
          .execute(),
      ),
    ]);
    const storytellers = st.map(toStoryteller);
    // открытый токен из базы наружу не отдаём: по id ссылку строит serviceLinkToken
    return { family: toFamily(family, ""), storytellers, storyteller: storytellers[0] ?? null, stories: stories as StorySummary[] };
  }

  async signAudioUpload(path: string) {
    try {
      return { signedUrl: (await objectStore().signPut(BUCKETS.audio, path)).url };
    } catch (e) {
      return fail("ссылка на загрузку", e);
    }
  }

  async photoUrl(path: string) {
    return objectStore().signGet(BUCKETS.photos, path, 60 * 60).catch(() => null);
  }

  async saveConsent(storytellerId: string, audioPath: string) {
    const row = await step("сохранение согласия", () =>
      this.db
        .updateTable("storytellers")
        .set({ consent_audio_url: audioPath, consent_at: new Date().toISOString() })
        .where("id", "=", storytellerId)
        .returning(STORYTELLER_COLS)
        .executeTakeFirst(),
    );
    if (!row) fail("сохранение согласия", null);
    return toStoryteller(row);
  }

  async createStory(familyId: string, input: NewStory) {
    const row = await step("создание истории", () =>
      this.db
        .insertInto("stories")
        .values({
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
        .returning(STORY_COLS)
        .executeTakeFirstOrThrow(),
    );
    return toStory(row);
  }

  async storyByAudio(familyId: string, storytellerId: string, audioPath: string): Promise<Pick<Story, "id" | "status"> | null> {
    const row = await step("поиск рассказа по записи", () =>
      this.db
        .selectFrom("stories")
        .select(["id", "status"])
        .where("family_id", "=", familyId)
        .where("storyteller_id", "=", storytellerId)
        .where("audio_url", "=", audioPath)
        .where("status", "!=", "failed")
        .orderBy("created_at")
        .limit(1)
        .executeTakeFirst(),
    );
    return row ? { id: row.id, status: row.status as Story["status"] } : null;
  }
}

/** id и labs семьи (озвучка, статус главы, уточнения) — без историй и рассказчиков. */
export async function sqlFamilyRef(db: DbOrTx, familyId: string): Promise<{ id: string; labs: string[] | null } | null> {
  const row = await step("поиск семьи", () => db.selectFrom("families").select(["id", "labs"]).where("id", "=", familyId).executeTakeFirst());
  return row ? { id: row.id, labs: row.labs ?? null } : null;
}

/** Есть ли семья и демо ли она (имя и токен не читаем). */
export async function sqlFamilyDemoFlag(db: DbOrTx, id: string): Promise<{ isDemo: boolean } | null> {
  let row;
  try {
    row = await db.selectFrom("families").select(["id", "is_demo"]).where("id", "=", id).executeTakeFirst();
  } catch {
    throw new Error("families");
  }
  return row ? { isDemo: Boolean(row.is_demo) } : null;
}

/** Строка access_log (журнал только дополняется). Ошибка — исключение «access_log» (вызывающий не открывает данные), текст без данных семьи. */
export async function sqlAppendAccessLog(db: DbOrTx, row: Record<string, unknown>): Promise<void> {
  try {
    await db.insertInto("access_log").values(row as never).execute();
  } catch (e) {
    const err = e as { code?: string; message?: string };
    console.error("[access_log] запись:", err.code ?? "", (err.message ?? "").slice(0, 120));
    throw new Error("access_log");
  }
}

/** Т12 (А5-2, шум журнала): есть ли строка `read` этого сотрудника по этой семье и разделу с момента since (индекс family_id, at). */
export async function sqlRecentRead(db: DbOrTx, k: { actor_id: string; family_id: string; resource: string }, since: string): Promise<boolean> {
  try {
    const r = await db
      .selectFrom("access_log")
      .select("id")
      .where("family_id", "=", k.family_id)
      .where("at", ">=", since)
      .where("action", "=", "read")
      .where("actor_id", "=", k.actor_id)
      .where("resource", "=", k.resource)
      .limit(1)
      .executeTakeFirst();
    return Boolean(r);
  } catch {
    throw new Error("access_log");
  }
}

/** А5-2 (#1120): действие и семья строк журнала с момента since (для суточной сводки бота; без ролей, причин и сотрудников). */
export async function sqlAccessRowsSince(db: DbOrTx, since: string, limit: number): Promise<{ action: string; family_id: string | null }[]> {
  try {
    return await db.selectFrom("access_log").select(["action", "family_id"]).where("at", ">=", since).orderBy("at", "desc").limit(limit).execute();
  } catch {
    throw new Error("access_log");
  }
}
