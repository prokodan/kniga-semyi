import "server-only";
// Сказка для внуков (I8): готовые главы семьи → ai.run("tale") → ai.run("illustrate") × 3–4 в одном стиле.
// Строка в extras (type = 'tale'): data = { title, pages[{ text, illustrationPrompt }], … }.
// Картинки — bucket illustrations: <familyId>/<extraId>/p<i>-<время>.<ext>. Каждая страница пишет свой файл,
// поэтому параллельные картинки не перетирают друг друга в jsonb. Без Supabase — память процесса (data:-ссылки).
// #466 (флаги little_story / tales_v2): общая база сказок v2 — внуки из древа, только имена, «бабушка / дедушка» по полу,
// финал можно выключить, карточка внешности героев в каждом промпте картинки, текст на всех языках книги (картинки общие),
// PDF со сказочными шрифтами (lib/book/pdf/tale*.tsx). Флаги выключены — всё как в 1.0: вход шага tale, промпт картинки и
// ключи ai_cache байт в байт (тест lib/tale/base466.test.ts).
import { DEMO_STORAGE_PREFIX } from "@/fixtures/demo/family";
import { DEMO_TALE_ART } from "@/fixtures/demo/tale-art";
import { ai, AiUnavailableError } from "@/lib/ai";
import { loadStoryTexts, withStoryTexts } from "@/lib/book/texts";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { narratorGender, type NarratorGender } from "@/lib/book/narrator";
import { flag, type FlagCtx } from "@/lib/flags";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { loadTree } from "@/lib/tree";
import { isTranslatePair, translateInput } from "@/lib/ai/types";
import type { BookLang, Extra, Family, Story, Storyteller } from "@/lib/types";
import { knownWords, neutralizeChildName } from "./address";
import {
  appearanceCard,
  dropFinale,
  elderWord,
  grandchildrenFromTree,
  joinNames,
  namesOnly,
  pickGrandchildren,
  taleStorytellerName,
  withAppearance,
  type TaleGrandchild,
} from "./base";
import { cleanChildName, isTaleStory, pickTaleStories, taleInputStories } from "./pick";
import { TALE_MAX_PAGES, TALE_MIN_STORIES, TALE_STYLE, type TaleBaseView, type TaleFontSet, type TaleText, type TaleView } from "./types";

export * from "./types";

/** Сказка «пишется» дольше — функция (лимит Vercel 60 с) точно упала, разрешаем начать заново. */
const WRITING_STALE_MS = 75 * 1000;
const IMAGE_URL_TTL = 60 * 60;

export interface TalePage {
  text: string;
  illustrationPrompt: string;
}

export interface TaleData {
  title: string | null;
  childName: string | null;
  storytellerName: string | null;
  style: string;
  storyIds: string[];
  pages: TalePage[];
  error: string | null;
  /** #466: настройки общей базы (только с little_story / tales_v2); нет — сказка 1.0 */
  base?: TaleBaseData;
  /** #466: текст на других языках книги — та же сказка, картинки общие (ru — title / pages выше) */
  texts?: Partial<Record<BookLang, TaleText>>;
}

export interface TaleBaseData {
  /** Внуки, с которых семья сняла галочку (id людей древа); новые внуки отмечены сами */
  excluded: string[];
  /** Имена внуков, к которым обратилась сказка */
  grandchildren: string[];
  /** Финал «эта девочка — твоя бабушка» (по умолчанию — да) */
  finale: boolean;
  gender: NarratorGender;
  /** Карточка внешности героев — в начале каждого промпта картинки */
  appearance: string;
}

export class TaleError extends Error {
  constructor(
    readonly code: "not_enough" | "busy" | "not_ready" | "bad_page" | "unavailable" | "bad_lang",
    message: string,
  ) {
    super(message);
    this.name = "TaleError";
  }
}

// ---------------- главы семьи ----------------

type TaleFamily = Pick<Family, "id" | "name"> & Partial<Pick<Family, "labs" | "book_langs" | "culture_packs">>;
type TaleStoryteller = Pick<Storyteller, "name"> & Partial<Pick<Storyteller, "id" | "gender" | "entity_id">>;

