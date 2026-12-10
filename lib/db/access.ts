import "server-only";
// Доступ семьи по ссылке с токеном (I1, согласовано с Z6). Только сервер.
// SupabaseFamilyStore — прод (service-ключ), MemoryFamilyStore — тесты и локальный запуск без базы
// (тогда аудио и фото не грузятся в Storage, а путь просто записывается в строку).
import { randomBytes, randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookLang, Family, LifeBlock, SpokenLang, Story, Storyteller } from "@/lib/types";
import { LIFE_BLOCKS } from "@/lib/types";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { BUCKETS, getDbOrNull } from "./index";
import { getObjectStore } from "./storage";
import { DEFAULT_DATA_REGION, defaultRegionFor, defaultsMap } from "@/lib/regions";
import { readRegionDefaults } from "./regions";
import { newToken } from "./token-core";
import { tokenConfig, tokenService } from "./tokens";

/** Токен ссылки семьи: 64 hex (два uuid без дефисов, как default в миграции). */
const TOKEN_RE = /^[a-f0-9]{32,128}$/i;
export function isTokenShape(token: string): boolean {
  return TOKEN_RE.test(token);
}

export type StorySummary = Pick<Story, "id" | "storyteller_id" | "question_id" | "block" | "status" | "parent_story_id" | "created_at"> &
  Partial<Pick<Story, "title">>;

export interface FamilyView {
  family: Family;
  storytellers: Storyteller[];
  /** Рассказчик по умолчанию — первый добавленный */
  storyteller: Storyteller | null;
  stories: StorySummary[];
}

export interface NewFamily {
  name: string;
  gift_date: string | null;
  contact: string | null;
  /** #415: gender — поле «Укажите пол рассказчика» на /start (флаг storyteller_gender); нет — колонку не пишем */
  storyteller: { name: string; name_ko: string | null; birth_year: number | null; birth_place: string | null; gender?: "f" | "m" | null };
  photo: { bytes: Uint8Array; contentType: string } | null;
  /**
   * #233 (флаг culture_packs): выбор на /start — культурные пакеты, язык рассказа, языки книги.
   * Нет — умолчания базы (general + koryo, ru + корё мар, ru,ko) = сегодняшний продукт.
   */
  langs?: { culture_packs: string[]; spoken_langs: SpokenLang[]; book_langs: BookLang[] };
  /** Приглашение команды (`/start?invite=`, решение Данила 01.12): флаги v2 семье сразу → `families.labs`. Пусто — не пишем. */
  labs?: string[];
  /** Чат 2C-1 (флаг family_region): страна рассказчика (lib/family-region.ts). Нет — колонку не пишем (до миграции база без неё). */
  region?: string;
}

export type AudioKind = "story" | "consent";

export interface NewStory {
  storyteller_id: string;
  audio_path: string;
  question_id: string | null;
  block: LifeBlock | null;
  duration_sec: number | null;
  session_id: string | null;
  /** Голосовой ответ на уточнение агента: основная история вопроса (I2 только расшифрует) */
  parent_story_id: string | null;
}

export class AccessError extends Error {
  constructor(
    readonly code: "bad_request" | "forbidden" | "not_found" | "consent_required",
    message: string,
  ) {
    super(message);
    this.name = "AccessError";
  }
}

export interface FamilyStore {
  /** true — настоящая база и Storage; false — память процесса */
  readonly persistent: boolean;
  /** family.access_token в ответе — токен новой ссылки (А1б: в базе только его хэш); показать один раз. */
  createFamily(input: NewFamily): Promise<{ family: Family; storyteller: Storyteller }>;
  /** family.access_token в ответе — токен из ссылки (тот, что передали), а не колонка базы. */
  getFamilyByToken(token: string): Promise<FamilyView | null>;
  /** Семья по id без токена (киоск, центр, сборщик). family.access_token в ответе — пустая строка: ссылку строит serviceLinkToken. */
  getFamilyById(familyId: string): Promise<FamilyView | null>;
  /** Подписанная ссылка на загрузку в bucket audio. signedUrl = null — загрузка не нужна (память). */
  signAudioUpload(path: string): Promise<{ signedUrl: string | null }>;
  /** Временная ссылка на чтение фото рассказчика */
  photoUrl(path: string): Promise<string | null>;
  saveConsent(storytellerId: string, audioPath: string): Promise<Storyteller>;
  createStory(familyId: string, input: NewStory): Promise<Story>;
}

