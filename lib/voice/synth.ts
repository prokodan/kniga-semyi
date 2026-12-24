import "server-only";
// #572: синтез вопросов интервью одним голосом. Вариант Б — студийная библиотека (3 дубля каждой неизменной фразы, играет
// выбранный); вариант Г — живой синтез остального (уточнения, вопросы с именами и местами) сразу, как готов текст.
// Кэш — по хэшу «текст для синтеза + голос + стиль + модель (+ дубль)» в voice_clips и бакете voice: повтор бесплатен.
// Синтез идёт через роутер ИИ (шаг tts) — расход в ai_usage. Произношение имён и мест — lib/voice/pronounce.ts.
import { ai, getAiMode, getAiStore } from "@/lib/ai";
import { errorText } from "@/lib/ai/error-code";
import { AUDIO_VERSION, processVoice } from "./audio";
import { CHECK_ATTEMPTS, retakeNumber } from "./check";
import { isKkLibraryText, libraryKeySet, librarySynthText, libraryTexts, nativeLangOf, type LibraryLang, type LibraryText } from "./library-texts";
import { acceptSay, pronounceText, ruRule, wordKey, wordsInText, type WordSay } from "./pronounce";
import { filesEncActive, familyOfPath } from "@/lib/db/storage";
import { CANDIDATES, clipHash, familyClipHash, langCodeOf, parseChoice, SAMPLE_QUESTIONS, specForLang, specKey, takeNumbers, type Candidate, type StyleLang, type VoiceChoice, type VoiceSpec } from "./settings";
import { percentile } from "./metrics";
import { mockLiveDelay, mockLiveTake } from "./testing";
import { getVoiceStore, type ClipKind, type ClipRow, type LibraryRow, type VoiceStore, type WordRow } from "./store";
import { segmentText } from "./text";

/** Синтез, который висит в pending дольше, считаем умершим (функция Vercel живёт 60 с) — можно занять заново. */
export const STALE_PENDING_MS = 70_000;
/** Сколько сервер ждёт живой синтез внутри запроса клиента (клиент ждёт 1,5 с всего, с сетью). */
export const SERVER_WAIT_MS = 1_200;
/** Дольше одного запроса клиента сервер не ждёт (клиент ждёт живой синтез 4 с, повторяя запрос) */
export const MAX_SERVER_WAIT_MS = 3_500;
const POLL_MS = 150;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------------- спецификация голоса ----------------

let specCache: { at: number; spec: VoiceSpec } | null = null;

/** Выбор Данила из voice_settings. */
export async function getVoiceChoice(store: VoiceStore = getVoiceStore()): Promise<VoiceChoice> {
  return parseChoice(await store.getSetting("voice"));
}

/** Модель хэша: выбранная модель; без ключей (mock) — «mock:<модель>», чтобы у кандидатов были разные файлы. */
export function hashModel(model: string): string {
  return getAiMode() === "mock" ? `mock:${model}` : model;
}

/** Настоящая модель провайдера из модели хэша. */
export const realModel = (model: string) => model.replace(/^mock:/, "");

export async function currentSpec(store: VoiceStore = getVoiceStore(), fresh = false): Promise<VoiceSpec> {
  if (!fresh && specCache && Date.now() - specCache.at < 30_000) return specCache.spec;
  const c = await getVoiceChoice(store);
  const spec = { ...c, model: hashModel(c.model) };
  specCache = { at: Date.now(), spec };
  return spec;
}

/**
 * #593: синтез только выбранной моделью — голос библиотеки и живого синтеза один, провайдеров не смешиваем. Остальные
 * модели маршрута tts исключаем из вызова (роутер не уйдёт на запасную модель с другим голосом); упала — голос браузера.
 */
async function onlyModel(model: string): Promise<string[]> {
  if (getAiMode() === "mock") return [];
  const route = await getAiStore().getRoute("tts");
  return route.providers.map((e) => e.model).filter((m) => m !== realModel(model));
}

export function resetVoiceCaches(): void {
  specCache = null;
  libCache.clear();
}

// ---------------- один клип ----------------

const inflight = new Map<string, Promise<ClipRow | null>>();

export interface ClipRequest {
  kind: ClipKind;
  /** Что на экране / в банке */
  text: string;
  /** Что уходит в синтез */
  synthText: string;
  spec: VoiceSpec;
  take?: number;
  familyId?: string | null;
  /** Крайний срок синтеза (мс эпохи): серверная пачка библиотеки не ждёт дольше своей функции. По умолчанию — 55 с. */
  deadline?: number;
  /**
   * Г1: язык фразы не ru — стиль синтеза на этом языке (settings.ts → LANG_STYLES) вместо русского стиля выбора; он же — в хэше
   * клипа. Нет / ru — как раньше (русский путь не меняется).
   */
  lang?: LibraryLang | null;
}

/** Г1: спецификация голоса запроса — стиль на языке фразы (ru — spec как есть). */
export const reqSpec = (req: Pick<ClipRequest, "spec" | "lang">): VoiceSpec => specForLang(req.spec, req.lang);

/**
 * Итоговый MP3 (публичный или приватный бакет — по kind) и оригинал провайдера (только приватный). А4-2 (#1021): клип семьи —
 * в папке семьи (`<семья>/clips/…`): шифруется ключом семьи (EncryptedObjectStore) и уходит вместе с ней при удалении.
 * Общие системные клипы — `clips/…`, как были. Старые клипы семьи по старым путям читаются как раньше (путь — в строке).
 */
