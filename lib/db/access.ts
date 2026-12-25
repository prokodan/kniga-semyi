import "server-only";
// Доступ семьи по ссылке с токеном (I1, согласовано с Z6). Только сервер.
// Прод — lib/db/family (А3б: Kysely при repo_sql + DATABASE_URL, иначе SupabaseFamilyStore на service-ключе), MemoryFamilyStore — тесты и локальный запуск без базы
// (тогда аудио и фото не грузятся в Storage, а путь просто записывается в строку).
import { randomBytes, randomUUID } from "node:crypto";
import type { Family, LifeBlock, Story, Storyteller } from "@/lib/types";
import { LIFE_BLOCKS } from "@/lib/types";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { familyBackend, familyDbStore, familyTokens } from "./family";
import { sqlFamilyRef, sqlRegionDefaults } from "./family/sql";
import { readRegionDefaults } from "./regions";
import { sqlFor } from "./sql";
import { supabaseFamilyRef } from "./family/supabase";
import { AccessError, isTokenShape, langsToWrite, packsToWrite, type AudioKind, type FamilyStore, type FamilyView, type NewFamily, type NewStory, type StorySummary } from "./family/types";
import { DEFAULT_DATA_REGION, defaultRegionFor, defaultsMap } from "@/lib/regions";
import { assertCountryOpen, countryGateOn } from "@/lib/regions/country-gate-server";
import { getDbOrNull, routedRegion } from "./index";
import { indexFamily, indexTokenHash, regionForFamily, regionForToken, regionIndexOn, tokenHmac } from "./region-index";
import { familyRegion, openRegionScope, setFamilyRegion } from "./region-scope";
import { flag } from "@/lib/flags";
import { linkOpens } from "@/lib/centers/lock";
import { centersOn } from "@/lib/centers/on";
import { deletionScheduledAt } from "./cabinet";
import { newToken } from "./token-core";

export * from "./family/types";
export { SupabaseFamilyStore } from "./family/supabase";
export { SqlFamilyStore } from "./family/sql";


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
    if (input.repeat && this.families.has(input.repeat.id)) throw new Error('создание семьи: duplicate key value violates unique constraint "families_pkey"');
    const now = new Date().toISOString();
    const family: Family = {
      id: input.repeat?.id ?? randomUUID(),
      name: input.name,
      access_token: input.repeat?.token ?? randomBytes(32).toString("hex"),
      gift_date: input.gift_date,
      source: "family",
      contact: input.contact,
      archive_consent: false,
      is_demo: false,
      culture_packs: packsToWrite(input),
      ...langsToWrite(input).family,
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
      ...langsToWrite(input).storyteller,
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

  async storyByAudio(familyId: string, storytellerId: string, audioPath: string) {
    const s = [...this.stories.values()].find((x) => x.family_id === familyId && x.storyteller_id === storytellerId && x.audio_url === audioPath && x.status !== "failed");
    return s ? { id: s.id, status: s.status } : null;
  }
}


// ---------------- точка входа ----------------

const g = globalThis as { __familyMemoryStore?: MemoryFamilyStore; __interviewMemoryRepo?: MemoryInterviewRepo };

function baseFamilyStore(): FamilyStore {
  const store = familyDbStore(); // А3б: Kysely или supabase-js; null — базы нет
  if (store) return store;
  // те же истории видят интервью-агент (I10) и конвейер (I2) — см. lib/interview/index.ts, lib/pipeline/index.ts
  g.__interviewMemoryRepo ??= new MemoryInterviewRepo();
  g.__familyMemoryStore ??= new MemoryFamilyStore(g.__interviewMemoryRepo.stories); // переживает hot-reload в dev
  return g.__familyMemoryStore;
}

/**
 * S2d (флаг accounts_v1): пока у семьи запланировано удаление (families.deletion_scheduled_at), ссылка семьи книгу не
 * открывает — getFamilyByToken даёт null (страницы показывают тёплый экран «книга удаляется», LinkNotFound), ручки по ссылке —
 * «ссылка не подходит». По id (кабинет, админка, фон) — как раньше. Без флага — прежний объект без лишнего запроса.
 */