// ---------------- общие правила ----------------

const AUDIO_EXT: Record<string, string> = {
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/m4a": "m4a",
  "audio/aac": "aac",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/3gpp": "3gp",
  "video/mp4": "m4a", // часть Android-диктофонов отдаёт так
  "video/webm": "webm",
};

/** Базовый mime без параметров: "audio/webm;codecs=opus" → "audio/webm" */
export function baseMime(mime: string): string {
  return (mime.split(";")[0] ?? "").trim().toLowerCase();
}

export function audioExt(mime: string): string | null {
  return AUDIO_EXT[baseMime(mime)] ?? null;
}

/** Путь в bucket audio: <familyId>/<storytellerId>/<kind>-<uuid>.<ext> */
export function audioPath(familyId: string, storytellerId: string, kind: AudioKind, mime: string): string {
  const ext = audioExt(mime);
  if (!ext) throw new AccessError("bad_request", "Этот формат аудио не подходит. Подойдут m4a, mp3, webm, ogg, wav.");
  return `${familyId}/${storytellerId}/${kind}-${randomUUID()}.${ext}`;
}

/** Путь принадлежит семье и рассказчику и выглядит как наш (без «..» и чужих папок). */
export function isOwnAudioPath(path: string, familyId: string, storytellerId: string, kind?: AudioKind): boolean {
  const re = /^[A-Za-z0-9-]+\/[A-Za-z0-9-]+\/(story|consent)-[A-Za-z0-9-]+\.[a-z0-9]{2,5}$/;
  if (!re.test(path)) return false;
  if (!path.startsWith(`${familyId}/${storytellerId}/`)) return false;
  return kind ? path.split("/")[2]!.startsWith(`${kind}-`) : true;
}

export function findStoryteller(view: FamilyView, storytellerId: string): Storyteller {
  const st = view.storytellers.find((s) => s.id === storytellerId);
  if (!st) throw new AccessError("forbidden", "Рассказчик не из этой семьи");
  return st;
}

/** Прогресс «3 из 8»: блоки, где у рассказчика есть хотя бы один рассказ. Статус конвейера не важен:
 *  запись сохранена, упавший шаг I2 перезапускается. Ответы на уточнения — часть основной истории. */
export function blockProgress(stories: StorySummary[], storytellerId?: string) {
  const covered = new Set<LifeBlock>();
  let count = 0;
  for (const s of stories) {
    if (s.parent_story_id) continue;
    if (storytellerId && s.storyteller_id !== storytellerId) continue;
    count += 1;
    if (s.block && (LIFE_BLOCKS as readonly string[]).includes(s.block)) covered.add(s.block);
  }
  return { covered: LIFE_BLOCKS.filter((b) => covered.has(b)), done: covered.size, total: LIFE_BLOCKS.length, stories: count };
}

// ---------------- Memory ----------------

export class MemoryFamilyStore implements FamilyStore {
  readonly persistent = false;
  families = new Map<string, Family>();
  storytellers = new Map<string, Storyteller>();

  /** stories — общая карта с интервью-агентом и конвейером в локальном режиме */
  constructor(readonly stories: Map<string, Story> = new Map()) {}

  async createFamily(input: NewFamily) {
    const now = new Date().toISOString();
    const family: Family = {
      id: randomUUID(),
      name: input.name,
      access_token: randomBytes(32).toString("hex"),
      gift_date: input.gift_date,
      source: "family",
      contact: input.contact,
      archive_consent: false,
      is_demo: false,
      ...(input.langs ? { culture_packs: [...input.langs.culture_packs], book_langs: [...input.langs.book_langs] } : {}),
      ...(input.labs?.length ? { labs: [...input.labs] } : {}),
      ...(input.region ? { region: input.region } : {}),
      // А2г: регион данных — по стране; в памяти таблицы region_defaults нет, поэтому всегда регион по умолчанию
      data_region: defaultRegionFor(input.region, defaultsMap(null)),
      created_at: now,
      updated_at: now,
    };
    const id = randomUUID();
    const storyteller: Storyteller = {
      id,
      family_id: family.id,
      ...input.storyteller,
      death_year: null,
      photo_url: input.photo ? `${family.id}/${id}.jpg` : null,
      consent_audio_url: null,
      consent_at: null,
      ...(input.langs ? { spoken_langs: [...input.langs.spoken_langs] } : {}),
      created_at: now,
      updated_at: now,
    };
    this.families.set(family.id, family);
    this.storytellers.set(storyteller.id, storyteller);
    return { family: structuredClone(family), storyteller: structuredClone(storyteller) };
  }

