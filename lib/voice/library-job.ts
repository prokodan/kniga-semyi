import "server-only";
// #578 / #596: генерация студийной библиотеки НА СЕРВЕРЕ, а не из вкладки. Ручка POST /api/voice/library (секрет таймеров
// CRON_SECRET, как у /api/cron/*) делает одну пачку в пределах 60 с функции; дальше — следующая пачка (цепочкой сама себя
// или её зовёт workflow voice-library). Состояние запуска — voice_settings, ключ `library_job` (новых таблиц нет).
//  - Продолжает с места: пачка каждый раз смотрит в базу, каких дублей нет, — закрытая вкладка или упавшая функция
//    ничего не теряют.
//  - Упавший дубль повторяем не больше MAX_RETRIES раз; дальше он «упал» до нового запуска (кнопка / workflow).
//  - Лимит провайдера в минуту (429) — не падение дубля, а «подождать»: пачка сразу перестаёт начинать новые дубли,
//    следующая — через минуту; попытки дубля на это не тратятся (на staging 02.12 так упали 6 дублей из 89). Пять пачек
//    подряд без единого нового дубля из-за лимита — запуск останавливается с понятной причиной.
//  - Дубли идут по одному, с темпом (PACE_*): параллельные вызовы провайдер режет лимитом, а подряд по одному проходят.
//  - Сначала — первый дубль КАЖДОЙ фразы, потом вторые, потом третьи: у ключа staging суточный лимит ≈ 100 запросов к
//    модели TTS (02.12 после 107-го удачного вызова — только отказы), и важнее, чтобы зазвучали все фразы (отклики,
//    фразы-ожидания, мостики), чем чтобы у первых вопросов было по три дубля. Запуск можно ограничить числом дублей на
//    фразу (takes: 1) — остаток суточного лимита останется живому интервью.
//  - Голос не меняется: синтез — только выбранной моделью (synth.ts → onlyModel, запасные модели маршрута исключены);
//    сменили голос или стиль посреди запуска — запуск останавливается, а не смешивает голоса.
import { getAiMode, getAiStore } from "@/lib/ai";
import { vertexProvider } from "@/lib/ai/providers/vertex";
import { priceOf } from "@/lib/ai/config";
import { errorText } from "@/lib/ai/error-code";
import { TTS_TOKENS_PER_SEC } from "@/lib/ai/providers/gemini";
import { getDbOrNull } from "@/lib/db";
import { AUDIO_VERSION } from "./audio";
import { ruRule } from "./pronounce";
import { specKey, takeNumbers, TAKES } from "./settings";
import { getVoiceStore, type ClipRow, type LibraryRow, type VoiceStore } from "./store";
import {
  currentSpec,
  ensureClip,
  libraryTakeHashes,
  libraryView,
  promoteClip,
  realModel,
  resetVoiceCaches,
  STALE_PENDING_MS,
  upgradeClip,
  type ClipRequest,
  type LibraryItemView,
} from "./synth";

export const JOB_KEY = "library_job";
/** Упавший дубль повторяем столько раз (всего попыток — на одну больше) */
export const MAX_RETRIES = 2;
/** Новые дубли пачка начинает первые столько мс; дальше только дожидается начатых */
export const BATCH_START_MS = 28_000;
/** К этому сроку от начала пачки синтез обязан закончиться (функция Vercel живёт 60 с) */
export const BATCH_HARD_MS = 52_000;
/** Пока идёт пачка, вторую не начинаем (кнопка и workflow одновременно); пачка умерла — аренда истекает сама */
export const BATCH_LEASE_MS = 58_000;
/**
 * Дубли синтезируем по одному, с шагом между стартами (темп). Замер staging 02.12: подряд по одному (пробы голосов) —
 * 17 и 12 вызовов без единого отказа; по три сразу — 81 удачный и 80 отказов 429 за 10 минут; по два сразу с минутной
 * паузой после отказа — 5 дублей за 6 минут. Темп подстраивается сам: отказ по лимиту — шаг × 1,5, чистая пачка — × 0,9.
 */