interface TaleSource {
  family: TaleFamily | null;
  storyteller: TaleStoryteller | null;
  stories: Story[];
}

async function loadSource(familyId: string): Promise<TaleSource> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const st = [...(store.storytellers?.values() ?? [])]
      .filter((s) => s.family_id === familyId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
    const stories = [...(store.stories?.values() ?? [])].filter((s) => s.family_id === familyId);
    const family = store.families?.get(familyId) ?? null;
    return structuredClone({ family, storyteller: st ?? null, stories });
  }
  // select("*"): колонки gender / entity_id / labs появляются миграциями — без них вернётся то, что есть
  const [fam, st, stories] = await Promise.all([
    db.from("families").select("*").eq("id", familyId).maybeSingle(),
    db.from("storytellers").select("*").eq("family_id", familyId).order("created_at", { ascending: true }).limit(1),
    db.from("stories").select("*").eq("family_id", familyId).eq("status", "ready").is("parent_story_id", null),
  ]);
  if (st.error) throw new Error(`рассказчик: ${st.error.message}`);
  if (stories.error) throw new Error(`главы: ${stories.error.message}`);
  // #245: текст глав — story_texts, если строка есть, иначе колонки (одна загрузка на запрос)
  const list = (stories.data ?? []) as Story[];
  const texts = await loadStoryTexts(db, list.map((s) => s.id));
  return {
    family: (fam.data as TaleFamily | null) ?? null,
    storyteller: (st.data?.[0] as TaleStoryteller) ?? null,
    stories: list.map((s) => withStoryTexts(s, texts)),
  };
}

// ---------------- #466 общая база сказок v2 ----------------

function flagCtx(src: TaleSource): FlagCtx {
  return { familyId: src.family?.id, labs: src.family?.labs ?? [] };
}

/** Общая база включена: little_story или tales_v2 (выключены оба — сказка 1.0 без изменений). */
export function taleBaseOn(ctx: FlagCtx): boolean {
  return flag("little_story", ctx) || flag("tales_v2", ctx);
}

/** Наборы шрифтов PDF, доступные семье: little_story → Pangolin + Gaegu, tales_v2 → Kurale + Gowun Batang. */
export function taleFontSets(ctx: FlagCtx): TaleFontSet[] {
  const out: TaleFontSet[] = [];
  if (flag("little_story", ctx)) out.push("little");
  if (flag("tales_v2", ctx)) out.push("tale2");
  return out;
}

/** Языки сказки: русский оригинал + языки книги, на которые есть перевод с русского (картинки общие). */
export function taleLangs(src: TaleSource): BookLang[] {
  const fam = src.family;
  const langs = effectiveBookLangs(fam, flag("lang_kk", flagCtx(src)));
  const out: BookLang[] = ["ru", ...langs.filter((l) => l !== "ru" && isTranslatePair("ru", l))];
  return out.filter((l, i, a) => a.indexOf(l) === i);
}

async function entityGenderOf(familyId: string, entityId: string | null | undefined): Promise<NarratorGender> {
  const db = getDbOrNull();
  if (!db || !entityId) return null;
  const { data, error } = await db.from("family_entities").select("gender").eq("family_id", familyId).eq("id", entityId).maybeSingle();
  if (error) return null;
  const g = (data as { gender?: unknown } | null)?.gender;
  return g === "f" || g === "m" ? g : null;
}

/** Пол рассказчика (#415 narratorGender): поле /start → человек древа → ответы → имя; не ясно — null. */
async function genderOf(familyId: string, src: TaleSource): Promise<NarratorGender> {
  const st = src.storyteller;
  return narratorGender({
    storyteller: st?.gender ?? null,
    entity: st?.gender ? null : await entityGenderOf(familyId, st?.entity_id),
    answers: src.stories.map((s) => s.text_ru),
    name: st?.name ?? null,
  });
}