function deletionGuard(store: FamilyStore): FamilyStore {
  return new Proxy(store, {
    get(target, prop) {
      if (prop === "getFamilyByToken") {
        return async (token: string) => {
          const view = await target.getFamilyByToken(token);
          return view && (await deletionScheduledAt(view.family.id)) ? null : view;
        };
      }
      const v = Reflect.get(target, prop, target);
      return typeof v === "function" ? v.bind(target) : v;
    },
  });
}

/** Ц1 (флаг centers_v1): книгу, которая ещё у центра, ссылка семьи не открывает — lib/centers/lock.ts. По id — как раньше. */
function centerGuard(store: FamilyStore): FamilyStore {
  return new Proxy(store, {
    get(target, prop) {
      if (prop === "getFamilyByToken") {
        return async (token: string) => {
          const view = await target.getFamilyByToken(token);
          return view && (await linkOpens(view.family.id)) ? view : null;
        };
      }
      const v = Reflect.get(target, prop, target);
      return typeof v === "function" ? v.bind(target) : v;
    },
  });
}

/**
 * С1 (флаг country_gate_v1): последний рубеж запрета — новая книга закрытой страны (Россия) не создаётся ни одним входом: через
 * это хранилище идут и /api/families, и киоск (createElder → families.createFamily). Вход, забывший проверку, получит отказ.
 */
function countryGuard(store: FamilyStore): FamilyStore {
  return new Proxy(store, {
    get(target, prop) {
      if (prop === "createFamily") {
        return async (input: NewFamily) => {
          assertCountryOpen(input.region);
          return target.createFamily(input);
        };
      }
      const v = Reflect.get(target, prop, target);
      return typeof v === "function" ? v.bind(target) : v;
    },
  });
}

function guardedFamilyStore(): FamilyStore {
  const store = baseFamilyStore();
  const open = centersOn() ? centerGuard(store) : store;
  const live = flag("accounts_v1") ? deletionGuard(open) : open;
  return countryGateOn() ? countryGuard(live) : live;
}

/** Регион данных новой семьи: region_defaults (глобальная часть) по стране → куда физически лягут строки (routedRegion). */
export async function newFamilyRegion(country: string | null | undefined): Promise<string> {
  const sql = sqlFor("family"); // без региона — глобальная часть (стек eu)
  const db = sql ? null : getDbOrNull();
  const rows = sql ? await sqlRegionDefaults(sql) : db ? await readRegionDefaults(db) : null;
  return routedRegion(defaultRegionFor(country, defaultsMap(rows)));
}

/**
 * А2г-2 (#980, флаг regions_v1): хранилище семей региона семьи. Вход по ссылке — сначала token_index (регион), вход по
 * id — family_index; найденный регион ставится в область запроса (lib/db/region-scope.ts), и уже ПОСЛЕ этого берётся
 * хранилище — и оно, и все селекторы областей дальше по ручке идут в базу региона. Создание семьи — в регион новой семьи
 * (region_defaults), после записи — строки индекса. Остальные методы — хранилище региона, найденного раньше в запросе.
 * Строки индекса нет / сбой — eu (семьи до индекса — в eu).
 */
function regionRouted(box: ReturnType<typeof openRegionScope>, target: FamilyStore): FamilyStore {
  return new Proxy(target, {
    get(t, prop) {
      if (prop === "getFamilyByToken") {
        return async (token: string) => {
          if (isTokenShape(token)) setFamilyRegion((await regionForToken(token)) ?? DEFAULT_DATA_REGION, box);
          return guardedFamilyStore().getFamilyByToken(token);
        };
      }
      if (prop === "getFamilyById") {
        return async (familyId: string) => {
          setFamilyRegion((await regionForFamily(familyId)) ?? DEFAULT_DATA_REGION, box);
          return guardedFamilyStore().getFamilyById(familyId);
        };
      }
      if (prop === "createFamily") {
        return async (input: NewFamily) => {
          const region = await newFamilyRegion(input.region);
          setFamilyRegion(region, box);
          const made = await guardedFamilyStore().createFamily(input);
          await indexFamily(made.family.id, region);
          const h = made.family.access_token ? tokenHmac(made.family.access_token) : null;
          if (h) await indexTokenHash(h, made.family.id, region);
          return made;
        };
      }
      const v = Reflect.get(t, prop, t);
      if (typeof v !== "function") return v;
      // signAudioUpload, photoUrl, saveConsent, createStory — хранилище региона, найденного в запросе раньше
      return (...args: unknown[]) => {
        const cur = guardedFamilyStore();
        return (Reflect.get(cur, prop, cur) as (...a: unknown[]) => unknown).apply(cur, args);
      };
    },
  });
}