export const PACE_START_MS = 6_000;
export const PACE_MIN_MS = 4_000;
export const PACE_MAX_MS = 20_000;
/**
 * #632: темп, когда озвучку обслуживает Vertex AI (первая запись маршрута tts для модели голоса — vertex, провайдер включён,
 * ключ задан). Замер 03.12 (проба, прод): 130 вызовов подряд без паузы ≈ 24 в минуту — ни одного 429. Дубли по-прежнему
 * идут по одному, а один дубль занимает ≈ 4–5 с (синтез ≈ 2,4 с + обработка и загрузка), так что при шаге 2,5 с между
 * стартами выходит ≈ 12–14 в минуту — вдвое ниже проверенного. Упрёмся в лимит — шаг растёт так же (× 1,5).
 */
export const VERTEX_PACE_START_MS = 2_500;
export const VERTEX_PACE_MIN_MS = 1_000;
/** Столько пачек подряд только с отказами по лимиту (429) и без нового дубля — останавливаемся: лимит дня / ключ */
export const MAX_LIMITED = 5;
/** После отказа по лимиту в минуту следующую пачку звать не раньше чем через столько */
export const LIMIT_BACKOFF_MS = 60_000;
/** После обычного падения — через столько */
export const FAIL_BACKOFF_MS = 15_000;

/**
 * #632: озвучку этой моделью обслуживает Vertex — в маршруте tts первая запись с моделью голоса принадлежит vertex,
 * провайдер включён в настройках и ключ задан. Любая ошибка чтения настроек — «нет» (осторожный темп).
 */
export async function ttsOnVertex(model: string): Promise<boolean> {
  try {
    if (!vertexProvider.isConfigured()) return false;
    const store = getAiStore();
    const first = (await store.getRoute("tts")).providers.find((e) => e.model === realModel(model));
    if (first?.provider !== "vertex") return false;
    return (await store.getProviderSettings("vertex")).enabled;
  } catch {
    return false;
  }
}

/**
 * #762 «Единый голос»: каким путём пойдёт синтез этой моделью сейчас — первый рабочий провайдер маршрута tts с моделью
 * голоса (выключенный в настройках и vertex без ключа — пропускаем: роутер их тоже пропустит). Заглушка ИИ — «mock».
 * Маршрут не прочитали или записи с моделью нет — null (путь не проверяем).
 */
export async function ttsFirstProvider(model: string): Promise<string | null> {
  if (getAiMode() === "mock") return "mock";
  try {
    const store = getAiStore();
    for (const e of (await store.getRoute("tts")).providers) {
      if (e.model !== realModel(model)) continue;
      if (e.provider === "vertex" && !vertexProvider.isConfigured()) continue;
      if (!(await store.getProviderSettings(e.provider)).enabled) continue;
      return e.provider;
    }
  } catch {
    // настройки не прочитались — не знаем
  }
  return null;
}

/** Отказ по лимиту провайдера (роутер ИИ: «rate_limited: 429…», «остывает после 429») — ждать, а не считать падением. */
export const isRateLimited = (error: string | null | undefined) => /rate[_ ]limited|\b429\b|quota|RESOURCE_EXHAUSTED/i.test(error ?? "");
/** Столько падений за пачку — провайдеру плохо (лимит в минуту): новые дубли в этой пачке не начинаем */
export const BATCH_MAX_FAILS = 3;
/** Столько пачек подряд без единого нового дубля и без падений — останавливаемся (нечего ждать) */
export const MAX_STALLS = 3;
/** Запуск «идёт», но не обновлялся дольше — цепочка прервалась (админка предлагает продолжить) */
export const JOB_STALE_MS = 150_000;

export type JobStatus = "running" | "done" | "failed" | "stalled" | "stopped";
export type JobBy = "admin" | "workflow";

export interface LibraryProgress {
  /** Фраз в библиотеке (по коду) */
  total: number;
  /** Фраз, у которых готовы все дубли этого запуска (первые `takes` из трёх; по умолчанию — все три) */
  ready: number;
  /** Фраз, у которых готовы все три дубля */
  full: number;
  /** Фраз, которые уже звучат из библиотеки: готов играющий дубль (выбранный, а без выбора — первый) */
  playable: number;
  /** Фраз, у которых дубль упал и попытки исчерпаны */
  failed: number;
  /** Фраз, которые ещё синтезируются */
  remaining: number;
  takesTotal: number;
  takesReady: number;
  takesFailed: number;
}