/** Внуки рассказчика из древа; сбой древа сказку не роняет — пусто (тогда, как в 1.0, можно вписать имя руками). */
async function grandchildrenOf(familyId: string, src: TaleSource): Promise<{ list: TaleGrandchild[]; fullNames: string[] }> {
  try {
    const { model } = await loadTree(familyId, { viewer: src.storyteller?.id ?? null });
    const list = grandchildrenFromTree(model);
    const byId = new Map([...model.nodes, ...model.hidden].map((n) => [n.id, n]));
    return { list, fullNames: list.map((g) => byId.get(g.id)?.realName ?? g.name) };
  } catch (e) {
    console.warn(`[tale] ${familyId}: древо не прочиталось — ${e instanceof Error ? e.message : e}`);
    return { list: [], fullNames: [] };
  }
}

// ---------------- строка extras и картинки ----------------

interface MemoryImage {
  url: string;
  /** картинка из готового набора (художник был недоступен) */
  fallback: boolean;
}
interface MemoryTale {
  extra: Extra;
  /** номер страницы → data:-ссылка */
  images: Map<number, MemoryImage>;
}
const g = globalThis as { __taleMemory?: Map<string, MemoryTale> };
const memory = () => (g.__taleMemory ??= new Map());

async function latestTale(familyId: string): Promise<Extra | null> {
  const db = getDbOrNull();
  if (!db) return structuredClone(memory().get(familyId)?.extra ?? null);
  const { data, error } = await db
    .from("extras")
    .select("*")
    .eq("family_id", familyId)
    .eq("type", "tale")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(`сказка: ${error.message}`);
  return (data?.[0] as Extra) ?? null;
}

async function saveTale(familyId: string, current: Extra | null, patch: { status: string; data: TaleData }): Promise<Extra> {
  const db = getDbOrNull();
  if (!db) {
    const now = new Date().toISOString();
    const prev = memory().get(familyId);
    const extra: Extra = {
      id: current?.id ?? crypto.randomUUID(),
      family_id: familyId,
      type: "tale",
      created_at: current?.created_at ?? now,
      ...patch,
      data: { ...patch.data },
      updated_at: now,
    };
    memory().set(familyId, { extra, images: prev?.images ?? new Map() });
    return structuredClone(extra);
  }
  const q = current
    ? db.from("extras").update(patch).eq("id", current.id).select("*").single()
    : db.from("extras").insert({ family_id: familyId, type: "tale", ...patch }).select("*").single();
  const { data, error } = await q;
  if (error || !data) throw new Error(`запись сказки: ${error?.message ?? "нет данных"}`);
  return data as Extra;
}

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg" };
const folder = (extra: Extra) => `${extra.family_id}/${extra.id}`;
/** p<стр>-<время>.<ext>; «-set» — картинка из готового набора, когда художник недоступен. */
const PAGE_FILE = /^p(\d+)-(\d+)(-set)?\.[a-z]+$/;

interface PageFiles {
  latest: string;
  all: string[];
  fallback: boolean;
}

/** Файлы картинок сказки: номер страницы → самый свежий путь (и все пути страницы — чтобы чистить старые). */
async function listImages(extra: Extra): Promise<Map<number, PageFiles>> {
  const db = getDbOrNull();
  const out = new Map<number, PageFiles & { ts: number }>();
  if (!db) return out;
  const { data, error } = await db.storage.from(BUCKETS.illustrations).list(folder(extra), { limit: 200 });
  if (error) throw new Error(`картинки сказки: ${error.message}`);
  for (const f of data ?? []) {
    const m = PAGE_FILE.exec(f.name);
    if (!m) continue;
    const page = Number(m[1]);
    const ts = Number(m[2]);
    const path = `${folder(extra)}/${f.name}`;
    const fallback = Boolean(m[3]);
    const cur = out.get(page);
    if (!cur) out.set(page, { latest: path, all: [path], ts, fallback });
    else {
      cur.all.push(path);
      if (ts > cur.ts) Object.assign(cur, { latest: path, ts, fallback });
    }
  }
  return out;
}

type PageImage = { url: string; fallback: boolean } | null;