export function clipPath(hash: string, familyId?: string | null): string {
  return `${familyId ? `${familyId.toLowerCase()}/` : ""}clips/${hash.slice(0, 2)}/${hash}.mp3`;
}
export function origPath(hash: string, familyId?: string | null): string {
  return `${familyId ? `${familyId.toLowerCase()}/` : ""}orig/${hash.slice(0, 2)}/${hash}.wav`;
}

/** Библиотека и пробы — тексты банка без данных семьи: публичный бакет, постоянная ссылка. Живое и слова семьи — приватно. */
export const isPublicKind = (kind: ClipKind) => kind === "library" || kind === "audition";

/**
 * А4-2 (#1021): чей это клип. Живой синтез и слова семьи (голос или текст семьи) при включённом шифровании файлов (флаг
 * files_enc + ключи) — семьи; библиотека, пробы и всё без семьи — общие. Шифрование выключено — как раньше (общий хэш).
 */
export function clipFamily(req: Pick<ClipRequest, "kind" | "familyId">): string | null {
  if (!req.familyId || isPublicKind(req.kind) || !filesEncActive()) return null;
  return req.familyId.toLowerCase();
}

/** Хэш клипа запроса: общий — по фразе; клип семьи — по фразе и семье. */
export function requestHash(req: ClipRequest): { hash: string; legacy: string | null; family: string | null } {
  const base = clipHash(req.synthText, reqSpec(req), req.take ?? 0, langCodeOf(req.lang));
  const family = clipFamily(req);
  return family ? { hash: familyClipHash(base, family), legacy: base, family } : { hash: base, legacy: null, family: null };
}

/** Обработать WAV провайдера (lib/voice/audio.ts) и положить итоговый MP3; поля строки voice_clips. */
async function storeProcessed(store: VoiceStore, hash: string, kind: ClipKind, wav: Buffer, familyId: string | null = null): Promise<Partial<ClipRow>> {
  const p = await processVoice(wav);
  const pub = isPublicKind(kind) && !familyId;
  const path = clipPath(hash, familyId);
  await store.upload(pub ? "public" : "private", path, p.bytes, p.mime);
  return {
    path,
    public: pub,
    mime: p.mime,
    bytes: p.bytes.length,
    duration_ms: Math.round(p.stats.durationSec * 1000),
    audio_version: AUDIO_VERSION,
    audio: p.stats as unknown as Record<string, unknown>,
  };
}

/**
 * Старая фраза (сырой WAV до обработки или прошлая версия обработки) → та же обработка, что у новых: из оригинала,
 * без нового синтеза и без денег. Ошибка — фраза остаётся как была.
 */
export async function upgradeClip(clip: ClipRow, store: VoiceStore = getVoiceStore()): Promise<ClipRow> {
  if (clip.status !== "ready" || (clip.audio_version ?? 0) >= AUDIO_VERSION) return clip;
  const src = clip.orig_path ?? clip.path; // до обработки path и был оригиналом (WAV в приватном бакете)
  if (!src) return clip;
  try {
    const wav = await store.download("private", src);
    // клип семьи остаётся в папке семьи; старые клипы (`clips/…`) — где были
    const processed = await storeProcessed(store, clip.hash, clip.kind, wav, familyOfPath(src));
    // замер синтеза, провайдер (#632), высота голоса и версия проверки ([П3]) — сведения об оригинале, а не об обработке:
    // переобработка их не стирает
    const was = (clip.audio ?? {}) as Record<string, unknown>;
    const kept = Object.fromEntries(["synthMs", "provider", "f0", "check_v"].filter((k) => was[k] !== undefined).map((k) => [k, was[k]]));
    const patch = { ...processed, audio: { ...processed.audio, ...kept }, orig_path: src };
    await store.updateClip(clip.hash, patch);
    return { ...clip, ...patch };
  } catch (e) {
    console.warn("[voice] переобработка:", (e as Error).message.slice(0, 300));
    return clip;
  }
}

/** Переобработать пачку старых файлов (кнопка в /admin/voice): сколько обработано и сколько осталось. */
export async function upgradeStaleBatch(limit = 20, store: VoiceStore = getVoiceStore()): Promise<{ done: number; left: number }> {
  const stale = await store.staleClips(AUDIO_VERSION, limit);
  let done = 0;
  for (const c of stale) if (((await upgradeClip(c, store)).audio_version ?? 0) >= AUDIO_VERSION) done++;
  const left = (await store.staleClips(AUDIO_VERSION, 1000)).length;
  return { done, left };
}

/** Фраза библиотеки, синтезированная раньше живым путём (приватный бакет), — копия итога в публичный бакет. */
export async function promoteClip(clip: ClipRow, store: VoiceStore = getVoiceStore()): Promise<ClipRow> {
  if (clip.public || clip.status !== "ready" || !clip.path || (clip.audio_version ?? 0) < AUDIO_VERSION) return clip;
  if (familyOfPath(clip.path)) return clip; // А4-2: клип семьи в общий публичный бакет не переносится никогда
  try {
    const bytes = await store.download("private", clip.path);
    await store.upload("public", clip.path, bytes, clip.mime ?? "audio/mpeg");
    await store.updateClip(clip.hash, { public: true });
    return { ...clip, public: true };
  } catch (e) {
    console.warn("[voice] перенос в публичный бакет:", (e as Error).message.slice(0, 300));
    return clip;
  }
}