export interface LibraryJob extends LibraryProgress {
  /** Сколько дублей на фразу делает этот запуск: 1–3 (сначала первые у всех фраз) */
  takes?: number;
  spec_key: string;
  /** Для показа: каким голосом идёт запуск */
  voice: string;
  model: string;
  status: JobStatus;
  by: JobBy;
  started_at: string;
  updated_at: string;
  /** Идёт пачка (аренда) — когда начата */
  batch_started_at: string | null;
  batches: number;
  stalls: number;
  /** Пачек подряд, где провайдер отказал по лимиту и ни один дубль не вышел */
  limited?: number;
  /** Темп: не чаще одного дубля в столько мс (подстраивается под лимит провайдера) */
  pace_ms?: number;
  /** Падения дублей в этом запуске: начало хэша → сколько раз упал */
  attempts: Record<string, number>;
  /** Дублей синтезировано этим запуском и секунд звука в них (для оценки цены) */
  synthesized: number;
  seconds: number;
  last_error: string | null;
  message: string | null;
  /**
   * Ключи фраз, ради которых запущен этот запуск (#762 «Пересинтезировать только их»): админка показывает ход именно по
   * ним — «готово N из M, ошибок K», а не по всей библиотеке. Нет — обычный запуск всей библиотеки.
   */
  focus?: string[];
}

/** Ход запуска по фразам focus: сколько их, у скольких готовы все дубли, у скольких дубль упал окончательно. */
export interface FocusProgress {
  total: number;
  ready: number;
  failed: number;
  remaining: number;
  takesFailed: number;
}

/** Все недостающие дубли синтезирует кто-то другой — столько ждём внутри пачки, прежде чем ответить «звать ещё» */
export const WAIT_PENDING_MS = 15_000;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const short = (hash: string) => hash.slice(0, 16);
const iso = (ms: number) => new Date(ms).toISOString();

/** Попытки дубля исчерпаны: упал первый раз и ещё MAX_RETRIES повторов. */
export const exhausted = (attempts: Readonly<Record<string, number>>, hash: string) => (attempts[short(hash)] ?? 0) > MAX_RETRIES;

/** Хэши трёх дублей фразы: из строки библиотеки, а если её ещё нет — первый раунд. */
function takeHashes(item: LibraryItemView, spec: { voice: string; style: string; model: string }): string[] {
  return item.row && item.row.takes.length === TAKES ? item.row.takes : libraryTakeHashes(item.text, spec, 0);
}

/** Сколько дублей на фразу просили: 1–3. */
export const depthOf = (takes: number | null | undefined) => Math.max(1, Math.min(TAKES, Math.round(Number(takes) || TAKES)));

/** Прогресс библиотеки по состоянию базы и счётчику падений запуска; depth — сколько дублей на фразу нужно запуску. */
export function progressOf(
  items: readonly LibraryItemView[],
  clips: ReadonlyMap<string, ClipRow>,
  attempts: Readonly<Record<string, number>>,
  spec: { voice: string; style: string; model: string },
  depth: number = TAKES,
): LibraryProgress {
  const p: LibraryProgress = { total: items.length, ready: 0, full: 0, playable: 0, failed: 0, remaining: 0, takesTotal: items.length * depth, takesReady: 0, takesFailed: 0 };
  for (const it of items) {
    const hashes = takeHashes(it, spec);
    const isReady = (h: string | undefined) => Boolean(h) && clips.get(h!)?.status === "ready";
    let ready = 0;
    let dead = 0;
    for (const h of hashes.slice(0, depth)) {
      if (isReady(h)) ready++;
      else if (exhausted(attempts, h)) dead++;
    }
    p.takesReady += ready;
    p.takesFailed += dead;
    if (hashes.every(isReady)) p.full++;
    if (isReady(hashes[it.row?.chosen ?? 0] ?? hashes[0])) p.playable++;
    if (ready === depth) p.ready++;
    else if (ready + dead === depth) p.failed++;
    else p.remaining++;
  }
  return p;
}