async function imageUrls(extra: Extra, count: number): Promise<PageImage[]> {
  const db = getDbOrNull();
  if (!db) {
    const images = memory().get(extra.family_id)?.images;
    return Array.from({ length: count }, (_, i) => images?.get(i) ?? null);
  }
  const files = await listImages(extra);
  const pages = Array.from({ length: count }, (_, i) => files.get(i) ?? null);
  const wanted = pages.flatMap((f) => (f ? [f.latest] : []));
  if (wanted.length === 0) return pages.map(() => null);
  const { data, error } = await db.storage.from(BUCKETS.illustrations).createSignedUrls(wanted, IMAGE_URL_TTL);
  if (error) throw new Error(`ссылки на картинки: ${error.message}`);
  const byPath = new Map((data ?? []).map((d) => [d.path ?? "", d.signedUrl]));
  return pages.map((f) => {
    const url = f ? byPath.get(f.latest) : undefined;
    return f && url ? { url, fallback: f.fallback } : null;
  });
}

async function removeImages(extra: Extra, page?: number): Promise<void> {
  const db = getDbOrNull();
  if (!db) {
    const images = memory().get(extra.family_id)?.images;
    if (page === undefined) images?.clear();
    else images?.delete(page);
    return;
  }
  const files = await listImages(extra);
  const paths = page === undefined ? [...files.values()].flatMap((f) => f.all) : (files.get(page)?.all ?? []);
  if (paths.length) await db.storage.from(BUCKETS.illustrations).remove(paths);
}

async function storeImage(
  extra: Extra,
  page: number,
  img: { imageBase64: string; mimeType: string },
  fallback = false,
): Promise<string> {
  const mime = img.mimeType.split(";")[0]!.trim().toLowerCase();
  const ext = EXT[mime];
  if (!ext) throw new Error(`картинка: неизвестный формат ${mime}`);
  const db = getDbOrNull();
  if (!db) {
    const url = `data:${mime};base64,${img.imageBase64}`;
    const m = memory().get(extra.family_id);
    if (!m) throw new Error("сказка не найдена");
    m.images.set(page, { url, fallback });
    return url;
  }
  const old = (await listImages(extra)).get(page)?.all ?? [];
  const path = `${folder(extra)}/p${page}-${Date.now()}${fallback ? "-set" : ""}.${ext}`;
  const up = await db.storage
    .from(BUCKETS.illustrations)
    .upload(path, Buffer.from(img.imageBase64, "base64"), { contentType: mime, upsert: true });
  if (up.error) throw new Error(`загрузка картинки: ${up.error.message}`);
  if (old.length) await db.storage.from(BUCKETS.illustrations).remove(old); // перегенерация — старую убираем
  const { data, error } = await db.storage.from(BUCKETS.illustrations).createSignedUrl(path, IMAGE_URL_TTL);
  if (error || !data) throw new Error(`ссылка на картинку: ${error?.message ?? "нет данных"}`);
  return data.signedUrl;
}

/**
 * Картинка из готового набора в том же стиле (TALE_STYLE), когда художник недоступен: «золотые» картинки
 * демо-семьи из хранилища (illustrations/_demo/tale/p<i>.*), иначе акварельные SVG из репозитория.
 * Пустого места на странице не бывает.
 */
async function fallbackArt(page: number): Promise<{ imageBase64: string; mimeType: string }> {
  const i = page % DEMO_TALE_ART.length;
  const db = getDbOrNull();
  if (db) {
    try {
      const dir = `${DEMO_STORAGE_PREFIX}/tale`;
      const { data } = await db.storage.from(BUCKETS.illustrations).list(dir, { limit: 50 });
      const f = (data ?? []).find((x) => x.id !== null && x.name.replace(/\.[a-z0-9]+$/i, "") === `p${i}`);
      if (f) {
        const dl = await db.storage.from(BUCKETS.illustrations).download(`${dir}/${f.name}`);
        if (dl.data) {
          const mimeType = dl.data.type || (f.name.endsWith(".png") ? "image/png" : "image/jpeg");
          return { imageBase64: Buffer.from(await dl.data.arrayBuffer()).toString("base64"), mimeType };
        }
      }
    } catch (e) {
      console.error("[tale] набор картинок:", e instanceof Error ? e.message : e);
    }
  }
  return { imageBase64: Buffer.from(DEMO_TALE_ART[i]!).toString("base64"), mimeType: "image/svg+xml" };
}

// ---------------- публичное API ----------------