/** Ссылка на итоговый файл фразы: публичный бакет — постоянная, приватный — подписанная. */
export function fileOf(c: Pick<ClipRow, "path" | "public">): { bucket: "public" | "private"; path: string } | null {
  return c.path ? { bucket: c.public ? "public" : "private", path: c.path } : null;
}

/** Синтезировать фразу (если её никто не синтезирует), положить файл в бакет, отметить ready. Ошибка → failed, null. */
function synthesize(store: VoiceStore, req: ClipRequest, hash: string, family: string | null = null): Promise<ClipRow | null> {
  const running = inflight.get(hash);
  if (running) return running;
  const spec = reqSpec(req);
  const p = (async () => {
    const row: ClipRow = {
      hash,
      kind: req.kind,
      text: req.text,
      synth_text: req.synthText,
      voice: spec.voice,
      style: spec.style,
      model: spec.model,
      take: req.take ?? 0,
      status: "pending",
      family_id: req.familyId ?? null,
    };
    if (!(await store.claimClip(row, STALE_PENDING_MS))) return null; // синтезирует другой запрос / уже готово
    try {
      const t0 = Date.now();
      await mockLiveDelay(req);
      const res = await ai.runWithMeta(
        "tts",
        // Г3 (#1631): язык фразы не ru — во вход tts (Vertex → speechConfig.languageCode); ru — вход прежний
        { text: req.synthText, voice: spec.voice, style: spec.style, ...(langCodeOf(req.lang) ? { lang: req.lang as StyleLang } : {}) },
        { ...(req.familyId ? { familyId: req.familyId } : {}), deadline: Math.min(Date.now() + 55_000, req.deadline ?? Infinity), avoidModels: await onlyModel(req.spec.model) },
      );
      const wav = Buffer.from(res.output.audioBase64, "base64");
      // оригинал — для переобработки и пар «оригинал → итог»; итог — обработанный MP3 (чистота, громкость, размер)
      const [, processed] = await Promise.all([store.upload("private", origPath(hash, family), wav, res.output.mimeType), storeProcessed(store, hash, req.kind, wav, family)]);
      const synthMs = Date.now() - t0; // замер: сколько провайдер синтезировал фразу (цель — живой вопрос за 4 с)
      const done: Partial<ClipRow> = {
        status: "ready",
        ...processed,
        // provider (#632) — через кого синтезирован дубль (vertex / gemini / …): в /admin/voice видно, чем сделан каждый
        audio: { ...processed.audio, synthMs, provider: res.provider },
        orig_path: origPath(hash, family),
        used_model: res.model,
        error: null,
      };
      await store.updateClip(hash, done);
      return { ...row, ...done } as ClipRow;
    } catch (e) {
      // хвост А1в: в voice_clips.error и лог — код и техническое описание, не текст исключения (в нём бывает текст фразы)
      const msg = errorText(e);
      console.warn("[voice] синтез не удался:", msg);
      await store.updateClip(hash, { status: "failed", error: msg }).catch(() => {});
      return null;
    }
  })().finally(() => inflight.delete(hash));
  inflight.set(hash, p);
  return p;
}

/** Ждать, пока фраза станет ready (синтезирует другой запрос / инстанс). */
async function waitReady(store: VoiceStore, hash: string, ms: number): Promise<ClipRow | null> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    await sleep(Math.min(POLL_MS, Math.max(0, until - Date.now())));
    const r = (await store.getClips([hash])).get(hash);
    if (r?.status === "ready") return r;
    if (!r || r.status === "failed") return null;
  }
  return null;
}

export interface Ensured {
  clip: ClipRow | null;
  /** Синтез, начатый этим вызовом, — держать функцию живой через after() */
  background: Promise<unknown> | null;
}

/** Готовая фраза из кэша или синтез; ждём не дольше waitMs (0 — не ждём, только запускаем). */
export async function ensureClip(req: ClipRequest, waitMs: number, store: VoiceStore = getVoiceStore()): Promise<Ensured> {
  const { hash, legacy, family } = requestHash(req);
  const rows = await store.getClips(legacy ? [hash, legacy] : [hash]);
  const row = rows.get(hash);
  if (row?.status === "ready") return { clip: row, background: null };
  // А4-2 (#1021): совместимость — готовый клип этой фразы по старому общему хэшу играет, пока нет клипа семьи (без нового
  // синтеза и без денег). Новые клипы семьи — только в папке семьи.
  const old = legacy ? rows.get(legacy) : undefined;
  if (old?.status === "ready") return { clip: old, background: null };
  const fresh = row?.status === "pending" && Date.now() - Date.parse(row.updated_at ?? "") < STALE_PENDING_MS;
  if (fresh && !inflight.has(hash)) return { clip: waitMs > 0 ? await waitReady(store, hash, waitMs) : null, background: null };
  const p = synthesize(store, req, hash, family);
  if (waitMs <= 0) return { clip: null, background: p };
  const t0 = Date.now();
  const clip = await Promise.race([p, sleep(waitMs).then(() => undefined)]);
  if (clip) return { clip, background: p };
  // null — занять не вышло (синтезирует другой инстанс) или не удалось: ждём чужой синтез остаток времени
  const left = waitMs - (Date.now() - t0);
  if (clip === null && left > 0) return { clip: await waitReady(store, hash, left), background: p };
  return { clip: null, background: p };
}