function parseJob(v: unknown): LibraryJob | null {
  if (!v || typeof v !== "object") return null;
  const j = v as Partial<LibraryJob>;
  if (typeof j.spec_key !== "string" || typeof j.status !== "string" || typeof j.started_at !== "string") return null;
  return { ...(j as LibraryJob), attempts: j.attempts && typeof j.attempts === "object" ? j.attempts : {} };
}

export async function getLibraryJob(store: VoiceStore = getVoiceStore()): Promise<LibraryJob | null> {
  return parseJob(await store.getSetting(JOB_KEY));
}

/** Запуск идёт: статус running и обновлялся недавно (иначе цепочка прервалась — можно продолжить). */
export function jobAlive(job: LibraryJob | null, now = Date.now()): boolean {
  return Boolean(job && job.status === "running" && now - Date.parse(job.updated_at) < JOB_STALE_MS);
}

interface Snapshot {
  spec: { voice: string; style: string; model: string };
  items: LibraryItemView[];
  clips: Map<string, ClipRow>;
}

async function snapshot(store: VoiceStore, only?: readonly string[]): Promise<Snapshot> {
  resetVoiceCaches();
  const view = await libraryView(store);
  const spec = view.spec;
  const items = only ? view.items.filter((it) => only.includes(it.key)) : view.items;
  // дубли фраз, у которых строки библиотеки ещё нет (первый раунд), могли синтезироваться раньше — смотрим и их
  const hashes = items.flatMap((it) => takeHashes(it, spec));
  const clips = hashes.length ? await store.getClips(hashes) : new Map<string, ClipRow>();
  return { spec, items, clips };
}

function freshJob(snap: Snapshot, by: JobBy, now: number, takes: number = TAKES): LibraryJob {
  return {
    takes: depthOf(takes),
    spec_key: specKey(snap.spec),
    voice: snap.spec.voice,
    model: snap.spec.model,
    status: "running",
    by,
    started_at: iso(now),
    updated_at: iso(now),
    batch_started_at: null,
    batches: 0,
    stalls: 0,
    limited: 0,
    attempts: {},
    synthesized: 0,
    seconds: 0,
    last_error: null,
    message: null,
    ...progressOf(snap.items, snap.clips, {}, snap.spec, depthOf(takes)),
  };
}

/**
 * Начать запуск (кнопка «Запустить на сервере», первый вызов workflow): счётчик падений — с нуля, упавшие дубли получают
 * новые попытки. Запуск того же голоса уже идёт — не трогаем его (продолжится как есть).
 */
export async function startLibraryJob(
  by: JobBy,
  store: VoiceStore = getVoiceStore(),
  now = Date.now(),
  takes: number = TAKES,
  focus?: readonly string[],
): Promise<LibraryJob> {
  const snap = await snapshot(store);
  const old = await getLibraryJob(store);
  if (old && old.spec_key === specKey(snap.spec) && jobAlive(old, now)) {
    if (!focus?.length) return old;
    // запуск уже идёт (возьмёт и эти фразы — пачка каждый раз смотрит в базу): только запомнить, за чьим ходом следить
    const next: LibraryJob = { ...old, focus: [...new Set([...(old.focus ?? []), ...focus])] };
    await store.setSetting(JOB_KEY, next);
    return next;
  }
  const job = freshJob(snap, by, now, takes);
  if (focus?.length) job.focus = [...new Set(focus)];
  if (job.remaining === 0) job.status = job.failed ? "failed" : "done";
  await store.setSetting(JOB_KEY, job);
  return job;
}

/** Остановить запуск (кнопка): следующая пачка не начнётся; начатые дубли досинтезируются. */
export async function stopLibraryJob(store: VoiceStore = getVoiceStore(), now = Date.now()): Promise<LibraryJob | null> {
  const job = await getLibraryJob(store);
  if (!job || job.status !== "running") return job;
  const next: LibraryJob = { ...job, status: "stopped", message: "Остановлено кнопкой.", updated_at: iso(now) };
  await store.setSetting(JOB_KEY, next);
  return next;
}