function dataOf(extra: Extra | null): TaleData | null {
  if (!extra) return null;
  const d = extra.data as Partial<TaleData>;
  return {
    title: d.title ?? null,
    childName: d.childName ?? null,
    storytellerName: d.storytellerName ?? null,
    style: d.style ?? TALE_STYLE,
    storyIds: d.storyIds ?? [],
    pages: Array.isArray(d.pages) ? d.pages : [],
    error: d.error ?? null,
    ...(d.base ? { base: d.base } : {}),
    ...(d.texts ? { texts: d.texts } : {}),
  };
}

/** #466: что показать семье в блоке «Для кого сказка» и в выборе языка; база выключена — null. */
async function baseView(familyId: string, src: TaleSource, data: TaleData | null): Promise<TaleBaseView | null> {
  const ctx = flagCtx(src);
  if (!taleBaseOn(ctx)) return null;
  const [{ list }, gender] = await Promise.all([grandchildrenOf(familyId, src), genderOf(familyId, src)]);
  const excluded = new Set(data?.base?.excluded ?? []);
  const langs = taleLangs(src);
  const texts: Partial<Record<BookLang, TaleText>> = {};
  if (data?.title && data.pages.length) texts.ru = { title: data.title, pages: data.pages.map((p) => p.text) };
  for (const l of langs) if (l !== "ru" && data?.texts?.[l]) texts[l] = data.texts[l];
  return {
    grandchildren: list.map((g) => ({ id: g.id, name: g.name, checked: !excluded.has(g.id) })),
    finale: data?.base?.finale ?? true,
    elder: elderWord(gender),
    langs,
    texts,
    fonts: taleFontSets(ctx),
  };
}

const isStale = (extra: Extra) => Date.now() - Date.parse(extra.updated_at) > WRITING_STALE_MS;

export async function getTaleView(familyId: string): Promise<TaleView> {
  const [extra, src] = await Promise.all([latestTale(familyId), loadSource(familyId)]);
  const storiesReady = src.stories.filter(isTaleStory).length;
  const data = dataOf(extra);
  if (!extra || !data) {
    const base = await baseView(familyId, src, null);
    return {
      status: "none",
      title: null,
      childName: null,
      storytellerName: src.storyteller?.name ?? null,
      pages: [],
      illustrated: 0,
      storiesReady,
      error: null,
      updatedAt: null,
      ...(base ? { base } : {}),
    };
  }
  const stale = extra.status === "writing" && isStale(extra);
  const status = stale ? "failed" : extra.status === "ready" || extra.status === "writing" || extra.status === "failed" ? extra.status : "failed";
  const images = status === "ready" ? await imageUrls(extra, data.pages.length) : [];
  const pages =
    status === "ready"
      ? data.pages.map((p, i) => ({ text: p.text, image: images[i]?.url ?? null, imageError: null, fallback: images[i]?.fallback ?? false }))
      : [];
  const base = await baseView(familyId, src, status === "ready" ? data : { ...data, title: null, pages: [] });
  return {
    status,
    title: data.title,
    childName: data.childName,
    storytellerName: data.storytellerName ?? src.storyteller?.name ?? null,
    pages,
    illustrated: images.filter(Boolean).length,
    storiesReady,
    error: stale ? "Сказка не дописалась — попробуйте ещё раз" : data.error,
    updatedAt: extra.updated_at,
    ...(base ? { base } : {}),
  };
}

export interface WriteTaleOptions {
  childName?: unknown;
  again?: boolean;
  /** #466: id внуков древа, с которых семья сняла галочку (undefined — как в прошлый раз, по умолчанию все отмечены) */
  excluded?: string[];
  /** #466: финал «эта девочка — твоя бабушка» (undefined — как в прошлый раз, по умолчанию включён) */
  finale?: boolean;
}

