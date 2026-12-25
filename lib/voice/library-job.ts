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
import { voiceReads } from "@/lib/db/voice";
import type { PhraseLang } from "@/lib/interview/phrases/types";
import { AUDIO_VERSION } from "./audio";
import { playingIndex } from "./best-take";
import { CHECK_ATTEMPTS, checkedNow, checkReason, isListen, isVouched, retakeIndex, retakeNumber } from "./check";
import { breathStale, clipBreath, isBreathFault } from "./breath";
import { checkClip, checkSound, heardBefore, type HearFn } from "./check-run";
import { addJudge, emptyLangJudge, issueLabels, JUDGE_LOW, type LangJudge } from "./judge";
import { judgeClip, type JudgeFn } from "./judge-run";
import { isPitchFault, pitchNorm, pitchStale } from "./pitch";
import { libraryTexts, librarySynthText, type LibraryLang } from "./library-texts";
import { isTidied } from "./prune";
import { specForLang, specKey, takeNumbers, TAKES } from "./settings";
import { textKey } from "./text";
import { getVoiceStore, type ClipRow, type LibraryRow, type VoiceStore } from "./store";
import {
  currentSpec,
  ensureClip,
  libraryTakeHashes,
  libraryView,
  promoteClip,
  realModel,
  requestHash,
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
  /** Фраз, которые уже звучат из библиотеки: готов играющий дубль (выбранный, а без выбора — лучший) */
  playable: number;
  /** Фраз, у которых дубль упал и попытки исчерпаны */
  failed: number;
  /** Фраз, которые ещё синтезируются */
  remaining: number;
  takesTotal: number;
  takesReady: number;
  takesFailed: number;
  /**
   * Г2: автопроверка по языкам (фразы не по-русски). По фразе — играющий дубль (выбранный, без выбора — лучший):
   * прошёл с первой попытки / после повтора (новым дублем) / не прошёл после всех попыток / ждёт проверки.
   */
  checks?: Partial<Record<LibraryLang, LangCheck>>;
  /**
   * Г4: оценка «звучит как носитель» по языкам (фразы не по-русски) — готовые дубли запуска: оценено, сумма (средняя),
   * ≤ 3, не оценено. Только подсказка: на «готово» запуска не влияет.
   */
  judges?: Partial<Record<LibraryLang, LangJudge>>;
}

/** Г2: итог проверки языка — фразы по играющему дублю и дубли целиком. */
export interface LangCheck {
  phrases: number;
  okFirst: number;
  okRetry: number;
  failed: number;
  pending: number;
  /** Проверка не выполнилась MAX_RETRIES + 1 раз (распознавание недоступно) — не брак, но и не ok: в прод не едет */
  unverified?: number;
  /** [П3] Проверить на слух (не совпало только культурное слово) — не брак, но в прод не едет, пока не послушали */
  listen?: number;
  takesOk: number;
  takesFailed: number;
  takesListen?: number;
}

/**
 * Г2: состояние проверки слота дубля. none — проверка не нужна (фраза по-русски) или дубль не готов; ok; pending — ждёт
 * проверки (или проверка не выполнилась — повторим); retake — не прошёл, будет новый дубль; failed — не прошёл после всех
 * попыток (или проверка не выполнилась MAX_RETRIES + 1 раз); listen — проверить на слух ([П3]): повтора не нужно.
 */
export type SlotCheck = "none" | "ok" | "pending" | "retake" | "failed" | "unverified" | "listen";

/** Ключ счётчика неудавшихся проверок в attempts запуска. */
const chkKey = (hash: string) => `chk:${hash.slice(0, 16)}`;
/** Пачек подряд, где проверка не выполнилась ни разу удачно (распознавание недоступно) — в attempts запуска */
const CHK_DOWN = "chk:down";
/** Распознавание недоступно CHECK_DOWN_BATCHES пачек подряд — до конца запуска не проверяем (дубли — «не проверено») */
const CHK_OFF = "chk:off";
export const CHECK_DOWN_BATCHES = 3;