// ---------------- произношение слов семьи ----------------

/** Формы произношения слов семьи из family_word_voice (нет строки — правило букв, оно и так применяется ко всему тексту). */
export async function familySays(familyId: string | null | undefined, store: VoiceStore = getVoiceStore()): Promise<WordSay[]> {
  if (!familyId) return [];
  try {
    return (await store.listWords(familyId)).map((w) => ({ word: w.word, say: w.say }));
  } catch (e) {
    console.warn("[voice] произношение семьи:", (e as Error).message);
    return [];
  }
}

/** Текст для синтеза: формы слов семьи + правило букв. */
export async function synthTextFor(text: string, familyId: string | null | undefined, store: VoiceStore = getVoiceStore()): Promise<string> {
  return pronounceText(text, await familySays(familyId, store));
}

const PRONOUNCE_BATCH = 40;

/**
 * Заполнить «как произносить» для слов словаря семьи (люди, места, слова семьи): сначала правило по буквам (сразу,
 * source rule), потом ударение шагом ИИ pronounce (source ai). Ручную правку (manual) не трогаем. `onlyIn` — только
 * слова, которые встречаются в этом тексте (путь озвучки), без него — все (кнопка в /admin/voice).
 */
export async function fillPronunciations(
  familyId: string,
  opts: { onlyIn?: string; ai?: boolean } = {},
  store: VoiceStore = getVoiceStore(),
): Promise<{ added: number; stressed: number; failed: boolean }> {
  const entities = await store.familyWords(familyId);
  if (!entities.length) return { added: 0, stressed: 0, failed: false };
  const known = new Map((await store.listWords(familyId)).map((w) => [w.word_key, w]));
  let pool = entities;
  if (opts.onlyIn) {
    const hit = new Set(wordsInText(opts.onlyIn, entities.map((e) => e.name)).map(wordKey));
    pool = entities.filter((e) => hit.has(wordKey(e.name)));
  }
  const fresh: WordRow[] = [];
  const seen = new Set<string>();
  for (const e of pool) {
    const k = wordKey(e.name);
    if (known.has(k) || seen.has(k)) continue;
    seen.add(k);
    fresh.push({ family_id: familyId, word: e.name, word_key: k, lang: "ru", say: ruRule(e.name), source: "rule" });
  }
  if (fresh.length) await store.upsertWords(fresh);
  if (opts.ai === false) return { added: fresh.length, stressed: 0, failed: false };

  const kindOf = new Map(pool.map((e) => [wordKey(e.name), e.kind]));
  const todo = [...[...known.values()].filter((w) => w.source === "rule" && kindOf.has(w.word_key)), ...fresh].slice(0, PRONOUNCE_BATCH);
  if (!todo.length) return { added: fresh.length, stressed: 0, failed: false };
  try {
    const out = await ai.run(
      "pronounce",
      { lang: "ru", words: todo.map((w) => ({ word: w.word, kind: kindOf.get(w.word_key) ?? "word", hint: ruRule(w.word) })) },
      { familyId },
    );
    const byWord = new Map(out.words.map((w) => [wordKey(w.word), w.say]));
    const stressed: WordRow[] = [];
    for (const w of todo) {
      const say = acceptSay(ruRule(w.word), byWord.get(w.word_key) ?? "");
      if (say) stressed.push({ ...w, say, source: "ai" });
    }
    await store.upsertWords(stressed);
    return { added: fresh.length, stressed: stressed.length, failed: false };
  } catch (e) {
    console.warn("[voice] ударение (pronounce):", (e as Error).message.slice(0, 300));
    return { added: fresh.length, stressed: 0, failed: true };
  }
}

// ---------------- библиотека ----------------

const libCache = new Map<string, { at: number; rows: Map<string, LibraryRow> }>();

async function libraryRows(spec: VoiceSpec, store: VoiceStore, fresh = false): Promise<Map<string, LibraryRow>> {
  const key = specKey(spec);
  const hit = libCache.get(key);
  if (!fresh && hit && Date.now() - hit.at < 60_000) return hit.rows;
  const rows = new Map((await store.listLibrary(key)).map((r) => [r.text_key, r]));
  libCache.set(key, { at: Date.now(), rows });
  return rows;
}

/**
 * Хэши дублей фразы библиотеки в раунде. Текст для синтеза — по правилу букв (как у живого синтеза без слов семьи).
 * Г1: стиль — на языке фразы (`lang`; не задан — по тексту, nativeLangOf; русская фраза — стиль выбора, прежние хэши).
 */
export function libraryTakeHashes(text: string, spec: VoiceSpec, round: number, lang: LibraryLang | null = nativeLangOf(text)): string[] {
  const s = specForLang(spec, lang);
  return takeNumbers(round).map((t) => clipHash(librarySynthText(text), s, t, langCodeOf(lang)));
}