/** Написать текст сказки (шаг tale). again — новая версия мимо кэша, старые картинки удаляются. */
export async function writeTale(familyId: string, opts: WriteTaleOptions = {}): Promise<TaleView> {
  const [current, src] = await Promise.all([latestTale(familyId), loadSource(familyId)]);
  if (current?.status === "writing" && !isStale(current)) throw new TaleError("busy", "Сказка уже пишется — подождите минутку");
  if (current?.status === "ready" && !opts.again) return getTaleView(familyId);

  const stories = pickTaleStories(src.stories);
  if (stories.length < TALE_MIN_STORIES) {
    const need = TALE_MIN_STORIES - stories.length;
    throw new TaleError("not_enough", `Для сказки нужно хотя бы ${TALE_MIN_STORIES} готовые главы — запишите ещё ${need === 1 ? "одну историю" : `${need} истории`}`);
  }
  const prev = dataOf(current);
  let childName = opts.childName === undefined ? (prev?.childName ?? null) : cleanChildName(opts.childName);
  const storytellerName = src.storyteller?.name ?? "дедушка";

  // #466: общая база (little_story / tales_v2). Выключена — вход шага tale как в 1.0 (байт в байт).
  let taleBase: TaleBaseData | undefined;
  let aiStoryteller = storytellerName;
  let fullNames: string[] = [];
  if (taleBaseOn(flagCtx(src))) {
    const [gk, gender] = await Promise.all([grandchildrenOf(familyId, src), genderOf(familyId, src)]);
    const known = new Set(gk.list.map((g) => g.id));
    const excluded = (opts.excluded ?? prev?.base?.excluded ?? []).filter((id) => known.has(id));
    const chosen = pickGrandchildren(gk.list, excluded);
    // внуки из древа — обращение ко всем отмеченным; в древе никого (или сняли все) — имя, вписанное руками, как в 1.0
    if (chosen.length) childName = joinNames(chosen.map((g) => g.name));
    else if (gk.list.length) childName = null;
    taleBase = {
      excluded,
      grandchildren: chosen.map((g) => g.name),
      finale: opts.finale ?? prev?.base?.finale ?? true,
      gender,
      appearance: appearanceCard({ storytellerName, gender, packs: src.family?.culture_packs ?? null, grandchildren: chosen }),
    };
    aiStoryteller = taleStorytellerName(storytellerName, gender);
    fullNames = [storytellerName, ...gk.fullNames];
  }

  const base: TaleData = {
    title: null,
    childName,
    storytellerName,
    style: TALE_STYLE,
    storyIds: stories.map((s) => s.id),
    pages: [],
    error: null,
    ...(taleBase ? { base: taleBase, texts: {} } : {}),
  };

  // Прошлую готовую сказку не стираем, пока новая не написана: не вышло — возвращаем её как была.
  const restore = current?.status === "ready" && prev && prev.pages.length > 0 ? { ...prev, error: null } : null;
  let extra = await saveTale(familyId, current, { status: "writing", data: base });

  try {
    const tale = await ai.run(
      "tale",
      { storytellerName: aiStoryteller, ...(childName ? { childName } : {}), stories: taleInputStories(stories) },
      { noCache: Boolean(opts.again), familyId },
    );
    let pages = tale.pages
      .filter((p) => p.text.trim())
      .slice(0, TALE_MAX_PAGES)
      .map((p) => ({ text: p.text.trim(), illustrationPrompt: p.illustrationPrompt.trim() || p.text.trim() }));
    if (pages.length === 0) throw new Error("в сказке нет страниц");
    let title = tale.title.trim() || "Сказка";
    if (!childName) {
      // Имени внука не дали — модель не должна его придумывать (#44): нейтральное обращение «дружок».
      const known = knownWords(storytellerName, ...stories.flatMap((s) => [s.title, s.text_ru]));
      title = neutralizeChildName(title, known);
      pages = pages.map((p, i) => ({ ...p, text: neutralizeChildName(p.text, known, { vocative: i === pages.length - 1 }) }));
    }
    if (taleBase) {
      // #466: только имена (подстраховка, если модель вставила отчество / фамилию) и финал по выбору семьи
      title = namesOnly(title, fullNames);
      const last = pages.length - 1;
      pages = pages.map((p, i) => {
        const text = namesOnly(p.text, fullNames);
        return { ...p, text: !taleBase.finale && i === last ? dropFinale(text) : text };
      });
    }
    if (current) await removeImages(extra).catch((err) => console.error("[tale] старые картинки:", err instanceof Error ? err.message : err));
    extra = await saveTale(familyId, extra, { status: "ready", data: { ...base, title, pages } });
  } catch (e) {
    const unavailable = e instanceof AiUnavailableError;
    const message = unavailable
      ? "Сказочник сейчас занят: все модели заняты или не ответили вовремя. Нажмите «Попробовать ещё раз» через минуту."
      : "Сказка не получилась — нажмите «Попробовать ещё раз».";
    // Полная причина (модели и ответы) — в логах Vercel и в /admin/ai (ai_usage).
    console.error("[tale] текст:", e instanceof Error ? e.message : e);
    if (restore) await saveTale(familyId, extra, { status: "ready", data: restore });
    else await saveTale(familyId, extra, { status: "failed", data: { ...base, error: message } });
    throw new TaleError(unavailable ? "unavailable" : "not_ready", message);
  }
  return getTaleView(familyId);
}