export interface BatchResult {
  job: LibraryJob;
  /** Есть что синтезировать дальше — звать следующую пачку */
  more: boolean;
  /** Идёт другая пачка — подождать и спросить снова */
  busy: boolean;
  /** Перед следующей пачкой подождать столько мс: были падения (15 с) или лимит провайдера в минуту (60 с); 0 — сразу */
  backoffMs: number;
  batch: { synthesized: number; failed: number; limited: number; ms: number };
}

export interface BatchOptions {
  by?: JobBy;
  /** Начать новый запуск, если прежний закончен или прерван (сбросить счётчик падений) */
  start?: boolean;
  /** Сколько дублей на фразу делает новый запуск (1–3, по умолчанию 3); у продолжения — как у запуска */
  takes?: number;
  /** Часы и сроки — для тестов */
  now?: () => number;
  startMs?: number;
  hardMs?: number;
  sleep?: (ms: number) => Promise<void>;
  /** Шаг между стартами дублей (тесты); по умолчанию — темп запуска, а с заглушкой ИИ — 0 */
  paceMs?: number;
  /** Озвучку обслуживает Vertex (тесты); по умолчанию — по маршруту tts и настройкам провайдера */
  vertex?: boolean;
  /** Только эти фразы (ключи) — для тестов: вся библиотека — сотни дублей */
  only?: readonly string[];
}

/**
 * Одна пачка генерации: дубли, которых нет (нет строки, упал и попытки остались, завис в pending), — синтезировать по
 * одному, не чаще темпа, пока не выйдет время пачки. Возвращает прогресс и «звать ли ещё».
 */
