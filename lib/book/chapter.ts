import "server-only";
// Данные главы и страницы голоса (I3). Только сервер.
// Текст главы — те же поля, что отдаёт GET /api/stories/:id (text_ru, text_ko, title, quote, *_ko);
// здесь дополнительно рассказчик, фото и подписанная ссылка на аудио — их нет в ответе конвейера.
// Supabase (service-ключ) — прод; без него — память процесса, общая с I1/I2 (локальный запуск, mock).
import { env } from "@/lib/env";
import type { Family, Story, Storyteller } from "@/lib/types";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { familyMatchesToken, getFamilyStore, isTokenShape, MemoryFamilyStore } from "@/lib/db/access";
import { audioPartsOf } from "@/lib/pipeline/parts";
import { playablePath } from "./playable";
import { loadStoryTexts, withStoryTexts, type StoryTextRow } from "./texts";

export interface ChapterData {
  story: Story;
  storyteller: Storyteller | null;
  /** labs — для флагов семьи (#454: фото рассказчика с древа) */
  family: Pick<Family, "id" | "name"> & { labs?: string[] | null };
  /** #333: строки story_texts главы (все языки) — уже загружены здесь; второй язык /listen берёт их, без второго запроса */
  texts: StoryTextRow[];
}

/** Ссылка на фото живёт час (страница главы), аудио — 12 часов: QR на слайде сканируют в течение дня. */
const PHOTO_TTL = 60 * 60;
const AUDIO_TTL = 12 * 60 * 60;

/**
 * История с рассказчиком и семьёй.
 * token задан → проверяется ссылка семьи (страница главы); не задан → вызывающий уже проверил подпись QR.
 * null — истории нет или токен не подходит (наружу одинаково: не раскрываем, есть ли история).
 */
export async function loadChapter(storyId: string, opts: { token?: string } = {}): Promise<ChapterData | null> {
  if (!/^[0-9a-f-]{8,64}$/i.test(storyId)) return null;
  if (opts.token !== undefined && !isTokenShape(opts.token)) return null;

  const db = getDbOrNull();
  if (!db) {
    // Не instanceof: в dev у каждого маршрута своя копия модуля, а хранилище общее (globalThis).
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    if (!store.stories || !store.families || !store.storytellers) return null;
    const story = store.stories.get(storyId);
    if (!story) return null;
    const family = store.families.get(story.family_id);
    if (opts.token !== undefined && family?.access_token !== opts.token) return null;
    const storyteller = store.storytellers.get(story.storyteller_id) ?? null;
    return structuredClone({ story, storyteller, family: { id: story.family_id, name: family?.name ?? "Книга семьи", labs: family?.labs ?? null }, texts: [] });
  }

  const { data: story, error } = await db.from("stories").select("*").eq("id", storyId).maybeSingle();
  if (error) throw new Error(`чтение истории: ${error.message}`);
  if (!story) return null;

  // А1б: ссылка проверяется по хэшу (lib/db/tokens.ts); не подходит — как нет истории
  if (opts.token !== undefined && !(await familyMatchesToken(story.family_id, opts.token))) return null;
  const [fam, st] = await Promise.all([
    db.from("families").select("id, name, labs").eq("id", story.family_id).maybeSingle(),
    db.from("storytellers").select("*").eq("id", story.storyteller_id).maybeSingle(),
  ]);
  if (fam.error) throw new Error(`семья истории: ${fam.error.message}`);
  if (!fam.data) return null;
  // #230: тексты — из story_texts, если строка есть, иначе старые колонки (до migrate — колонки)
  const texts = await loadStoryTexts(db, [storyId]);
  return { story: withStoryTexts(story as Story, texts), storyteller: (st.data as Storyteller | null) ?? null, family: fam.data as ChapterData["family"], texts };
}

/** Путь в бакете из audio_url: `fam/st/story-1.m4a`, можно с префиксом `audio/`. https-ссылку отдаём как есть. */
export function audioStoragePath(audioUrl: string): string {
  return audioUrl.replace(/^\/+/, "").replace(new RegExp(`^${BUCKETS.audio}/`), "");
}

/** Подписанная ссылка на голос. null — аудио нет или Storage не настроен (локальный режим). */
export async function audioSignedUrl(audioUrl: string | null): Promise<string | null> {
  if (!audioUrl) return null;
  if (/^https?:\/\//i.test(audioUrl)) return audioUrl;
  const db = getDbOrNull();
  if (!db) return null;
  const { data, error } = await db.storage.from(BUCKETS.audio).createSignedUrl(audioStoragePath(audioUrl), AUDIO_TTL);
  if (error || !data) {
    console.error("[chapter] ссылка на аудио:", error?.message);
    return null;
  }
  return data.signedUrl;
}

/** Подписанная ссылка на фото рассказчика (или null). */
export async function photoSignedUrl(photoPath: string | null, ttl = PHOTO_TTL): Promise<string | null> {
  if (!photoPath) return null;
  if (/^https?:\/\//i.test(photoPath)) return photoPath;
  const db = getDbOrNull();
  if (!db) return null;
  const { data, error } = await db.storage.from(BUCKETS.photos).createSignedUrl(photoPath, ttl);
  return error || !data ? null : data.signedUrl;
}

/** Годы жизни для подписи: «1941 г. р.» или «1941–2020». */
export function lifeYears(st: Pick<Storyteller, "birth_year" | "death_year"> | null): string | null {
  if (!st?.birth_year) return null;
  return st.death_year ? `${st.birth_year}–${st.death_year}` : `${st.birth_year} г. р.`;
}

/** Origin текущего запроса для абсолютной ссылки в QR (на Vercel — x-forwarded-*), иначе PROD_URL. */
export async function requestOrigin(): Promise<string> {
  const { headers } = await import("next/headers");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) {
    const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.|\[::1\])/.test(host) ? "http" : "https");
    return `${proto.split(",")[0]!.trim()}://${host}`;
  }
  return env.prodUrl() ?? "http://localhost:3000";
}