/**
 * Хранилище семей для ручек. Зовите СИНХРОННО в начале входа (как и было): открывает область региона запроса.
 * Флаг regions_v1 выключен — прежний объект (eu), без поиска в индексе.
 */
export function getFamilyStore(): FamilyStore {
  const box = openRegionScope();
  const store = guardedFamilyStore();
  return regionIndexOn() ? regionRouted(box, store) : store;
}

/** А2г-2: регион семьи по ссылке → область запроса (вход в функции ниже; первой строкой — openRegionScope()). */
async function enterTokenRegion(box: ReturnType<typeof openRegionScope>, token: string): Promise<void> {
  if (regionIndexOn()) setFamilyRegion((await regionForToken(token)) ?? DEFAULT_DATA_REGION, box);
}

/** А2г-2: регион семьи по id (служебный токен, kick) → область запроса. */
async function enterFamilyRegion(box: ReturnType<typeof openRegionScope>, familyId: string): Promise<void> {
  if (regionIndexOn()) setFamilyRegion((await regionForFamily(familyId)) ?? DEFAULT_DATA_REGION, box);
}

/** S2d: семья по ссылке, у которой запланировано удаление, — id и когда запрошено (для тёплого экрана). Иначе null. */
export async function familyDeletionByToken(token: string | null | undefined): Promise<{ familyId: string; scheduledAt: string } | null> {
  const box = openRegionScope();
  if (!token || !isTokenShape(token) || !flag("accounts_v1")) return null;
  await enterTokenRegion(box, token);
  const view = await baseFamilyStore().getFamilyByToken(token).catch(() => null);
  if (!view || !(await linkOpens(view.family.id))) return null;
  const at = await deletionScheduledAt(view.family.id);
  return at ? { familyId: view.family.id, scheduledAt: at } : null;
}

/** Ссылка открывает книгу: удаление не запланировано (S2d) и книга не под замком центра (Ц1) — для лёгких проверок ниже. */
async function openByLink(id: string | null): Promise<string | null> {
  return id && (await linkOpens(id)) ? notDeleting(id) : null;
}

/** S2d: id семьи, если удаление не запланировано. */
async function notDeleting(id: string | null): Promise<string | null> {
  if (!id || !flag("accounts_v1")) return id;
  return (await deletionScheduledAt(id)) ? null : id;
}

/** Семья по токену из ссылки /f/<token>. null — ссылка неверная или перевыпущена (см. familyLinkRevoked). */
export async function getFamilyByToken(token: string): Promise<FamilyView | null> {
  return getFamilyStore().getFamilyByToken(token);
}

// ---------------- А1б: ссылки семьи без открытого токена в базе ----------------

/** Семья по токену ссылки — только id (озвучка, статус главы, аналитика). Без базы — память процесса. */
export async function familyIdByToken(token: string | null | undefined): Promise<string | null> {
  const box = openRegionScope();
  if (!token || !isTokenShape(token)) return null;
  await enterTokenRegion(box, token);
  const b = familyBackend();
  if (!b) return (await getFamilyStore().getFamilyByToken(token))?.family.id ?? null;
  const hit = await familyTokens(b).resolve(token);
  return openByLink(hit && "familyId" in hit ? hit.familyId : null);
}

/** id и labs семьи по токену ссылки (озвучка, статус главы, уточнения) — без историй и рассказчиков. */
export async function familyRefByToken(token: string | null | undefined): Promise<{ id: string; labs: string[] | null } | null> {
  const box = openRegionScope();
  if (!token || !isTokenShape(token)) return null;
  await enterTokenRegion(box, token);
  const b = familyBackend();
  if (!b) {
    const view = await getFamilyStore().getFamilyByToken(token);
    return view ? { id: view.family.id, labs: view.family.labs ?? null } : null;
  }
  const hit = await familyTokens(b).resolve(token);
  if (!hit || !("familyId" in hit) || !(await openByLink(hit.familyId))) return null;
  return b.kind === "sql" ? sqlFamilyRef(b.sql, hit.familyId) : supabaseFamilyRef(b.db, hit.familyId);
}