export async function runLibraryBatch(opts: BatchOptions = {}, store: VoiceStore = getVoiceStore()): Promise<BatchResult> {
  const clock = opts.now ?? Date.now;
  const t0 = clock();
  const none = { synthesized: 0, failed: 0, limited: 0, ms: 0 };
  const snap = await snapshot(store, opts.only);
  const key = specKey(snap.spec);
  let job = await getLibraryJob(store);

  if (!job || (opts.start && !(job.spec_key === key && jobAlive(job, t0)))) {
    // первого запуска ещё не было, или просили новый (прежний закончен / прерван / другим голосом): счётчик падений — с нуля
    job = freshJob(snap, opts.by ?? job?.by ?? "admin", t0, opts.takes);
  } else if (job.spec_key !== key) {
    // голос или стиль сменили посреди запуска — не смешиваем: старый запуск останавливаем, новый — только явно
    if (job.status === "running") {
      job = { ...job, status: "stopped", batch_started_at: null, message: "Голос или стиль сменили — запустите генерацию заново.", updated_at: iso(t0) };
      await store.setSetting(JOB_KEY, job);
    }
    return { job, more: false, busy: false, backoffMs: 0, batch: none };
  } else if (job.status !== "running") {
    // закончен / остановлен, а «start» не просили — только обновить цифры (что-то могли досинтезировать руками)
    const p = progressOf(snap.items, snap.clips, job.attempts, snap.spec, depthOf(job.takes));
    return { job: { ...job, ...p }, more: false, busy: false, backoffMs: 0, batch: none };
  }

  if (job.batch_started_at && t0 - Date.parse(job.batch_started_at) < BATCH_LEASE_MS) {
    return { job: { ...job, ...progressOf(snap.items, snap.clips, job.attempts, snap.spec, depthOf(job.takes)) }, more: true, busy: true, backoffMs: 0, batch: none };
  }
  job = { ...job, status: "running", batch_started_at: iso(t0), updated_at: iso(t0), message: null };
  await store.setSetting(JOB_KEY, job);

  const attempts = { ...job.attempts };
  const depth = depthOf(job.takes);
  const startUntil = t0 + (opts.startMs ?? BATCH_START_MS);
  const hardStop = t0 + (opts.hardMs ?? BATCH_HARD_MS);

  // что синтезировать: сначала первый дубль каждой фразы (по порядку библиотеки: вопросы → мостики → прочее), потом
  // вторые, потом третьи — чтобы при суточном лимите провайдера сначала зазвучали ВСЕ фразы
  const newRows: LibraryRow[] = [];
  const jobs: { req: ClipRequest; hash: string }[] = [];
  const touch: ClipRow[] = [];
  const plan = snap.items.map((it) => ({ it, hashes: takeHashes(it, snap.spec), round: it.row && it.row.takes.length === TAKES ? it.row.round : 0 }));
  for (const { it, hashes } of plan) {
    if (!it.row || it.row.takes.length !== TAKES) {
      newRows.push({ text_key: it.key, spec_key: key, text: it.text, kind: it.kind, ref: it.ref, takes: hashes, round: 0, chosen: null });
    }
  }
  for (let i = 0; i < TAKES; i++) {
    for (const { it, hashes, round } of plan) {
      const c = snap.clips.get(hashes[i]!);
      if (c?.status === "ready") {
        // готовый дубль старой обработки или из приватного бакета (фразу синтезировал живой путь) — довести до студийного
        if ((c.audio_version ?? 0) < AUDIO_VERSION || !c.public) touch.push(c);
        continue;
      }
      if (i >= depth || exhausted(attempts, hashes[i]!)) continue;
      if (c?.status === "pending" && t0 - Date.parse(c.updated_at ?? "") < STALE_PENDING_MS) continue; // синтезирует другой
      jobs.push({ req: { kind: "library", text: it.text, synthText: ruRule(it.text), spec: snap.spec, take: takeNumbers(round)[i]!, deadline: hardStop }, hash: hashes[i]! });
    }
  }
  await store.upsertLibrary(newRows);
  // синтезировать нечего, но не всё готово — недостающие дубли ещё синтезирует другая пачка (или её pending не истёк):
  // подождать, а не крутить пустые пачки
  const waiting = jobs.length === 0 && progressOf(snap.items, snap.clips, attempts, snap.spec, depth).remaining > 0;
  if (waiting) await (opts.sleep ?? sleep)(WAIT_PENDING_MS);
  for (const c of touch) {
    if (clock() > startUntil) break;
    await promoteClip(await upgradeClip(c, store), store);
  }

  let synthesized = 0;
  let failed = 0;
  let limited = 0;
  let seconds = 0;
  let lastError: string | null = null;
  // по одному дублю, не чаще темпа: параллельные вызовы провайдер режет лимитом (429)
  const mock = getAiMode() === "mock";
  const vertex = opts.vertex ?? (mock ? false : await ttsOnVertex(job.model));
  const [paceStart, paceMin] = vertex ? [VERTEX_PACE_START_MS, VERTEX_PACE_MIN_MS] : [PACE_START_MS, PACE_MIN_MS];
  const basePace = Math.max(paceMin, Math.min(PACE_MAX_MS, job.pace_ms ?? paceStart));
  // заглушка ИИ (mock: локально, e2e) лимитов не имеет — там без пауз
  const pace = opts.paceMs ?? (mock ? 0 : basePace);
  const nap = opts.sleep ?? sleep;
  let lastStart = 0;
  for (const { req, hash } of jobs) {
    if (failed >= BATCH_MAX_FAILS || limited > 0) break;
    const wait = lastStart + pace - clock();
    if (lastStart && wait > 0) await nap(wait);
    if (clock() >= startUntil) break;
    lastStart = clock();
    let clip: ClipRow | null = null;
    try {
      clip = (await ensureClip(req, Math.max(1_000, hardStop - clock()), store)).clip;
    } catch (e) {
      lastError = errorText(e); // хвост А1в: код, не текст исключения
    }
    if (clip?.status === "ready") {
      synthesized++;
      seconds += (clip.duration_ms ?? 0) / 1000;
      continue;
    }
    const row = (await store.getClips([hash])).get(hash);
    if (row?.status === "failed") {
      lastError = row.error?.slice(-200) ?? lastError; // причина выбранной модели — в конце текста ошибки роутера
      if (isRateLimited(row.error)) {
        limited++; // лимит в минуту: дубль не пробовали по-настоящему — попытку не тратим, новых не начинаем
        continue;
      }
      failed++;
      attempts[short(hash)] = (attempts[short(hash)] ?? 0) + 1;
    }
    // pending — синтез не уложился в срок пачки: не падение, дубль подберёт следующая пачка
  }
  // темп на следующую пачку: упёрлись в лимит — реже; прошли чисто — чуть чаще
  const nextPace = limited > 0 ? Math.min(PACE_MAX_MS, Math.round(basePace * 1.5)) : synthesized >= 3 && failed === 0 ? Math.max(paceMin, Math.round(basePace * 0.9)) : basePace;

  const after = await snapshot(store, opts.only);
  const p = progressOf(after.items, after.clips, attempts, after.spec, depth);
  const stalls = synthesized === 0 && failed === 0 && limited === 0 && p.remaining > 0 ? job.stalls + (waiting ? 0 : 1) : 0;
  const limitedRuns = limited > 0 && synthesized === 0 ? (job.limited ?? 0) + 1 : 0;
  let status: JobStatus = "running";
  let message: string | null = null;
  if (p.remaining === 0) {
    status = p.failed ? "failed" : "done";
    message = p.failed ? `Не синтезировались после ${MAX_RETRIES + 1} попыток: ${p.takesFailed} дубл. у ${p.failed} фраз.` : null;
    if (!p.failed && depth < TAKES) message = `Готово по ${depth} дубл. на фразу. Остальные дубли — запуском с «3 дубля».`;
  } else if (stalls >= MAX_STALLS) {
    status = "stalled";
    message = `Нет движения ${MAX_STALLS} пачки подряд — смотрите /admin/ai (шаг tts) и запустите ещё раз.`;
  } else if (limitedRuns >= MAX_LIMITED) {
    status = "stalled";
    message = `Провайдер ${MAX_LIMITED} пачек подряд отвечает «лимит запросов» (429) — похоже на суточный лимит ключа (сбрасывается в 08:00 UTC = 13:00 Алматы). Запустите позже: продолжит с места.`;
  }
  // остановили кнопкой, пока шла пачка, — не возвращать «идёт»
  const latest = await getLibraryJob(store);
  if (latest?.status === "stopped" && status === "running") {
    status = "stopped";
    message = latest.message;
  }
  const done: LibraryJob = {
    ...job,
    ...p,
    status,
    message,
    stalls,
    limited: limitedRuns,
    pace_ms: nextPace,
    attempts,
    batches: job.batches + 1,
    synthesized: job.synthesized + synthesized,
    seconds: Math.round((job.seconds + seconds) * 10) / 10,
    last_error: lastError ?? job.last_error,
    batch_started_at: null,
    updated_at: iso(clock()),
  };
  // за ходом каких фраз следит админка — могли добавить, пока шла пачка (#762: пересинтез во время запуска)
  const focus = latest?.focus ?? job.focus;
  if (focus) done.focus = focus;
  await store.setSetting(JOB_KEY, done);
  const backoffMs = limited > 0 ? LIMIT_BACKOFF_MS : failed > 0 ? FAIL_BACKOFF_MS : 0;
  return { job: done, more: status === "running", busy: false, backoffMs, batch: { synthesized, failed, limited, ms: clock() - t0 } };
}