/**
 * Г1: строка библиотеки фразы не по-русски, сделанная до стиля на языке фразы (дубли — с русским стилем), — устарела: для
 * генерации и админки её нет (будет новый раунд 0 с новыми дублями). Продукт (planSpeech, libraryLinks, аудиокнига) играет
 * её прежний дубль, пока новая строка не заменит её (staging — voice-library, прод — voice-promote по команде Данила).
 */
export function freshLibraryRow<R extends Pick<LibraryRow, "takes" | "round">>(t: Pick<LibraryText, "text" | "lang">, row: R | undefined | null, spec: VoiceSpec): R | null {
  if (!row) return null;
  if (!t.lang) return row; // русская фраза — как раньше
  // Г2: слот дубля мог перейти на повтор (не прошёл автопроверку → номер дубля + RETAKE_STRIDE × n) — тоже стиль на языке фразы
  const s = specForLang(spec, t.lang);
  const synth = librarySynthText(t.text);
  const base = takeNumbers(row.round);
  const code = langCodeOf(t.lang);
  const ok = (h: string, i: number) => Array.from({ length: CHECK_ATTEMPTS }, (_, n) => clipHash(synth, s, retakeNumber(base[i]!, n), code)).includes(h);
  return row.takes.length === base.length && row.takes.every(ok) ? row : null;
}

/** Какой дубль играет продукт: выбранный, иначе первый. */
export function playingTake(row: Pick<LibraryRow, "takes" | "chosen">): string | null {
  return row.takes[row.chosen ?? 0] ?? row.takes[0] ?? null;
}

// ---------------- озвучка для клиента ----------------

export interface SpeechPart {
  kind: "library" | "live";
  text: string;
  /** Ссылка на итоговый MP3; null — живой синтез ещё не готов */
  url: string | null;
  /** Синтез упал (не «ещё идёт») — клиенту ждать нечего */
  failed?: boolean;
}

export interface SpeechPlan {
  /** Ссылки по порядку, если готово всё; иначе null */
  urls: string[] | null;
  parts: SpeechPart[];
  background: Promise<unknown>[];
}

/**
 * Текст вопроса → куски со ссылками по порядку. Куски из библиотеки — выбранный дубль (готов сразу, постоянная ссылка);
 * остальное — живой синтез с формами произношения слов семьи, ждём не дольше waitMs. Старые файлы (до обработки звука)
 * по дороге переобрабатываются.
 */
export async function planSpeech(
  text: string,
  /** Л4c (#1352): `lang` — язык вопросов рассказчика не ru: живой синтез текста как есть (без русских форм произношения) */
  opts: { familyId?: string | null; waitMs?: number; lang?: LibraryLang } = {},
  store: VoiceStore = getVoiceStore(),
): Promise<SpeechPlan> {
  const spec = await currentSpec(store);
  const lib = await libraryRows(spec, store);
  const known = libraryKeySet();
  const segments = segmentText(text, (k) => known.has(k) && lib.has(k));
  const says = await familySays(opts.familyId, store);
  const waitMs = Math.max(0, Math.min(opts.waitMs ?? SERVER_WAIT_MS, MAX_SERVER_WAIT_MS));

  // готовность дублей библиотеки — одним запросом
  const libHashes = segments.flatMap((s) => (s.kind === "library" ? [playingTake(lib.get(s.key)!)].filter((h): h is string => Boolean(h)) : []));
  const libClips = libHashes.length ? await store.getClips(libHashes) : new Map<string, ClipRow>();

  const background: Promise<unknown>[] = [];
  const liveTake = await mockLiveTake(opts.familyId); // 0; только e2e «медленная семья» (mock) — свой дубль
  const resolved = await Promise.all(
    segments.map(async (s): Promise<{ kind: "library" | "live"; text: string; clip: ClipRow | null; failed: boolean }> => {
      if (s.kind === "library") {
        const h = playingTake(lib.get(s.key)!);
        const clip = h ? libClips.get(h) : undefined;
        if (clip?.status === "ready") return { kind: "library", text: s.text, clip: await upgradeClip(clip, store), failed: false };
      }
      // живой синтез (или дубль библиотеки ещё не готов — тот же текст первым дублем)
      const synthText = opts.lang || isKkLibraryText(s.text) ? s.text : pronounceText(s.text, says);
      // Г1: язык фразы — язык вопросов рассказчика; без него — по тексту (kk и фразы каталога с подстановкой), русская — null
      const lang = opts.lang ?? nativeLangOf(s.text);
      const req: ClipRequest = { kind: "live", text: s.text, synthText, spec, take: liveTake, familyId: opts.familyId ?? null, ...(lang ? { lang } : {}) };
      const r = await ensureClip(req, waitMs, store);
      if (r.background) background.push(r.background);
      const ready = r.clip?.status === "ready" ? await upgradeClip(r.clip, store) : null;
      const { hash } = requestHash(req);
      const failed = !ready && (await store.getClips([hash])).get(hash)?.status === "failed";
      return { kind: "live", text: s.text, clip: ready, failed };
    }),
  );
  const files = resolved.flatMap((p) => (p.clip ? [fileOf(p.clip)].filter((f): f is NonNullable<typeof f> => f !== null) : []));
  const links = files.length ? await store.urls(files) : new Map<string, string>();
  const parts: SpeechPart[] = resolved.map((p) => ({
    kind: p.kind,
    text: p.text,
    url: p.clip?.path ? (links.get(p.clip.path) ?? null) : null,
    ...(p.failed ? { failed: true } : {}),
  }));
  const urls = parts.length && parts.every((p) => p.url) ? parts.map((p) => p.url!) : null;
  return { urls, parts, background };
}