export interface AudioPart {
  src: string;
  durationSec: number | null;
  /** #677 C.5 (флаг multi_topic): кусок записи — с startSec до endSec того же файла; нет — запись целиком */
  startSec?: number;
  endSec?: number;
  /**
   * #691 (флаг long_record): номер записи главы (0 — основной ответ, дальше — уточнения), если хоть одна запись идёт
   * несколькими файлами: плеер считает «Запись 2 из 3» по записям, а не по файлам. Нет поля — файл = запись, как всегда.
   */
  rec?: number;
}

type Recording = Pick<Story, "audio_url" | "duration_sec"> & { audio_parts?: Story["audio_parts"] };

/**
 * #691 (флаг long_record): файлы одной записи по порядку. Запись длиннее 5:00 лежит частями (stories.audio_parts,
 * audio_url — первая часть) — играем все части подряд; частей нет (обычная запись, кривое значение) — один audio_url.
 */
export function recordingFiles(rec: Recording): { path: string | null; durationSec: number | null }[] {
  const parts = audioPartsOf(rec);
  if (!parts) return [{ path: rec.audio_url, durationSec: rec.duration_sec != null ? Number(rec.duration_sec) : null }];
  return parts.map((p) => ({ path: p.audio_url, durationSec: p.duration_sec != null ? Number(p.duration_sec) : null }));
}

/** Файлы записей главы по порядку и номер записи у каждого (rec) — только если есть запись частями. */
export function chapterFiles(recordings: readonly Recording[]): { path: string | null; durationSec: number | null; rec?: number }[] {
  const files = recordings.map(recordingFiles);
  const split = files.some((f) => f.length > 1);
  return files.flatMap((f, rec) => f.map((x) => (split ? { ...x, rec } : x)));
}

/**
 * Голос главы целиком: основной ответ + голосовые ответы на уточнения (parent_story_id), по времени записи.
 * Раньше /listen играл только основной ответ — глава, где рассказ продолжался в уточнениях, «обрывалась»
 * (первый велосипед: 22 с из ~2 мин). Части без файла пропускаются.
 * #691: запись длиннее 5:00 (audio_parts) — все её части подряд; копия для iPhone (#325) — у каждой части своя.
 */
export async function chapterAudioParts(story: Pick<Story, "id" | "audio_url" | "duration_sec"> & { audio_parts?: Story["audio_parts"] }): Promise<AudioPart[]> {
  const db = getDbOrNull();
  let children: (Pick<Story, "audio_url" | "duration_sec" | "created_at"> & { audio_parts?: Story["audio_parts"] })[] = [];
  if (db) {
    const kids = (columns: string) =>
      db
        .from("stories")
        .select(columns)
        .eq("parent_story_id", story.id)
        .not("audio_url", "is", null)
        .neq("status", "skipped") // «не буду» и «да, Уштобе» на переспрос — не часть рассказа
        .order("created_at", { ascending: true });
    let res = await kids("audio_url, duration_sec, created_at, audio_parts");
    // колонки audio_parts ещё нет (база до миграции #677) — как раньше, без частей
    if (res.error) res = await kids("audio_url, duration_sec, created_at");
    if (res.error) console.error("[chapter] уточнения для голоса:", res.error.message);
    children = (res.data as unknown as typeof children | null) ?? [];
  } else {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    children = [...(store.stories?.values() ?? [])]
      .filter((s) => s.parent_story_id === story.id && s.audio_url && s.status !== "skipped")
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  const files = chapterFiles([story, ...children]);
  const urls = await playableSignedUrls(files.map((f) => f.path));
  return files.flatMap((f, i) => (urls[i] ? [{ src: urls[i]!, durationSec: f.durationSec, ...(f.rec != null ? { rec: f.rec } : {}) }] : []));
}

/**
 * #325: ссылки на голос по частям главы — копия для iPhone (`*.aac.m4a`, AAC), если workflow audio-transcode её
 * уже сделал, иначе оригинал. Одним запросом подписываем оригиналы и копии (нет копии = ошибка этой строки, не
 * всего ответа). Сбой пакета — по одной, как раньше (audioSignedUrl).
 */
export async function playableSignedUrls(audioUrls: (string | null)[]): Promise<(string | null)[]> {
  const db = getDbOrNull();
  const stored = audioUrls.map((u) => (u && !/^https?:\/\//i.test(u) ? audioStoragePath(u) : null));
  if (!db || !stored.some(Boolean)) return Promise.all(audioUrls.map((u) => audioSignedUrl(u)));
  const copies = stored.map((p) => playablePath(p));
  const paths = [...new Set([...stored, ...copies].filter((p): p is string => Boolean(p)))];
  const { data, error } = await db.storage.from(BUCKETS.audio).createSignedUrls(paths, AUDIO_TTL);
  if (error || !data) return Promise.all(audioUrls.map((u) => audioSignedUrl(u)));
  const signed = new Map<string, string>();
  for (const row of data) if (row.path && row.signedUrl && !row.error) signed.set(row.path, row.signedUrl);
  return audioUrls.map((u, i) => {
    if (!u) return null;
    if (!stored[i]) return u; // https-ссылка — как есть
    return (copies[i] && signed.get(copies[i]!)) ?? signed.get(stored[i]!) ?? null;
  });
}