export interface JobCost {
  /** Оценка по длительности синтезированного в этом запуске звука: секунды × 25 аудио-токенов × цена модели */
  estimateUsd: number;
  /** По ai_usage с начала запуска (шаг tts без семьи); null — базы нет. У бесплатных квот Gemini — 0. */
  usageUsd: number | null;
}

/** Цена запуска: оценка по длительности дублей и факт по ai_usage. */
export async function jobCost(job: Pick<LibraryJob, "seconds" | "model" | "started_at">): Promise<JobCost> {
  const price = priceOf(realModel(job.model));
  const estimateUsd = (job.seconds * TTS_TOKENS_PER_SEC * (price.outPerM ?? 0)) / 1e6;
  let usageUsd: number | null = null;
  const db = getDbOrNull();
  if (db) {
    const { data, error } = await db
      .from("ai_usage")
      .select("cost_usd")
      .eq("step", "tts")
      .eq("status", "ok")
      .is("family_id", null)
      .gte("created_at", job.started_at)
      .limit(5000);
    if (!error) usageUsd = ((data ?? []) as { cost_usd: number | null }[]).reduce((s, r) => s + Number(r.cost_usd ?? 0), 0);
  }
  return { estimateUsd, usageUsd };
}

/** Ответ ручки и админки: цифры запуска без текстов фраз и без счётчика падений по хэшам. */
export interface JobView extends LibraryProgress {
  /** Сколько дублей на фразу делает запуск (1–3) */
  takes: number;
  status: JobStatus | "none";
  alive: boolean;
  voice: string | null;
  model: string | null;
  by: JobBy | null;
  started_at: string | null;
  updated_at: string | null;
  batches: number;
  synthesized: number;
  seconds: number;
  usd_estimate: number;
  usd_usage: number | null;
  last_error: string | null;
  message: string | null;
  /** Ход по фразам, ради которых запущен запуск (#762); null — запуск всей библиотеки */
  focus?: FocusProgress | null;
}