/**
 * Предзагрузка (#572): готовые куски библиотеки для текстов, которые, скорее всего, прозвучат следующими (вопросы
 * костяка, мостики). Только библиотека — живое заранее не синтезируем. Ответ: фраза → постоянная ссылка.
 */
export async function libraryLinks(texts: readonly string[], store: VoiceStore = getVoiceStore()): Promise<{ text: string; url: string }[]> {
  const spec = await currentSpec(store);
  const lib = await libraryRows(spec, store);
  const known = libraryKeySet();
  const pieces = new Map<string, string>(); // text → hash играющего дубля
  for (const t of texts) {
    for (const s of segmentText(t, (k) => known.has(k) && lib.has(k))) {
      if (s.kind !== "library") continue;
      const h = playingTake(lib.get(s.key)!);
      if (h) pieces.set(s.text, h);
    }
  }
  if (!pieces.size) return [];
  const clips = await store.getClips([...pieces.values()]);
  const ready = [...pieces].flatMap(([text, h]) => {
    const c = clips.get(h);
    return c?.status === "ready" && (c.audio_version ?? 0) >= AUDIO_VERSION && c.path ? [{ text, c }] : [];
  });
  const links = await store.urls(ready.map((r) => fileOf(r.c)!));
  return ready.flatMap((r) => {
    const url = links.get(r.c.path!);
    return url ? [{ text: r.text, url }] : [];
  });
}

/**
 * Подготовить озвучку заранее — сразу, как готов текст вопроса (ручки интервью): запустить живой синтез, не дожидаясь
 * клиента, и после него — ударения слов семьи (в фоне; ударение не меняет уже начатый синтез, им воспользуются
 * следующие вопросы). Ошибки не наружу: озвучка — не повод ронять интервью.
 */
export async function prepareSpeech(
  text: string,
  familyId: string | null,
  store: VoiceStore = getVoiceStore(),
  /** Л4c: язык вопросов не ru — синтез текста как есть (тот же хэш, что спросит экран с `lang`) */
  lang?: LibraryLang,
): Promise<void> {
  try {
    if (familyId && !lang) await fillPronunciations(familyId, { onlyIn: text, ai: false }, store); // правило букв — до синтеза
    const plan = await planSpeech(text, { familyId, waitMs: 0, ...(lang ? { lang } : {}) }, store);
    await Promise.allSettled(plan.background);
    if (familyId) await fillPronunciations(familyId, {}, store);
  } catch (e) {
    console.warn("[voice] подготовка озвучки:", (e as Error).message.slice(0, 300));
  }
}

// ---------------- админка: библиотека, пробы голосов, слова ----------------

export interface LibraryItemView extends LibraryText {
  row: LibraryRow | null;
  takes: (ClipRow | null)[];
}

export async function libraryView(store: VoiceStore = getVoiceStore()): Promise<{ spec: VoiceSpec; items: LibraryItemView[] }> {
  const spec = await currentSpec(store, true);
  const rows = await libraryRows(spec, store, true);
  const texts = libraryTexts();
  const hashes = texts.flatMap((t) => rows.get(t.key)?.takes ?? []);
  const clips = hashes.length ? await store.getClips(hashes) : new Map<string, ClipRow>();
  // Г2: итоги автопроверки дублей фраз не по-русски (отдельный запрос — горячий путь озвучки их не читает)
  const langHashes = texts.filter((t) => t.lang).flatMap((t) => rows.get(t.key)?.takes ?? []);
  if (langHashes.length) {
    for (const [h, chk] of await store.getChecks(langHashes)) {
      const c = clips.get(h);
      if (c) clips.set(h, { ...c, ...chk });
    }
    // Г4: оценки «звучит как носитель» — тем же отдельным запросом
    for (const [h, jd] of await store.getJudges(langHashes)) {
      const c = clips.get(h);
      if (c) clips.set(h, { ...c, ...jd });
    }
  }
  return {
    spec,
    items: texts.map((t) => {
      const row = freshLibraryRow(t, rows.get(t.key), spec); // Г1: дубли с русским стилем у фразы не по-русски — устарели
      return { ...t, row, takes: (row?.takes ?? []).map((h) => clips.get(h) ?? null) };
    }),
  };
}

async function pool<T>(items: readonly T[], size: number, fn: (x: T) => Promise<unknown>): Promise<void> {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]!);
    }),
  );
}

/**
 * Пачка генерации библиотеки: фразы без всех трёх готовых дублей — синтезировать недостающие (по 3 параллельно: у
 * preview-моделей TTS строгие лимиты в минуту). Возвращает, сколько осталось, — админка зовёт, пока не 0.
 */
