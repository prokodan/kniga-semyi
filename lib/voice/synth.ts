import "server-only";
// #572: синтез вопросов интервью одним голосом. Вариант Б — студийная библиотека (3 дубля каждой неизменной фразы, играет
// выбранный); вариант Г — живой синтез остального (уточнения, вопросы с именами и местами) сразу, как готов текст.
// Кэш — по хэшу «текст для синтеза + голос + стиль + модель (+ дубль)» в voice_clips и бакете voice: повтор бесплатен.
// Синтез идёт через роутер ИИ (шаг tts) — расход в ai_usage. Произношение имён и мест — lib/voice/pronounce.ts.
import { ai, getAiMode, getAiStore } from "@/lib/ai";
import { libraryKeySet, libraryTexts, type LibraryText } from "./library-texts";
import { acceptSay, pronounceText, ruRule, wordKey, wordsInText, type WordSay } from "./pronounce";
import { CANDIDATE_VOICES, clipHash, parseChoice, SAMPLE_QUESTIONS, specKey, takeNumbers, type VoiceChoice, type VoiceSpec } from "./settings";
import { getVoiceStore, type ClipKind, type ClipRow, type LibraryRow, type VoiceStore, type WordRow } from "./store";
import { segmentText } from "./text";

/** Синтез, который висит в pending дольше, считаем умершим (функция Vercel живёт 60 с) — можно занять заново. */
export const STALE_PENDING_MS = 70_000;
/** Сколько сервер ждёт живой синтез внутри запроса клиента (клиент ждёт 1,5 с всего, с сетью). */
export const SERVER_WAIT_MS = 1_200;
const POLL_MS = 150;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------------- спецификация голоса ----------------

let specCache: { at: number; spec: VoiceSpec } | null = null;

/** Выбор Данила из voice_settings. */
export async function getVoiceChoice(store: VoiceStore = getVoiceStore()): Promise<VoiceChoice> {
  return parseChoice(await store.getSetting("voice"));
}

/** Модель, под которую считаем хэш: первая в маршруте tts (mock — "mock"). */
async function ttsModel(): Promise<string> {
  if (getAiMode() === "mock") return "mock";
  const route = await getAiStore().getRoute("tts");
  return route.providers[0]?.model ?? "none";
}

export async function currentSpec(store: VoiceStore = getVoiceStore(), fresh = false): Promise<VoiceSpec> {
  if (!fresh && specCache && Date.now() - specCache.at < 30_000) return specCache.spec;
  const spec = { ...(await getVoiceChoice(store)), model: await ttsModel() };
  specCache = { at: Date.now(), spec };
  return spec;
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
}

export function clipPath(hash: string): string {
  return `clips/${hash.slice(0, 2)}/${hash}.wav`;
}