  async getFamilyByToken(token: string) {
    if (!isTokenShape(token)) return null;
    const family = [...this.families.values()].find((f) => f.access_token === token);
    return family ? this.view(family) : null;
  }

  async getFamilyById(familyId: string) {
    const family = this.families.get(familyId);
    return family ? this.view(family) : null;
  }

  private view(family: Family): FamilyView {
    const storytellers = [...this.storytellers.values()]
      .filter((s) => s.family_id === family.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    const stories = [...this.stories.values()]
      .filter((s) => s.family_id === family.id && s.status !== "skipped") // ответ-отказ — не глава
      .map(({ id, storyteller_id, question_id, block, status, parent_story_id, created_at, title }) => ({ id, storyteller_id, question_id, block, status, parent_story_id, created_at, title }));
    return structuredClone({ family, storytellers, storyteller: storytellers[0] ?? null, stories });
  }

  async signAudioUpload() {
    return { signedUrl: null };
  }

  async photoUrl() {
    return null;
  }

  async saveConsent(storytellerId: string, audioPath: string) {
    const st = this.storytellers.get(storytellerId);
    if (!st) throw new AccessError("not_found", "Рассказчик не найден");
    st.consent_audio_url = audioPath;
    st.consent_at = new Date().toISOString();
    return structuredClone(st);
  }

  async createStory(familyId: string, input: NewStory) {
    const now = new Date().toISOString();
    const story: Story = {
      id: randomUUID(),
      family_id: familyId,
      storyteller_id: input.storyteller_id,
      session_id: input.session_id,
      parent_story_id: input.parent_story_id,
      question_id: input.question_id,
      block: input.block,
      audio_url: input.audio_path,
      duration_sec: input.duration_sec,
      transcript: null,
      text_ru: null,
      text_ko: null,
      title: null,
      title_ko: null,
      quote: null,
      quote_ko: null,
      facts: [],
      followups: [],
      status: "uploaded",
      error: null,
      sort_order: null,
      created_at: now,
      updated_at: now,
    };
    this.stories.set(story.id, story);
    return structuredClone(story);
  }
}

// ---------------- Supabase ----------------

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "нет данных"}`);
}

export class SupabaseFamilyStore implements FamilyStore {
  readonly persistent = true;
  constructor(private db: SupabaseClient) {}

  async createFamily(input: NewFamily) {
    // А1б: режим хэша — в families открытый токен не пишем (null), хэш — в family_tokens; токен вернётся вызывающему один раз
    const token = newToken();
    const hashed = Boolean(tokenConfig().pepper);
    // А2г: регион данных новой семьи — region_defaults по стране рассказчика (нет таблицы / страны — eu). Пишем только
    // не-eu: eu — default колонки, а до миграции колонки нет (запись упала бы). Без флага: маршрутизация — regions_v1.
    const dataRegion = defaultRegionFor(input.region, defaultsMap(await readRegionDefaults(this.db)));
    const { data: family, error } = await this.db
      .from("families")
      .insert({
        access_token: hashed ? null : token,
        name: input.name,
        gift_date: input.gift_date,
        contact: input.contact,
        source: "family",
        // #233: колонки миграции #230; без выбора не пишем — умолчания базы
        ...(input.langs ? { culture_packs: input.langs.culture_packs, book_langs: input.langs.book_langs } : {}),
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
      .insert({ family_id: family.id, ...input.storyteller, ...(input.langs ? { spoken_langs: input.langs.spoken_langs } : {}) })
      .select("*")
      .single();
    if (stError || !st) {
      await this.db.from("families").delete().eq("id", family.id); // не оставляем семью без рассказчика
      fail("создание рассказчика", stError);
    }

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
}

// ---------------- точка входа ----------------

const g = globalThis as { __familyMemoryStore?: MemoryFamilyStore; __interviewMemoryRepo?: MemoryInterviewRepo };

export function getFamilyStore(): FamilyStore {
  const db = getDbOrNull();
  if (db) return new SupabaseFamilyStore(db);
  // те же истории видят интервью-агент (I10) и конвейер (I2) — см. lib/interview/index.ts, lib/pipeline/index.ts
  g.__interviewMemoryRepo ??= new MemoryInterviewRepo();
  g.__familyMemoryStore ??= new MemoryFamilyStore(g.__interviewMemoryRepo.stories); // переживает hot-reload в dev
  return g.__familyMemoryStore;
}

/** Семья по токену из ссылки /f/<token>. null — ссылка неверная или перевыпущена (см. familyLinkRevoked). */
export async function getFamilyByToken(token: string): Promise<FamilyView | null> {
  return getFamilyStore().getFamilyByToken(token);
}

// ---------------- А1б: ссылки семьи без открытого токена в базе ----------------

/** Семья по токену ссылки — только id (озвучка, статус главы, аналитика). Без базы — память процесса. */
export async function familyIdByToken(token: string | null | undefined): Promise<string | null> {
  if (!token || !isTokenShape(token)) return null;
  const db = getDbOrNull();
  if (!db) return (await getFamilyStore().getFamilyByToken(token))?.family.id ?? null;
  const hit = await tokenService(db).resolve(token);
  return hit && "familyId" in hit ? hit.familyId : null;
}

/** id и labs семьи по токену ссылки (озвучка, статус главы, уточнения) — без историй и рассказчиков. */
export async function familyRefByToken(token: string | null | undefined): Promise<{ id: string; labs: string[] | null } | null> {
  if (!token || !isTokenShape(token)) return null;
  const db = getDbOrNull();
  if (!db) {
    const view = await getFamilyStore().getFamilyByToken(token);
    return view ? { id: view.family.id, labs: view.family.labs ?? null } : null;
  }
  const hit = await tokenService(db).resolve(token);
  if (!hit || !("familyId" in hit)) return null;
  const { data, error } = await db.from("families").select("id, labs").eq("id", hit.familyId).maybeSingle();
  if (error) fail("поиск семьи", error);
  return data ? { id: String((data as { id: string }).id), labs: ((data as { labs?: string[] | null }).labs as string[] | null) ?? null } : null;
}

/** Токен подходит семье: действующая ссылка этой семьи или служебный токен (CRON_SECRET, kick / repair-chapters). */
export async function familyMatchesToken(familyId: string, token: string | null | undefined): Promise<boolean> {
  if (!token || !isTokenShape(token) || !familyId) return false;
  const db = getDbOrNull();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    return Boolean(f && f.access_token === token);
  }
  return tokenService(db).matches(familyId, token);
}

/** Ссылку перевыпустили — страница скажет «ссылка устарела», а не «не открылась». */
export async function familyLinkRevoked(token: string | null | undefined): Promise<boolean> {
  if (!token || !isTokenShape(token)) return false;
  const db = getDbOrNull();
  return db ? tokenService(db).isRevoked(token).catch(() => false) : false;
}

/** Ссылка семьи для киоска и кабинета центра (показывается повторно). null — семьи нет. */
export async function serviceLinkToken(familyId: string): Promise<string | null> {
  const db = getDbOrNull();
  if (!db) return (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId)?.access_token ?? null;
  return tokenService(db).serviceToken(familyId);
}

/** Семья по id с ссылкой для киоска / центра в family.access_token. */
export async function familyViewForService(familyId: string): Promise<FamilyView | null> {
  const view = await getFamilyStore().getFamilyById(familyId);
  if (!view) return null;
  const token = await serviceLinkToken(familyId);
  return token ? { ...view, family: { ...view.family, access_token: token } } : null;
}

/** Перевыпуск ссылки семьи (админка): старые отозваны, новая — показать оператору один раз. */
export async function reissueFamilyLink(familyId: string): Promise<{ token: string; revoked: number }> {
  const db = getDbOrNull();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    if (!f) throw new AccessError("not_found", "Семья не найдена");
    f.access_token = newToken();
    return { token: f.access_token, revoked: 1 };
  }
  return tokenService(db).reissue(familyId);
}