export async function generateLibraryBatch(
  opts: { maxTexts?: number; only?: string } = {},
  store: VoiceStore = getVoiceStore(),
): Promise<{ total: number; ready: number; remaining: number; failed: number }> {
  const spec = await currentSpec(store, true);
  const rows = await libraryRows(spec, store, true);
  const texts = libraryTexts().filter((t) => !opts.only || t.key === opts.only);
  const all = texts.flatMap((t) => rows.get(t.key)?.takes ?? []);
  const clips = all.length ? await store.getClips(all) : new Map<string, ClipRow>();
  const isDone = (t: LibraryText) => {
    const r = freshLibraryRow(t, rows.get(t.key), spec);
    return Boolean(r && r.takes.length === 3 && r.takes.every((h) => clips.get(h)?.status === "ready"));
  };
  const todo = texts.filter((t) => !isDone(t)).slice(0, opts.maxTexts ?? 4);
  const newRows: LibraryRow[] = [];
  const jobs: ClipRequest[] = [];
  for (const t of todo) {
    let row = freshLibraryRow(t, rows.get(t.key), spec) ?? undefined;
    if (!row || row.takes.length !== 3) {
      row = { text_key: t.key, spec_key: specKey(spec), text: t.text, kind: t.kind, ref: t.ref, takes: libraryTakeHashes(t.text, spec, 0, t.lang ?? null), round: 0, chosen: null };
      newRows.push(row);
    }
    takeNumbers(row.round).forEach((take, i) => {
      if (clips.get(row!.takes[i]!)?.status !== "ready") jobs.push({ kind: "library", text: t.text, synthText: librarySynthText(t.text), spec, take, ...(t.lang ? { lang: t.lang } : {}) });
    });
  }
  await store.upsertLibrary(newRows);
  // готовые дубли старой обработки или из приватного бакета (фразу раньше синтезировал живой путь) — довести до студийных
  const touch = [...clips.values()].filter((c) => c.status === "ready" && ((c.audio_version ?? 0) < AUDIO_VERSION || !c.public));
  for (const c of touch) await promoteClip(await upgradeClip(c, store), store);
  let failed = 0;
  await pool(jobs, 3, async (j) => {
    const r = await ensureClip(j, 50_000, store);
    if (r.clip?.status !== "ready") failed++;
  });
  libCache.delete(specKey(spec));
  const after = await libraryRows(spec, store, true);
  const afterClips = await store.getClips(texts.flatMap((t) => after.get(t.key)?.takes ?? []));
  const ready = texts.filter((t) => {
    const r = freshLibraryRow(t, after.get(t.key), spec);
    return Boolean(r && r.takes.length === 3 && r.takes.every((h) => afterClips.get(h)?.status === "ready"));
  }).length;
  return { total: texts.length, ready, remaining: texts.length - ready, failed };
}

/** «Синтезировать заново»: следующий раунд — три новых дубля, выбор сбрасывается. */
export async function regenerateLibraryText(key: string, store: VoiceStore = getVoiceStore()): Promise<{ ok: boolean; failed: number }> {
  const spec = await currentSpec(store, true);
  const t = libraryTexts().find((x) => x.key === key);
  if (!t) return { ok: false, failed: 0 };
  const old = (await libraryRows(spec, store, true)).get(key);
  const round = old ? old.round + 1 : 0;
  await store.upsertLibrary([
    { text_key: key, spec_key: specKey(spec), text: t.text, kind: t.kind, ref: t.ref, takes: libraryTakeHashes(t.text, spec, round, t.lang ?? null), round, chosen: null },
  ]);
  libCache.delete(specKey(spec));
  const r = await generateLibraryBatch({ only: key, maxTexts: 1 }, store);
  return { ok: r.failed === 0, failed: r.failed };
}

/**
 * #762 «Пересинтезировать только их»: у названных фраз — следующий раунд (три новых дубля, выбор сбрасывается), без
 * синтеза: только строки библиотеки. Синтезирует их серверная генерация (lib/voice/library-job.ts) — остальные фразы уже
 * готовы, она возьмёт только эти. Возвращает, сколько фраз переведено на новый раунд.
 */
export async function nextRoundFor(keys: readonly string[], store: VoiceStore = getVoiceStore()): Promise<number> {
  const spec = await currentSpec(store, true);
  const rows = await libraryRows(spec, store, true);
  const want = new Set(keys);
  const next: LibraryRow[] = libraryTexts()
    .filter((t) => want.has(t.key))
    .map((t) => {
      const round = (rows.get(t.key)?.round ?? -1) + 1;
      return { text_key: t.key, spec_key: specKey(spec), text: t.text, kind: t.kind, ref: t.ref, takes: libraryTakeHashes(t.text, spec, round, t.lang ?? null), round, chosen: null };
    });
  if (next.length) await store.upsertLibrary(next);
  libCache.delete(specKey(spec));
  return next.length;
}

export async function chooseTake(key: string, take: number, store: VoiceStore = getVoiceStore()): Promise<boolean> {
  if (![0, 1, 2].includes(take)) return false;
  const spec = await currentSpec(store, true);
  const row = (await libraryRows(spec, store, true)).get(key);
  if (!row) return false;
  await store.upsertLibrary([{ ...row, chosen: take }]);
  libCache.delete(specKey(spec));
  return true;
}

/** Пробы голосов (#593): каждый кандидат (модель + голос) × пять фраз разной длины, текущий стиль. */
export async function auditionRequests(store: VoiceStore = getVoiceStore()): Promise<(Candidate & { items: ClipRequest[] })[]> {
  const base = await currentSpec(store, true);
  return CANDIDATES.map((c) => ({
    ...c,
    items: SAMPLE_QUESTIONS.map((q) => ({
      kind: "audition" as const,
      text: q,
      synthText: q,
      spec: { model: hashModel(c.model), voice: c.voice, style: base.style },
      take: 0,
    })),
  }));
}