/** Токен подходит семье: действующая ссылка этой семьи или служебный токен (CRON_SECRET, kick / repair-chapters). */
export async function familyMatchesToken(familyId: string, token: string | null | undefined): Promise<boolean> {
  const box = openRegionScope();
  if (!token || !isTokenShape(token) || !familyId) return false;
  await enterFamilyRegion(box, familyId); // служебный токен в token_index не попадает — регион по id семьи
  const b = familyBackend();
  if (!b) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    return Boolean(f && f.access_token === token) && (await linkOpens(familyId));
  }
  if (!(await familyTokens(b).matches(familyId, token)) || !(await notDeleting(familyId))) return false;
  // Ц1: замок центра — только для ссылок книги; служебный токен (CRON_SECRET) resolve не находит, фоновую работу не закрываем
  return !centersOn() || !(await familyTokens(b).resolve(token)) || linkOpens(familyId);
}

/** Ссылку перевыпустили — страница скажет «ссылка устарела», а не «не открылась». */
export async function familyLinkRevoked(token: string | null | undefined): Promise<boolean> {
  const box = openRegionScope();
  if (!token || !isTokenShape(token)) return false;
  await enterTokenRegion(box, token);
  const b = familyBackend();
  return b ? familyTokens(b).isRevoked(token).catch(() => false) : false;
}

/**
 * Т9 (#1081): ссылка по токену — семья, вид ссылки и аккаунт личной ссылки участника. Для lib/authz: личная ссылка (member) даёт
 * роль участника, ссылка семьи — рассказчика. null — ссылки нет / отозвана / книга удаляется. Без базы — ссылка семьи из памяти.
 */
export async function linkByToken(token: string | null | undefined): Promise<{ familyId: string; kind: string; accountId: string | null } | null> {
  const box = openRegionScope();
  if (!token || !isTokenShape(token)) return null;
  await enterTokenRegion(box, token);
  const b = familyBackend();
  if (!b) {
    const id = (await getFamilyStore().getFamilyByToken(token))?.family.id ?? null;
    return id ? { familyId: id, kind: "family", accountId: null } : null;
  }
  const hit = await familyTokens(b).resolve(token);
  if (!hit || !("familyId" in hit) || !(await openByLink(hit.familyId))) return null;
  return { familyId: hit.familyId, kind: hit.kind ?? "family", accountId: hit.accountId ?? null };
}

/**
 * Т9 (#1081): личная ссылка участника для кабинета («Открыть книгу» по членству). Режим legacy или нет базы — ссылка семьи
 * для повторного показа, как было до Т9 (serviceLinkToken). Вызывающий сам проверяет, что аккаунт — участник книги.
 */
export async function memberLinkToken(familyId: string, accountId: string): Promise<string | null> {
  const b = familyBackend();
  if (!b) return serviceLinkToken(familyId);
  const token = await familyTokens(b).memberToken(familyId, accountId);
  if (!token) return serviceLinkToken(familyId);
  const h = tokenHmac(token);
  if (h) await indexTokenHash(h, familyId, familyRegion()); // А2г-2: личная ссылка — тоже в token_index
  return token;
}

/** Т9: участника убрали — его личные ссылки в книге отозваны. Без базы — ничего. */
export async function revokeMemberLinks(familyId: string, accountId: string): Promise<number> {
  const b = familyBackend();
  return b ? familyTokens(b).revokeMember(familyId, accountId) : 0;
}

/** Ссылка семьи для киоска и кабинета центра (показывается повторно). null — семьи нет. */
export async function serviceLinkToken(familyId: string): Promise<string | null> {
  const b = familyBackend();
  if (!b) return (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId)?.access_token ?? null;
  const token = await familyTokens(b).serviceToken(familyId);
  // А2г-2: ссылка киоска / центра — тоже в token_index (запись «если нет»; регион — семьи в этом запросе)
  const h = token ? tokenHmac(token) : null;
  if (h) await indexTokenHash(h, familyId, familyRegion());
  return token;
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
  const b = familyBackend();
  if (!b) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    if (!f) throw new AccessError("not_found", "Семья не найдена");
    f.access_token = newToken();
    return { token: f.access_token, revoked: 1 };
  }
  const out = await familyTokens(b).reissue(familyId);
  const h = tokenHmac(out.token);
  if (h) await indexTokenHash(h, familyId, familyRegion()); // А2г-2: новая ссылка — в token_index
  return out;
}