export interface IllustrateResult {
  page: number;
  image: string;
  /** картинка из готового набора: художник был недоступен */
  fallback: boolean;
  /** что сказать семье, если нарисовать не вышло */
  notice: string | null;
}

const FALLBACK_NOTICE = "Художник сейчас занят — пока поставили картинку из нашего набора. Позже можно нарисовать свою.";

/**
 * Нарисовать картинку страницы (шаг illustrate, общий стиль). regenerate — мимо кэша, старая заменяется.
 * Художник недоступен (ошибка, таймаут, «остывает») — пустого места нет: остаётся прежняя картинка или
 * ставится картинка из набора в том же стиле. fallback — сразу из набора (страница не дождалась ответа сервера).
 */
export async function illustratePage(
  familyId: string,
  page: number,
  opts: { regenerate?: boolean; fallback?: boolean } = {},
): Promise<IllustrateResult> {
  const extra = await latestTale(familyId);
  const data = dataOf(extra);
  if (!extra || !data || extra.status !== "ready") throw new TaleError("not_ready", "Сначала сказке нужен текст");
  const p = data.pages[page];
  if (!Number.isInteger(page) || !p) throw new TaleError("bad_page", "Такой страницы в сказке нет");

  const existing = (await imageUrls(extra, data.pages.length))[page] ?? null;
  if (existing && (!opts.regenerate || opts.fallback)) return { page, image: existing.url, fallback: existing.fallback, notice: null };
  if (!opts.fallback) {
    try {
      // #466: карточка внешности героев — в каждом промпте (одна на сказку); сказка 1.0 — промпт как был
      const img = await ai.run(
        "illustrate",
        { prompt: withAppearance(p.illustrationPrompt, data.base?.appearance), style: data.style },
        { noCache: Boolean(opts.regenerate), familyId },
      );
      return { page, image: await storeImage(extra, page, img), fallback: false, notice: null };
    } catch (e) {
      // AiUnavailableError перечисляет модели и причины (403 «organization must be verified», 429, timeout…)
      console.error(`[tale] картинка ${page}:`, e instanceof Error ? e.message : e);
      if (existing) return { page, image: existing.url, fallback: existing.fallback, notice: "Художник сейчас занят — оставили прежнюю картинку. Попробуйте позже." };
    }
  }
  const image = await storeImage(extra, page, await fallbackArt(page), true);
  return { page, image, fallback: true, notice: FALLBACK_NOTICE };
}

// ---------------- #466 языки: та же сказка, картинки общие ----------------

const PARA = /\n\s*\n/;

/**
 * Сказка на языке книги (TALES §4.4): перевод через роутер (translate, промпт translate.<lang>.md, кэш ai_cache).
 * Одна страница = абзац: вся сказка одним вызовом; число абзацев не сошлось — по странице (дороже, но точно).
 * Картинки не перерисовываются: на них нет текста.
 */