/** Ход запуска по его фразам focus — по состоянию базы и счётчику падений запуска. */
export async function focusProgress(job: LibraryJob, store: VoiceStore = getVoiceStore()): Promise<FocusProgress | null> {
  if (!job.focus?.length) return null;
  const snap = await snapshot(store, job.focus);
  const p = progressOf(snap.items, snap.clips, job.attempts, snap.spec, depthOf(job.takes));
  return { total: p.total, ready: p.ready, failed: p.failed, remaining: p.remaining, takesFailed: p.takesFailed };
}

export async function jobView(job: LibraryJob | null, store: VoiceStore = getVoiceStore(), now = Date.now()): Promise<JobView> {
  // запуск был для другого голоса или стиля (их сменили после) — для текущего голоса запуска ещё не было
  if (job && job.spec_key !== specKey(await currentSpec(store))) job = null;
  if (!job) {
    const snap = await snapshot(store);
    return {
      ...progressOf(snap.items, snap.clips, {}, snap.spec),
      takes: TAKES,
      status: "none",
      alive: false,
      voice: snap.spec.voice,
      model: snap.spec.model,
      by: null,
      started_at: null,
      updated_at: null,
      batches: 0,
      synthesized: 0,
      seconds: 0,
      usd_estimate: 0,
      usd_usage: null,
      last_error: null,
      message: null,
      focus: null,
    };
  }
  const cost = await jobCost(job);
  return {
    takes: depthOf(job.takes),
    total: job.total,
    ready: job.ready,
    full: job.full ?? 0,
    playable: job.playable ?? 0,
    failed: job.failed,
    remaining: job.remaining,
    takesTotal: job.takesTotal,
    takesReady: job.takesReady,
    takesFailed: job.takesFailed,
    status: job.status,
    alive: jobAlive(job, now),
    voice: job.voice,
    model: job.model,
    by: job.by,
    started_at: job.started_at,
    updated_at: job.updated_at,
    batches: job.batches,
    synthesized: job.synthesized,
    seconds: job.seconds,
    usd_estimate: Math.round(cost.estimateUsd * 10_000) / 10_000,
    usd_usage: cost.usageUsd === null ? null : Math.round(cost.usageUsd * 10_000) / 10_000,
    last_error: job.last_error,
    message: job.message,
    focus: await focusProgress(job, store),
  };
}

/** Запустить следующую пачку отдельной серверной функцией: ответа не ждём (2,5 с — запрос дошёл), она работает без нас. */
export async function fireLibraryBatch(origin: string, secret: string, depth = 0): Promise<void> {
  try {
    await fetch(`${origin}/api/voice/library?chain=1`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}`, "x-voice-chain": String(depth) },
      body: "{}",
      signal: AbortSignal.timeout(2_500),
    });
  } catch {
    // таймаут ожидания ответа — нормально; не дошло — «Продолжить на сервере» в /admin/voice или workflow voice-library
  }
}