/** Синтезировать фразу (если её никто не синтезирует), положить файл в бакет, отметить ready. Ошибка → failed, null. */
function synthesize(store: VoiceStore, req: ClipRequest, hash: string): Promise<ClipRow | null> {
  const running = inflight.get(hash);
  if (running) return running;
  const p = (async () => {
    const row: ClipRow = {
      hash,
      kind: req.kind,
      text: req.text,
      synth_text: req.synthText,
      voice: req.spec.voice,
      style: req.spec.style,
      model: req.spec.model,
      take: req.take ?? 0,
      status: "pending",
      family_id: req.familyId ?? null,
    };
    if (!(await store.claimClip(row, STALE_PENDING_MS))) return null; // синтезирует другой запрос / уже готово
    try {
      const res = await ai.runWithMeta(
        "tts",
        { text: req.synthText, voice: req.spec.voice, style: req.spec.style },
        { ...(req.familyId ? { familyId: req.familyId } : {}), deadline: Date.now() + 55_000 },
      );
      const bytes = Buffer.from(res.output.audioBase64, "base64");
      const path = clipPath(hash);
      await store.upload(path, bytes, res.output.mimeType);
      const done: Partial<ClipRow> = {
        status: "ready",
        path,
        mime: res.output.mimeType,
        bytes: bytes.length,
        duration_ms: Math.round((res.output.durationSec ?? 0) * 1000),
        used_model: res.model,
        error: null,
      };
      await store.updateClip(hash, done);
      return { ...row, ...done } as ClipRow;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.warn("[voice] синтез не удался:", msg.slice(0, 300));
      await store.updateClip(hash, { status: "failed", error: msg.slice(0, 500) }).catch(() => {});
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
  const hash = clipHash(req.synthText, req.spec, req.take ?? 0);
  const row = (await store.getClips([hash])).get(hash);
  if (row?.status === "ready") return { clip: row, background: null };
  const fresh = row?.status === "pending" && Date.now() - Date.parse(row.updated_at ?? "") < STALE_PENDING_MS;
  if (fresh && !inflight.has(hash)) return { clip: waitMs > 0 ? await waitReady(store, hash, waitMs) : null, background: null };
  const p = synthesize(store, req, hash);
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

/** Хэши дублей фразы библиотеки в раунде. Текст для синтеза — по правилу букв (как у живого синтеза без слов семьи). */
export function libraryTakeHashes(text: string, spec: VoiceSpec, round: number): string[] {
  return takeNumbers(round).map((t) => clipHash(ruRule(text), spec, t));
}

/** Какой дубль играет продукт: выбранный, иначе первый. */
export function playingTake(row: Pick<LibraryRow, "takes" | "chosen">): string | null {
  return row.takes[row.chosen ?? 0] ?? row.takes[0] ?? null;
}

// ---------------- озвучка для клиента ----------------

export interface SpeechPlan {
  /** Ссылки по порядку; null — что-то не успело: клиент играет голос браузера */
  urls: string[] | null;
  /** Куски: library — из библиотеки, live — живой синтез (для отладки и тестов) */
  parts: { kind: "library" | "live"; text: string; ready: boolean }[];
  background: Promise<unknown>[];
}

/**
 * Текст вопроса → ссылки на аудио по порядку. Куски из библиотеки — выбранный дубль (готов сразу); остальное — живой
 * синтез с формами произношения слов семьи, ждём не дольше waitMs. Не всё готово — urls: null (клиент не ждёт).
 */
export async function planSpeech(
  text: string,
  opts: { familyId?: string | null; waitMs?: number } = {},
  store: VoiceStore = getVoiceStore(),
): Promise<SpeechPlan> {
  const spec = await currentSpec(store);
  const lib = await libraryRows(spec, store);
  const known = libraryKeySet();
  const segments = segmentText(text, (k) => known.has(k) && lib.has(k));
  const says = await familySays(opts.familyId, store);
  const waitMs = opts.waitMs ?? SERVER_WAIT_MS;

  // готовность дублей библиотеки — одним запросом
  const libHashes = segments.flatMap((s) => (s.kind === "library" ? [playingTake(lib.get(s.key)!)].filter((h): h is string => Boolean(h)) : []));
  const libClips = libHashes.length ? await store.getClips(libHashes) : new Map<string, ClipRow>();

  const background: Promise<unknown>[] = [];
  const parts = await Promise.all(
    segments.map(async (s): Promise<{ kind: "library" | "live"; text: string; clip: ClipRow | null }> => {
      if (s.kind === "library") {
        const h = playingTake(lib.get(s.key)!);
        const clip = h ? libClips.get(h) : undefined;
        if (clip?.status === "ready") return { kind: "library", text: s.text, clip };
      }
      // живой синтез (или дубль библиотеки ещё не готов — тот же текст первым дублем)
      const synthText = pronounceText(s.text, says);
      const r = await ensureClip({ kind: "live", text: s.text, synthText, spec, take: 0, familyId: opts.familyId ?? null }, waitMs, store);
      if (r.background) background.push(r.background);
      return { kind: "live", text: s.text, clip: r.clip?.status === "ready" ? r.clip : null };
    }),
  );
  const ready = parts.every((p) => p.clip?.path);
  let urls: string[] | null = null;
  if (ready && parts.length) {
    const signed = await store.signedUrls(parts.map((p) => p.clip!.path!));
    const list = parts.map((p) => signed.get(p.clip!.path!));
    urls = list.every(Boolean) ? (list as string[]) : null;
  }
  return { urls, parts: parts.map((p) => ({ kind: p.kind, text: p.text, ready: Boolean(p.clip?.path) })), background };
}

/**
 * Подготовить озвучку заранее — сразу, как готов текст вопроса (ручки интервью): запустить живой синтез, не дожидаясь
 * клиента, и после него — ударения слов семьи (в фоне; ударение не меняет уже начатый синтез, им воспользуются
 * следующие вопросы). Ошибки не наружу: озвучка — не повод ронять интервью.
 */
export async function prepareSpeech(text: string, familyId: string | null, store: VoiceStore = getVoiceStore()): Promise<void> {
  try {
    if (familyId) await fillPronunciations(familyId, { onlyIn: text, ai: false }, store); // правило букв — до синтеза
    const plan = await planSpeech(text, { familyId, waitMs: 0 }, store);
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
  return {
    spec,
    items: texts.map((t) => {
      const row = rows.get(t.key) ?? null;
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
    const r = rows.get(t.key);
    return Boolean(r && r.takes.length === 3 && r.takes.every((h) => clips.get(h)?.status === "ready"));
  };
  const todo = texts.filter((t) => !isDone(t)).slice(0, opts.maxTexts ?? 4);
  const newRows: LibraryRow[] = [];
  const jobs: ClipRequest[] = [];
  for (const t of todo) {
    let row = rows.get(t.key);
    if (!row || row.takes.length !== 3) {
      row = { text_key: t.key, spec_key: specKey(spec), text: t.text, kind: t.kind, ref: t.ref, takes: libraryTakeHashes(t.text, spec, 0), round: 0, chosen: null };
      newRows.push(row);
    }
    takeNumbers(row.round).forEach((take, i) => {
      if (clips.get(row!.takes[i]!)?.status !== "ready") jobs.push({ kind: "library", text: t.text, synthText: ruRule(t.text), spec, take });
    });
  }
  await store.upsertLibrary(newRows);
  let failed = 0;
  await pool(jobs, 3, async (j) => {
    const r = await ensureClip(j, 50_000, store);
    if (r.clip?.status !== "ready") failed++;
  });
  libCache.delete(specKey(spec));
  const after = await libraryRows(spec, store, true);
  const afterClips = await store.getClips(texts.flatMap((t) => after.get(t.key)?.takes ?? []));
  const ready = texts.filter((t) => {
    const r = after.get(t.key);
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
    { text_key: key, spec_key: specKey(spec), text: t.text, kind: t.kind, ref: t.ref, takes: libraryTakeHashes(t.text, spec, round), round, chosen: null },
  ]);
  libCache.delete(specKey(spec));
  const r = await generateLibraryBatch({ only: key, maxTexts: 1 }, store);
  return { ok: r.failed === 0, failed: r.failed };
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

/** Пробы голосов: каждый кандидат × три одинаковых вопроса, текущий стиль. */
export async function auditionRequests(store: VoiceStore = getVoiceStore()): Promise<{ voice: string; note: string; items: ClipRequest[] }[]> {
  const base = await currentSpec(store, true);
  return CANDIDATE_VOICES.map((c) => ({
    ...c,
    items: SAMPLE_QUESTIONS.map((q) => ({ kind: "audition" as const, text: q, synthText: q, spec: { ...base, voice: c.voice }, take: 0 })),
  }));
}

export async function auditionView(store: VoiceStore = getVoiceStore()) {
  const groups = await auditionRequests(store);
  const hashes = groups.flatMap((g) => g.items.map((i) => clipHash(i.synthText, i.spec, 0)));
  const clips = await store.getClips(hashes);
  const urls = await store.signedUrls([...clips.values()].filter((c) => c.status === "ready" && c.path).map((c) => c.path!));
  return groups.map((g) => ({
    voice: g.voice,
    note: g.note,
    items: g.items.map((i) => {
      const c = clips.get(clipHash(i.synthText, i.spec, 0)) ?? null;
      return { text: i.text, status: c?.status ?? null, url: c?.path ? (urls.get(c.path) ?? null) : null, error: c?.error ?? null };
    }),
  }));
}

export async function generateAuditions(voice?: string, store: VoiceStore = getVoiceStore()): Promise<{ failed: number }> {
  const groups = (await auditionRequests(store)).filter((g) => !voice || g.voice === voice);
  let failed = 0;
  await pool(
    groups.flatMap((g) => g.items),
    3,
    async (req) => {
      const r = await ensureClip(req, 50_000, store);
      if (r.clip?.status !== "ready") failed++;
    },
  );
  return { failed };
}

/** «Послушать» слово семьи: синтез его формы произношения тем же голосом (kind word). */
export async function wordClip(familyId: string, say: string, store: VoiceStore = getVoiceStore()): Promise<string | null> {
  const spec = await currentSpec(store);
  const r = await ensureClip({ kind: "word", text: say, synthText: say, spec, take: 0, familyId }, 30_000, store);
  if (!r.clip?.path) return null;
  return (await store.signedUrls([r.clip.path])).get(r.clip.path) ?? null;
}