export function slotCheck(
  it: { lang?: LibraryLang | undefined },
  clip: ClipRow | undefined,
  baseTake: number,
  attempts: Readonly<Record<string, number>>,
): SlotCheck {
  if (!it.lang || clip?.status !== "ready") return "none";
  if (clip.check_status === "ok") return "ok";
  if (isListen(clip)) return "listen";
  // [П3] брак по прежним правилам — сначала перепроверить (без нового распознавания), а не синтезировать повтор
  if (clip.check_status === "fail" && !checkedNow(clip)) return "pending";
  if (clip.check_status === "fail") return retakeIndex(clip.take, baseTake) >= CHECK_ATTEMPTS - 1 ? "failed" : "retake";
  return (attempts[chkKey(clip.hash)] ?? 0) > MAX_RETRIES || attempts[CHK_OFF] ? "unverified" : "pending";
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
  // Г1: дубли фразы не по-русски — со стилем на её языке (строка с русским стилем устарела: libraryView отдаёт её как null)
  return item.row && item.row.takes.length === TAKES ? item.row.takes : libraryTakeHashes(item.text, spec, 0, item.lang ?? null);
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
  const checks: Partial<Record<LibraryLang, LangCheck>> = {};
  const judges: Partial<Record<LibraryLang, LangJudge>> = {};
  for (const it of items) {
    const hashes = takeHashes(it, spec);
    const base = takeNumbers(it.row && it.row.takes.length === TAKES ? it.row.round : 0);
    // [Р-Ф1] фраза убрана до одного лучшего дубля — остальные места сделаны (lib/voice/prune.ts)
    const tidied = isTidied(it.lang, hashes.map((h) => clips.get(h)));
    const isReady = (h: string | undefined) => Boolean(h) && (tidied || clips.get(h!)?.status === "ready");
    const slot = playingIndex(it.row?.chosen, hashes.map((h) => clips.get(h)));
    let ready = 0;
    let dead = 0;
    hashes.slice(0, depth).forEach((h, i) => {
      const st = slotCheck(it, clips.get(h), base[i]!, attempts);
      // Г2: дубль фразы не по-русски готов, когда его проверка закончена (прошёл или попытки исчерпаны)
      if (isReady(h) && st !== "pending" && st !== "retake") ready++;
      else if (!isReady(h) && exhausted(attempts, h)) dead++;
    });
    if (it.lang) {
      const c = (checks[it.lang] ??= { phrases: 0, okFirst: 0, okRetry: 0, failed: 0, pending: 0, takesOk: 0, takesFailed: 0 });
      c.phrases++;
      hashes.slice(0, depth).forEach((h, i) => {
        const st = slotCheck(it, clips.get(h), base[i]!, attempts);
        if (st === "ok") c.takesOk++;
        else if (st === "failed") c.takesFailed++;
        else if (st === "listen") c.takesListen = (c.takesListen ?? 0) + 1;
      });
      const play = clips.get(hashes[slot]!);
      const st = slotCheck(it, play, base[slot]!, attempts);
      if (st === "ok") {
        if (retakeIndex(play!.take, base[slot]!) === 0) c.okFirst++;
        else c.okRetry++;
      }
      else if (st === "failed") c.failed++;
      else if (st === "unverified") c.unverified = (c.unverified ?? 0) + 1;
      else if (st === "listen") c.listen = (c.listen ?? 0) + 1;
      else c.pending++;
      // Г4: оценка носителя — по готовым дубликам запуска
      const jd = (judges[it.lang] ??= emptyLangJudge());
      for (const h of hashes.slice(0, depth)) {
        const cl = clips.get(h);
        if (cl?.status === "ready") addJudge(jd, cl.judge_native);
      }
    }
    p.takesReady += ready;
    p.takesFailed += dead;
    if (hashes.every(isReady)) p.full++;
    if (isReady(hashes[slot])) p.playable++;
    if (ready === depth) p.ready++;
    else if (ready + dead === depth) p.failed++;
    else p.remaining++;
  }
  if (Object.keys(checks).length) p.checks = checks;
  if (Object.keys(judges).length) p.judges = judges;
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
  // Г2: итоги проверки — только у фраз не по-русски (отдельный запрос: горячий путь озвучки колонки проверки не читает)
  const langHashes = items.filter((it) => it.lang).flatMap((it) => takeHashes(it, spec));
  if (langHashes.length) {
    for (const [h, chk] of await store.getChecks(langHashes)) {
      const c = clips.get(h);
      if (c) clips.set(h, { ...c, ...chk });
    }
    // Г4: оценки судьи голоса — тем же путём
    for (const [h, jd] of await store.getJudges(langHashes)) {
      const c = clips.get(h);
      if (c) clips.set(h, { ...c, ...jd });
    }
  }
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
  batch: { synthesized: number; failed: number; limited: number; ms: number; checked?: number; checkFailed?: number; retakes?: number; judged?: number; judgeLow?: number };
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
  /** Г2: слух проверки (тесты); по умолчанию — шаг transcribe через роутер */
  hear?: HearFn;
  /** Г4: судья голоса (тесты); по умолчанию — шаг voice_judge через роутер */
  judge?: JudgeFn;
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
  const tidied = new Set(plan.filter(({ it, hashes }) => isTidied(it.lang, hashes.map((h) => snap.clips.get(h)))).map(({ it }) => it.key));
  for (let i = 0; i < TAKES; i++) {
    for (const { it, hashes, round } of plan) {
      const c = snap.clips.get(hashes[i]!);
      if (c?.status === "ready") {
        // готовый дубль старой обработки или из приватного бакета (фразу синтезировал живой путь) — довести до студийного
        if ((c.audio_version ?? 0) < AUDIO_VERSION || !c.public) touch.push(c);
        continue;
      }
      if (tidied.has(it.key)) continue; // [Р-Ф1] лишние дубли убрала уборка staging — заново не синтезируем
      if (i >= depth || exhausted(attempts, hashes[i]!)) continue;
      if (c?.status === "pending" && t0 - Date.parse(c.updated_at ?? "") < STALE_PENDING_MS) continue; // синтезирует другой
      jobs.push({ req: { kind: "library", text: it.text, synthText: librarySynthText(it.text), spec: snap.spec, take: takeNumbers(round)[i]!, deadline: hardStop, ...(it.lang ? { lang: it.lang } : {}) }, hash: hashes[i]! });
    }
  }
  await store.upsertLibrary(newRows);
  // Г2: строка библиотеки фразы (слот дубля после повтора меняется в ней) и проверки готовых дублей фраз не по-русски
  const rowOf = new Map<string, { row: LibraryRow; round: number }>();
  for (const { it, round } of plan) {
    const row = it.row && it.row.takes.length === TAKES ? { ...it.row, takes: [...it.row.takes] } : newRows.find((r) => r.text_key === it.key)!;
    rowOf.set(it.key, { row, round });
  }
  const verifyJobs: { it: LibraryItemView; slot: number; clip: ClipRow }[] = [];
  for (let i = 0; i < depth; i++) {
    for (const { it, hashes, round } of plan) {
      const c = snap.clips.get(hashes[i]!);
      const st = slotCheck(it, c, takeNumbers(round)[i]!, attempts);
      if (st === "pending" || st === "retake") verifyJobs.push({ it, slot: i, clip: c! });
    }
  }
  // синтезировать нечего, но не всё готово — недостающие дубли ещё синтезирует другая пачка (или её pending не истёк):
  // подождать, а не крутить пустые пачки
  const waiting = jobs.length === 0 && verifyJobs.length === 0 && progressOf(snap.items, snap.clips, attempts, snap.spec, depth).remaining > 0;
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
  let checked = 0;
  let checkFailed = 0;
  let checkErrors = 0;
  let checkDone = 0;
  let retakes = 0;
  let judged = 0;
  let judgeLow = 0;
  /** Г4: судья голоса отказал в этой пачке — дальше в ней не оцениваем (оценка — подсказка; повтор — mode judge) */
  let judgesDown = false;
  /** Распознавание отказало в этой пачке — дальше в ней не проверяем (синтез идёт), следующая пачка попробует снова */
  let checksDown = Boolean(attempts[CHK_OFF]);
  // [П3] норма высоты голоса — по дублям, готовым к началу пачки
  const norm = pitchNorm(snap.clips.values(), snap.spec.voice);
  /**
   * [П3] Прежние попытки слота, которые прошли бы по нынешним правилам: слот мог уйти на повтор из-за слитного написания, а
   * первая попытка — хорошая. Нашлась — слот указывает на неё, новый синтез не нужен. «На слух» — только если нет ни одной ok.
   */
  const reuse = async (it: LibraryItemView, base: number, cur: ClipRow): Promise<ClipRow | null> => {
    const hashes = Array.from({ length: CHECK_ATTEMPTS }, (_, n) => requestHash({ kind: "library", text: it.text, synthText: librarySynthText(it.text), spec: snap.spec, take: retakeNumber(base, n), ...(it.lang ? { lang: it.lang } : {}) }).hash).filter((h) => h !== cur.hash);
    const rows = await store.getClips(hashes);
    const checks = await store.getChecks(hashes);
    let listen: ClipRow | null = null;
    for (const h of hashes) {
      let c = rows.get(h);
      if (c?.status !== "ready" || !it.lang) continue;
      c = { ...c, ...(checks.get(h) ?? {}) };
      if ((c.check_status === "ok" || c.check_status === "fail") && !checkedNow(c)) {
        c = { ...c, ...(await checkClip(c, { lang: it.lang, text: it.text, style: specForLang(snap.spec, it.lang).style, norm }, store)) };
        checked++;
      }
      if (c.check_status === "ok") return c;
      if (isListen(c)) listen ??= c;
    }
    return listen;
  };
  /** Синтез одного дубля по темпу; null — не вышло (падение / лимит / не уложился), счётчики пачки обновлены. */
  const synthOne = async (req: ClipRequest, hash: string): Promise<ClipRow | null | "time"> => {
    const wait = lastStart + pace - clock();
    if (lastStart && wait > 0) await nap(wait);
    if (clock() >= startUntil) return "time";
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
      return clip;
    }
    const row = (await store.getClips([hash])).get(hash);
    if (row?.status === "failed") {
      lastError = row.error?.slice(-200) ?? lastError; // причина выбранной модели — в конце текста ошибки роутера
      if (isRateLimited(row.error)) {
        limited++; // лимит в минуту: дубль не пробовали по-настоящему — попытку не тратим, новых не начинаем
        return null;
      }
      failed++;
      attempts[short(hash)] = (attempts[short(hash)] ?? 0) + 1;
    }
    // pending — синтез не уложился в срок пачки: не падение, дубль подберёт следующая пачка
    return null;
  };
  /**
   * Г2: проверить готовый дубль фразы не по-русски; не прошёл — новый дубль в тот же слот (номер дубля + RETAKE_STRIDE × n),
   * до CHECK_ATTEMPTS попыток на слот. Строка библиотеки указывает на последнюю попытку (её и слушает Данил).
   */
  const marks = new Map(snap.clips); // [А4] отметки дублей с учётом этой пачки: по ним видно, какой дубль играет
  const verify = async (it: LibraryItemView, slot: number, first: ClipRow): Promise<void> => {
    const entry = rowOf.get(it.key);
    if (!entry || !it.lang) return;
    const base = takeNumbers(entry.round)[slot]!;
    let cur = first;
    for (;;) {
      if (cur.check_status !== "fail" || !(checkedNow(cur) || isListen(cur))) {
        if (checksDown || clock() >= startUntil) return;
        const res = await checkClip(cur, { lang: it.lang, text: it.text, style: specForLang(snap.spec, it.lang).style, norm, ...(opts.hear ? { hear: opts.hear } : {}) }, store);
        checked++;
        if (res.check_status === "error") {
          attempts[chkKey(cur.hash)] = (attempts[chkKey(cur.hash)] ?? 0) + 1;
          lastError = res.check_note;
          checkErrors++;
          checksDown = true;
          return;
        }
        checkDone++;
        marks.set(cur.hash, { ...cur, ...res });
        if (res.check_status === "ok") {
          // Г4: прошёл распознавание — оценка «звучит как носитель» (только подсказка: повтора синтеза по ней нет).
          // [П3] здесь — только играющий дубль фразы: оценка стоит почти как сам синтез; остальные — mode judge
          if (!judgesDown && slot === playingIndex(entry.row.chosen, entry.row.takes.map((h) => marks.get(h))) && typeof cur.judge_native !== "number" && clock() < startUntil) {
            const jr = await judgeClip({ ...cur, ...res }, { lang: it.lang, text: it.text, ...(opts.judge ? { judge: opts.judge } : {}) }, store);
            if (jr.ok) {
              judged++;
              marks.set(cur.hash, { ...cur, ...res, ...jr.judge });
              if ((jr.judge.judge_native ?? 5) <= JUDGE_LOW) judgeLow++;
            } else judgesDown = true;
          }
          return;
        }
        if (isListen(res)) return;
        checkFailed++;
        cur = { ...cur, ...res };
      }
      const kept = await reuse(it, base, cur);
      if (kept) {
        entry.row.takes[slot] = kept.hash;
        await store.upsertLibrary([entry.row]);
        return;
      }
      const n = retakeIndex(cur.take, base);
      if (n >= CHECK_ATTEMPTS - 1 || failed >= BATCH_MAX_FAILS || limited > 0 || clock() >= startUntil) return;
      const take = retakeNumber(base, n + 1);
      // Г1: стиль — на языке фразы (ClipRequest.lang): тот же, что у первого дубля слота; хэш — как у ensureClip
      const req: ClipRequest = { kind: "library", text: it.text, synthText: librarySynthText(it.text), spec: snap.spec, take, deadline: hardStop, lang: it.lang };
      const hash = requestHash(req).hash;
      if (exhausted(attempts, hash)) return;
      const clip = await synthOne(req, hash);
      if (!clip || clip === "time") return;
      retakes++;
      entry.row.takes[slot] = hash;
      await store.upsertLibrary([entry.row]);
      cur = clip;
    }
  };
  // сначала — проверки уже готовых дублей (дёшево) и повторы не прошедших, потом новые дубли (каждый проверяется сразу)
  for (const v of verifyJobs) {
    if (failed >= BATCH_MAX_FAILS || limited > 0) break;
    await verify(v.it, v.slot, v.clip);
  }
  const itemOf = new Map(plan.map((x) => [x.it.key, x.it]));
  for (const { req, hash } of jobs) {
    if (failed >= BATCH_MAX_FAILS || limited > 0) break;
    const clip = await synthOne(req, hash);
    if (clip === "time") break;
    const it = itemOf.get(textKey(req.text));
    if (clip && it?.lang) {
      const slot = rowOf.get(it.key)?.row.takes.indexOf(hash) ?? -1;
      if (slot >= 0) await verify(it, slot, clip);
    }
  }
  // темп на следующую пачку: упёрлись в лимит — реже; прошли чисто — чуть чаще
  const nextPace = limited > 0 ? Math.min(PACE_MAX_MS, Math.round(basePace * 1.5)) : synthesized >= 3 && failed === 0 ? Math.max(paceMin, Math.round(basePace * 0.9)) : basePace;

  // распознавание недоступно пачку за пачкой — не крутить запуск ради проверок: дубли «не проверено» (повтор — mode check)
  if (checkErrors && !checkDone) attempts[CHK_DOWN] = (attempts[CHK_DOWN] ?? 0) + 1;
  else if (checkDone) attempts[CHK_DOWN] = 0;
  if ((attempts[CHK_DOWN] ?? 0) >= CHECK_DOWN_BATCHES) attempts[CHK_OFF] = 1;
  const after = await snapshot(store, opts.only);
  const p = progressOf(after.items, after.clips, attempts, after.spec, depth);
  const stalls = synthesized === 0 && failed === 0 && limited === 0 && checked === 0 && p.remaining > 0 ? job.stalls + (waiting ? 0 : 1) : 0;
  const limitedRuns = limited > 0 && synthesized === 0 ? (job.limited ?? 0) + 1 : 0;
  let status: JobStatus = "running";
  let message: string | null = null;
  if (p.remaining === 0) {
    status = p.failed ? "failed" : "done";
    message = p.failed ? `Не синтезировались после ${MAX_RETRIES + 1} попыток: ${p.takesFailed} дубл. у ${p.failed} фраз.` : null;
    if (!p.failed && depth < TAKES) message = `Готово по ${depth} дубл. на фразу. Остальные дубли — запуском с «3 дубля».`;
    const notPassed = Object.values(p.checks ?? {}).reduce((n, c) => n + (c?.failed ?? 0), 0);
    if (notPassed) message = [message, `Не прошли автопроверку (играющий дубль): ${notPassed} фраз — /admin/voice, фильтр «не прошли проверку».`].filter(Boolean).join(" ");
    const byEar = Object.values(p.checks ?? {}).reduce((n, c) => n + (c?.listen ?? 0), 0);
    if (byEar) message = [message, `Проверить на слух (культурные слова): ${byEar} фраз — /admin/voice, фильтр «проверить на слух».`].filter(Boolean).join(" ");
    const unverified = Object.values(p.checks ?? {}).reduce((n, c) => n + (c?.unverified ?? 0), 0);
    if (unverified) message = [message, `Не проверено (распознавание недоступно): ${unverified} фраз — в прод не едут; повторить: voice-library, mode check.`].filter(Boolean).join(" ");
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
  return { job: done, more: status === "running", busy: false, backoffMs, batch: { synthesized, failed, limited, ms: clock() - t0, checked, checkFailed, retakes, judged, judgeLow } };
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
  const db = voiceReads();
  if (db) usageUsd = await db.ttsUsageUsd(job.started_at);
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
    ...(job.checks ? { checks: job.checks } : {}),
    ...(job.judges ? { judges: job.judges } : {}),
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

// ---------------- Г2: только проверка (без синтеза) ----------------

/** Сколько дублей сразу меряем по звуку (без распознавания) в одной пачке. */
const SOUND_PARALLEL = 6;

export interface CheckBatchOptions {
  /** Проверить эти дубли (хэши voice_clips) — например, перенесённые в прод (те же хэши лежат в staging) */
  hashes?: readonly string[];
  /** Иначе — готовые дубли библиотеки текущего голоса на этих языках (по умолчанию — все; русские — [А4] только по звуку) */
  langs?: readonly PhraseLang[];
  now?: () => number;
  startMs?: number;
  hear?: HearFn;
}

export interface CheckBatchResult {
  /** Проверено этой пачкой */
  checked: number;
  /** Ещё не проверено из выбора (звать снова, пока не 0) */
  left: number;
  /** Итог по выбору целиком, по языкам: дублей ok / не прошли / ошибка проверки / не проверено */
  byLang: Partial<Record<PhraseLang, { takes: number; ok: number; fail: number; error: number; unchecked: number; listen?: number; pitch?: number; breath?: number }>>;
  /** Не прошедшие (до 60): имя фразы, язык, номер дубля в хэше, причина — без текстов семей (фразы библиотеки) */
  failed: { ref: string; lang: PhraseLang; hash: string; reason: string }[];
  /** [П3] Проверить на слух (до 60): не совпало только культурное слово */
  listen?: { ref: string; lang: PhraseLang; hash: string; reason: string }[];
  /** [П3] Норма высоты голоса диктора, Гц (медиана готовых дублей выбора) */
  norm?: number | null;
  /** Хэши без строки или без фразы библиотеки — пропущены */
  unknown: number;
  /** Проверка не выполнилась (распознавание недоступно) — пачка остановилась на первой такой */
  down?: boolean;
  ms: number;
}

/**
 * Пачка «только проверка» (workflow voice-library, mode: check): ничего не синтезирует, проверяет готовые дубли в пределах
 * времени пачки: фразы не по-русски — распознаванием и по звуку, русские — [А4] только по звуку (придыхание и шёпот, без ИИ).
 * Ничего, кроме полей проверки, не меняет.
 */
export async function runCheckBatch(opts: CheckBatchOptions = {}, store: VoiceStore = getVoiceStore()): Promise<CheckBatchResult> {
  const clock = opts.now ?? Date.now;
  const t0 = clock();
  const until = t0 + (opts.startMs ?? BATCH_START_MS + 10_000);
  const byKey = new Map(libraryTexts().map((t) => [t.key, t]));
  let pairs: { clip: ClipRow; lang: PhraseLang; text: string; ref: string }[] = [];
  let unknown = 0;
  const snap = await snapshot(store);
  if (opts.hashes?.length) {
    const clips = await store.getClips(opts.hashes);
    for (const h of new Set(opts.hashes)) {
      const c = clips.get(h);
      const t = c ? byKey.get(textKey(c.text)) : undefined;
      if (!c || c.status !== "ready" || !t) {
        unknown++;
        continue;
      }
      pairs.push({ clip: c, lang: t.lang ?? "ru", text: t.text, ref: t.ref });
    }
  } else {
    const langs = new Set<PhraseLang>(opts.langs ?? []);
    for (const it of snap.items) {
      const lang = it.lang ?? "ru";
      if (langs.size && !langs.has(lang)) continue;
      for (const h of takeHashes(it, snap.spec)) {
        const c = snap.clips.get(h);
        if (c?.status === "ready") pairs.push({ clip: c, lang, text: it.text, ref: it.ref });
      }
    }
  }
  const checks = await store.getChecks(pairs.map((p) => p.clip.hash));
  pairs = pairs.map((p) => ({ ...p, clip: { ...p.clip, ...(checks.get(p.clip.hash) ?? {}) } }));
  // [П3] проверяем и то, что проверено прежними правилами (без нового распознавания), и то, где вывод о высоте голоса
  // разошёлся с нормой: норма уточняется, когда высота измерена у всех дублей
  const voice = pairs[0]?.clip.voice ?? "";
  // норма — по всей библиотеке голоса, как при генерации: проверка одного языка или списка дублей порога не меняет
  const normNow = () => pitchNorm(new Map([...snap.clips, ...pairs.map((p) => [p.clip.hash, p.clip] as const)]).values(), voice);
  const norm = normNow();
  // [А4] дыхание меряем у всех; порог сменился — судим заново по записанным числам
  // #1822: одобренный человеком дубль — решённый
  const todo = (p: { clip: ClipRow; lang: PhraseLang }, n: number | null) =>
    !isVouched(p.clip) &&
    (breathStale(p.clip) || (p.lang !== "ru" && (!checkedNow(p.clip) || (p.clip.voice === voice && pitchStale(p.clip, n)))));
  let checked = 0;
  let down = false;
  const one = async (p: (typeof pairs)[number]) => {
    const res =
      p.lang === "ru"
        ? await checkSound(p.clip, store)
        : await checkClip(p.clip, { lang: p.lang, text: p.text, style: p.clip.style, norm: p.clip.voice === voice ? norm : null, ...(opts.hear ? { hear: opts.hear } : {}) }, store);
    p.clip = { ...p.clip, ...res };
    checked++;
    if (res.check_status === "error") down = true; // распознавание недоступно — не крутить пачку впустую
  };
  const queue = pairs.filter((p) => todo(p, norm));
  // замер по звуку — скачать файл и посчитать: несколько дублей сразу; распознавание — по одному, как раньше
  const quick = (p: (typeof pairs)[number]) => p.lang === "ru" || heardBefore(p.clip) !== null;
  for (let i = 0; i < queue.length && clock() < until && !down; ) {
    const part = [queue[i]!];
    while (quick(part[0]!) && part.length < SOUND_PARALLEL && queue[i + part.length] && quick(queue[i + part.length]!)) part.push(queue[i + part.length]!);
    await Promise.all(part.map(one));
    i += part.length;
  }
  const byLang: CheckBatchResult["byLang"] = {};
  const failed: CheckBatchResult["failed"] = [];
  const listen: CheckBatchResult["failed"] = [];
  const after = normNow();
  let left = 0;
  for (const p of pairs) {
    const b = (byLang[p.lang] ??= { takes: 0, ok: 0, fail: 0, error: 0, unchecked: 0 });
    b.takes++;
    const st = p.clip.check_status;
    if (st === "fail" && isBreathFault(p.clip.check_note)) b.breath = (b.breath ?? 0) + 1;
    const row = () => ({ ref: p.ref, lang: p.lang, hash: p.clip.hash.slice(0, 12), reason: checkReason(p.clip.check_note) });
    if (st === "ok" || (p.lang === "ru" && !st && clipBreath(p.clip) !== undefined)) b.ok++;
    else if (isListen(p.clip)) {
      b.listen = (b.listen ?? 0) + 1;
      if (listen.length < 60) listen.push(row());
    } else if (st === "fail") {
      b.fail++;
      if (isPitchFault(p.clip.check_note)) b.pitch = (b.pitch ?? 0) + 1;
      if (failed.length < 60) failed.push(row());
    } else if (st === "error") b.error++;
    else b.unchecked++;
    if (todo(p, after)) left++;
  }
  return { checked, left, byLang, failed, ...(listen.length ? { listen } : {}), norm: after, unknown, ...(down ? { down } : {}), ms: clock() - t0 };
}

// ---------------- Г4: только оценка «звучит как носитель» (без синтеза) ----------------

export interface JudgeBatchOptions {
  /** Оценить эти дубли (хэши voice_clips) — калибровка: любой язык библиотеки, в том числе ru */
  hashes?: readonly string[];
  /** Иначе — готовые дубли библиотеки текущего голоса на этих языках (по умолчанию — все языки не по-русски) */
  langs?: readonly LibraryLang[];
  /** Сколько худших дублей вернуть (по умолчанию 60, не больше 200) */
  worst?: number;
  now?: () => number;
  startMs?: number;
  judge?: JudgeFn;
}

export interface JudgeWorst {
  ref: string;
  lang: string;
  /** Начало хэша дубля */
  hash: string;
  /** Текст фразы библиотеки (общая фраза — данных семей нет) */
  text: string;
  native: number;
  issues: string[];
  /** Пояснения судьи к проблемам (коротко) */
  notes: string;
}

export interface JudgeBatchResult {
  /** Оценено этой пачкой */
  judged: number;
  /** Ещё не оценено из выбора (звать снова, пока не 0) */
  left: number;
  /** Итог по выбору целиком, по языкам (ru — только при оценке по хэшам) */
  byLang: Record<string, LangJudge>;
  /** Худшие из выбора (оценка по возрастанию) */
  worst: JudgeWorst[];
  /** Оценки выбора по хэшам (только при оценке по хэшам — для калибровки): начало хэша → оценка */
  natives?: Record<string, number>;
  /** Хэши без строки, не готовые или не из библиотеки — пропущены */
  unknown: number;
  /** Судья недоступен (шаг voice_judge: все модели маршрута отказали) — пачка остановилась на первом таком */
  down?: boolean;
  last_error?: string | null;
  ms: number;
}

/** Ошибка оценки — недоступность модели (не брак файла): дальше в пачке не оцениваем. */
const judgeDown = (error: string) => /^(ai_unavailable|rate_limited|timeout|provider_|network|quota|cooling_down|no_key)/.test(error);

/**
 * Пачка «только оценка» (workflow voice-library, mode: judge): ничего не синтезирует, оценивает готовые дубли без оценки в
 * пределах времени пачки. Пишет только поля judge_*. Повтора синтеза по оценке нет — только подсказка.
 */
export async function runJudgeBatch(opts: JudgeBatchOptions = {}, store: VoiceStore = getVoiceStore()): Promise<JudgeBatchResult> {
  const clock = opts.now ?? Date.now;
  const t0 = clock();
  const until = t0 + (opts.startMs ?? BATCH_START_MS + 10_000);
  const byKey = new Map(libraryTexts().map((t) => [t.key, t]));
  const langs = new Set<string>(opts.langs ?? []);
  let pairs: { clip: ClipRow; lang: LibraryLang | "ru"; text: string; ref: string }[] = [];
  let unknown = 0;
  if (opts.hashes?.length) {
    const clips = await store.getClips(opts.hashes);
    for (const h of new Set(opts.hashes)) {
      const c = clips.get(h);
      const t = c ? byKey.get(textKey(c.text)) : undefined;
      const lang = t?.lang ?? "ru";
      if (!c || c.kind !== "library" || c.status !== "ready" || !t || (langs.size && !langs.has(lang))) {
        unknown++;
        continue;
      }
      pairs.push({ clip: c, lang, text: t.text, ref: t.ref });
    }
  } else {
    const snap = await snapshot(store);
    for (const it of snap.items) {
      if (!it.lang || (langs.size && !langs.has(it.lang))) continue;
      for (const h of takeHashes(it, snap.spec)) {
        const c = snap.clips.get(h);
        if (c?.status === "ready") pairs.push({ clip: c, lang: it.lang, text: it.text, ref: it.ref });
      }
    }
  }
  const judges = await store.getJudges(pairs.map((p) => p.clip.hash));
  pairs = pairs.map((p) => ({ ...p, clip: { ...p.clip, ...(judges.get(p.clip.hash) ?? {}) } }));
  let judged = 0;
  let down = false;
  let lastError: string | null = null;
  const failedNow = new Set<string>();
  for (const p of pairs) {
    if (clock() >= until) break;
    if (typeof p.clip.judge_native === "number") continue;
    const r = await judgeClip(p.clip, { lang: p.lang, text: p.text, ...(opts.judge ? { judge: opts.judge } : {}) }, store);
    if (r.ok) {
      p.clip = { ...p.clip, ...r.judge };
      judged++;
      continue;
    }
    lastError = r.error;
    failedNow.add(p.clip.hash);
    if (judgeDown(r.error)) {
      down = true; // судья недоступен — не крутить пачку впустую
      break;
    }
  }
  const byLang: Record<string, LangJudge> = {};
  let left = 0;
  for (const p of pairs) {
    addJudge((byLang[p.lang] ??= emptyLangJudge()), p.clip.judge_native, failedNow.has(p.clip.hash));
    if (typeof p.clip.judge_native !== "number") left++;
  }
  const worstN = Math.max(0, Math.min(200, opts.worst ?? 60));
  const worst = pairs
    .filter((p) => typeof p.clip.judge_native === "number")
    .sort((a, b) => a.clip.judge_native! - b.clip.judge_native! || (b.clip.judge_issues?.length ?? 0) - (a.clip.judge_issues?.length ?? 0) || a.ref.localeCompare(b.ref))
    .slice(0, worstN)
    .map((p) => ({
      ref: p.ref,
      lang: p.lang,
      hash: p.clip.hash.slice(0, 12),
      text: p.text.slice(0, 200),
      native: p.clip.judge_native!,
      issues: issueLabels(p.clip.judge_issues),
      notes: (p.clip.judge_issues ?? []).map((i) => i.note).filter(Boolean).join("; ").slice(0, 240),
    }));
  const natives = opts.hashes?.length
    ? Object.fromEntries(pairs.filter((p) => typeof p.clip.judge_native === "number").map((p) => [p.clip.hash.slice(0, 16), p.clip.judge_native!]))
    : undefined;
  return { judged, left, byLang, worst, ...(natives ? { natives } : {}), unknown, ...(down ? { down } : {}), ...(lastError ? { last_error: lastError } : {}), ms: clock() - t0 };
}