/** Замер скорости кандидата: сколько провайдер синтезировал каждую из пяти фраз (мс), медиана, когда. */
export interface SpeedResult {
  samples: number[];
  median: number | null;
  failed: number;
  at: string;
}

export async function speedResults(store: VoiceStore = getVoiceStore()): Promise<Record<string, SpeedResult>> {
  const v = await store.getSetting("speed");
  return v && typeof v === "object" ? (v as Record<string, SpeedResult>) : {};
}

/**
 * Синтезировать пробы кандидата и замерить скорость (#593): пять фраз по очереди (не параллельно — как в интервью),
 * время провайдера на каждую. fresh — новые дубли (замер заново, без кэша); иначе готовые пробы не синтезируются
 * повторно, а в замер идут только новые. Пять фраз по ~5 с укладываются в 60 с функции.
 */
export async function measureCandidate(key: string, opts: { fresh?: boolean } = {}, store: VoiceStore = getVoiceStore()): Promise<SpeedResult | null> {
  const group = (await auditionRequests(store)).find((g) => g.key === key);
  if (!group) return null;
  const take = opts.fresh ? 1000 + (Math.floor(Date.now() / 1000) % 1_000_000) : 0;
  const samples: number[] = [];
  let failed = 0;
  for (const req of group.items) {
    const r = await ensureClip({ ...req, take }, 55_000, store);
    if (r.clip?.status !== "ready") {
      failed++;
      continue;
    }
    const ms = r.background ? (r.clip.audio as { synthMs?: number } | null)?.synthMs : undefined; // только что синтезирована
    if (typeof ms === "number") samples.push(ms);
  }
  const all = await speedResults(store);
  const prev = all[key];
  const merged = opts.fresh || !prev ? samples : [...prev.samples, ...samples].slice(-10);
  const result: SpeedResult = { samples: merged, median: percentile(merged, 0.5), failed, at: new Date().toISOString() };
  if (merged.length || failed) await store.setSetting("speed", { ...all, [key]: result });
  return result;
}

export interface AuditionItem {
  text: string;
  status: ClipRow["status"] | null;
  /** Итоговый MP3 */
  url: string | null;
  /** Оригинал провайдера (WAV) — для сравнения «оригинал → итог» */
  origUrl: string | null;
  audio: Record<string, unknown> | null;
  bytes: number | null;
  error: string | null;
}

export async function auditionView(store: VoiceStore = getVoiceStore()): Promise<(Candidate & { items: AuditionItem[]; speed: SpeedResult | null })[]> {
  const groups = await auditionRequests(store);
  const speed = await speedResults(store);
  const hashes = groups.flatMap((g) => g.items.map((i) => clipHash(i.synthText, i.spec, 0)));
  const clips = await store.getClips(hashes);
  // старые пробы (сырой WAV) — та же обработка, что у новых, без нового синтеза
  for (const [h, c] of clips) if (c.status === "ready" && (c.audio_version ?? 0) < AUDIO_VERSION) clips.set(h, await upgradeClip(c, store));
  const ready = [...clips.values()].filter((c) => c.status === "ready");
  const urls = await store.urls([
    ...ready.map((c) => fileOf(c)).filter((f): f is NonNullable<typeof f> => f !== null),
    ...ready.filter((c) => c.orig_path).map((c) => ({ bucket: "private" as const, path: c.orig_path! })),
  ]);
  return groups.map((g) => ({
    key: g.key,
    provider: g.provider,
    model: g.model,
    voice: g.voice,
    note: g.note,
    ...(g.shutdown ? { shutdown: g.shutdown } : {}),
    speed: speed[g.key] ?? null,
    items: g.items.map((i) => {
      const c = clips.get(clipHash(i.synthText, i.spec, 0)) ?? null;
      return {
        text: i.text,
        status: c?.status ?? null,
        url: c?.status === "ready" && c.path ? (urls.get(c.path) ?? null) : null,
        origUrl: c?.orig_path ? (urls.get(c.orig_path) ?? null) : null,
        audio: (c?.audio as Record<string, unknown> | null) ?? null,
        bytes: c?.bytes ?? null,
        error: c?.error ?? null,
      };
    }),
  }));
}

/** Пробы всех кандидатов (тест, локально): по очереди, как measureCandidate. В админке — по кандидату за вызов. */
export async function generateAuditions(key?: string, store: VoiceStore = getVoiceStore()): Promise<{ failed: number }> {
  let failed = 0;
  for (const g of (await auditionRequests(store)).filter((x) => !key || x.key === key)) failed += (await measureCandidate(g.key, {}, store))?.failed ?? 0;
  return { failed };
}

/** «Послушать» слово семьи: синтез его формы произношения тем же голосом (kind word). */
export async function wordClip(familyId: string, say: string, store: VoiceStore = getVoiceStore()): Promise<string | null> {
  const spec = await currentSpec(store);
  const r = await ensureClip({ kind: "word", text: say, synthText: say, spec, take: 0, familyId }, 30_000, store);
  const f = r.clip ? fileOf(r.clip) : null;
  if (!f) return null;
  return (await store.urls([f])).get(f.path) ?? null;
}