export async function translateTale(familyId: string, lang: BookLang): Promise<TaleText> {
  const [extra, src] = await Promise.all([latestTale(familyId), loadSource(familyId)]);
  if (!taleBaseOn(flagCtx(src))) throw new TaleError("bad_lang", "Другие языки сказки пока недоступны");
  const data = dataOf(extra);
  if (!extra || !data || extra.status !== "ready" || !data.title) throw new TaleError("not_ready", "Сначала сказке нужен текст");
  if (lang === "ru") return { title: data.title, pages: data.pages.map((p) => p.text) };
  if (!taleLangs(src).includes(lang)) throw new TaleError("bad_lang", "Такого языка нет в книге семьи");
  const have = data.texts?.[lang];
  if (have && have.pages.length === data.pages.length) return have;

  const ru = data.pages.map((p) => p.text);
  const run = (text: string, title: string) =>
    ai.run("translate", translateInput("ru", lang, { text_ru: text, title, quote: "" }), { familyId });
  let text: TaleText;
  try {
    const all = await run(ru.join("\n\n"), data.title);
    const parts = all.text_ko.split(PARA).map((x) => x.trim()).filter(Boolean);
    if (parts.length === ru.length) text = { title: all.title_ko.trim() || data.title, pages: parts };
    else {
      const each = await Promise.all(ru.map((p) => run(p, "")));
      text = { title: all.title_ko.trim() || data.title, pages: each.map((o, i) => o.text_ko.trim() || ru[i]!) };
    }
  } catch (e) {
    console.error(`[tale] перевод ${lang}:`, e instanceof Error ? e.message : e);
    const unavailable = e instanceof AiUnavailableError;
    throw new TaleError(unavailable ? "unavailable" : "not_ready", "Перевод сказки не получился — попробуйте ещё раз через минуту.");
  }
  // свежая строка: параллельный перевод другого языка не должен потеряться
  const fresh = dataOf(await latestTale(familyId));
  if (!fresh || fresh.title !== data.title) return text; // сказку переписали, пока переводили
  await saveTale(familyId, extra, { status: "ready", data: { ...fresh, texts: { ...(fresh.texts ?? {}), [lang]: text } } });
  return text;
}

// ---------------- #466 PDF ----------------

export interface TalePdfSource {
  lang: BookLang;
  title: string;
  dedication: string[];
  pages: { text: string; image: { data: Buffer; mime: string } | null }[];
  fonts: TaleFontSet[];
}

async function imageBytes(extra: Extra, count: number): Promise<({ data: Buffer; mime: string } | null)[]> {
  const db = getDbOrNull();
  if (!db) {
    const images = memory().get(extra.family_id)?.images;
    return Array.from({ length: count }, (_, i) => {
      const m = /^data:([^;]+);base64,(.*)$/.exec(images?.get(i)?.url ?? "");
      return m ? { mime: m[1]!, data: Buffer.from(m[2]!, "base64") } : null;
    });
  }
  const files = await listImages(extra);
  return Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const f = files.get(i);
      if (!f) return null;
      const dl = await db.storage.from(BUCKETS.illustrations).download(f.latest);
      if (!dl.data) return null;
      const ext = f.latest.split(".").pop() ?? "";
      const mime = dl.data.type || Object.entries(EXT).find(([, e]) => e === ext)?.[0] || "image/png";
      return { mime, data: Buffer.from(await dl.data.arrayBuffer()) };
    }),
  );
}

/** Всё для PDF сказки на языке lang: текст (перевод — если ещё нет), картинки (общие), посвящение внукам. */
export async function taleForPdf(familyId: string, lang: BookLang): Promise<TalePdfSource> {
  const src = await loadSource(familyId);
  const ctx = flagCtx(src);
  if (!taleBaseOn(ctx)) throw new TaleError("bad_lang", "PDF сказки пока недоступен");
  const text = await translateTale(familyId, lang);
  const extra = await latestTale(familyId);
  const data = dataOf(extra)!;
  const images = await imageBytes(extra!, data.pages.length);
  return {
    lang,
    title: text.title,
    dedication: data.base?.grandchildren ?? [],
    pages: text.pages.map((t, i) => ({ text: t, image: images[i] ?? null })),
    fonts: taleFontSets(ctx),
  };
}

/** Вся сказка за один вызов: текст, затем все картинки параллельно. Неудачные картинки не роняют сказку. */
export async function createTale(familyId: string, opts: WriteTaleOptions = {}): Promise<TaleView> {
  const view = await writeTale(familyId, opts);
  await Promise.allSettled(view.pages.map((_, i) => illustratePage(familyId, i)));
  return getTaleView(familyId);
}
