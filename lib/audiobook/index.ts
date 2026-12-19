// А1 (#1519, флаг audiobook_v1): порт аудиокниги — единственная точка для А2 (дорожка A), А3 (оплата), А4 (экран) и ТР4.
// create / status / chapters / urls — как в контракте docs/v3/AUDIOBOOK.md; плюс переходы paid / confirm и постановка сборки.
// Права — у вызывающего (ручки семьи — requireFamily из lib/authz; порт права не проверяет и принимает id семьи).
// Флаг — у вызывающего и в create (без флага строка не заводится).
import "server-only";
import { flagFor } from "@/lib/source-flag";
import { bookRepoOrNull } from "@/lib/db/book";
import { audiobookShares, audiobookStore } from "@/lib/db/audiobook";
import { objectStoreFor } from "@/lib/db/storage/server";
import { familyRegion } from "@/lib/db/region-scope";
import { enqueueJob } from "@/lib/jobs/client";
import type { Edition } from "@/content/editions";
import { AUDIOBOOK_BUCKET, bookPath, canMove, paidStatus, REFUNDED, retryable, type AudiobookChapter, type AudiobookRow, type AudiobookStatus, type AudiobookTrack } from "./types";

export * from "./types";

/** Имя задания сборки и его ключ: одна сборка строки за раз. */
export const AUDIOBOOK_JOB = "audiobook.build";
export const audiobookJobKey = (id: string) => `${AUDIOBOOK_JOB}:${id}`;
/** Ссылки на файлы — на час (как /api/media). */
export const AUDIOBOOK_URL_TTL_SEC = 3600;

export class AudiobookError extends Error {
  constructor(readonly code: "flag" | "no_db" | "not_found" | "status") {
    super(`audiobook: ${code}`);
    this.name = "AudiobookError";
  }
}

/** Что видит экран (А4): без путей и ошибок модели — только коды. */
export interface AudiobookView {
  id: string;
  track: AudiobookTrack;
  lang: string;
  status: AudiobookStatus;
  voice: string | null;
  edition: string | null;
  chaptersDone: number;
  chaptersTotal: number;
  durationSec: number | null;
  readyAt: string | null;
  error: string | null;
}

export const toView = (r: AudiobookRow): AudiobookView => ({
  id: r.id,
  track: r.track,
  lang: r.lang,
  status: r.status,
  voice: r.voice,
  edition: r.edition,
  chaptersDone: r.chapters_done,
  chaptersTotal: r.chapters_total,
  durationSec: r.duration_sec,
  readyAt: r.ready_at,
  error: r.error,
});

function store(region?: string | null) {
  const s = audiobookStore(region);
  if (!s) throw new AudiobookError("no_db");
  return s;
}

async function familyCtx(familyId: string) {
  const fam = await bookRepoOrNull()?.assembleFamily(familyId);
  return { familyId, labs: [...(fam?.labs ?? [])], source: fam?.source ?? ("family" as const) };
}

/** Х1 (#1570): флаг семьи для задания сборки (выключили — шаги не идут). */
export async function audiobookFlagOn(familyId: string): Promise<boolean> {
  return flagFor("audiobook_v1", await familyCtx(familyId));
}

/**
 * Завести аудиокнигу семьи (или вернуть уже заведённую с той же дорожкой и языком): статус «ждёт оплаты».
 * edition — версия книги на момент заказа (главы считаются по ней); voice — голос дорожки A (А2), у B — null.
 */
export async function create(
  i: { familyId: string; track: AudiobookTrack; lang: string; voice?: string | null; edition?: Edition | null },
  o: { region?: string | null } = {},
): Promise<AudiobookView> {
  if (!flagFor("audiobook_v1", await familyCtx(i.familyId))) throw new AudiobookError("flag");
  const r = await store(o.region).ensure({ family_id: i.familyId, track: i.track, lang: i.lang, status: "awaiting_payment", voice: i.track === "A" ? (i.voice ?? null) : null, edition: i.edition ?? null });
  return toView(r.row);
}

/** Аудиокниги семьи (все дорожки и языки). */
export async function status(familyId: string, o: { region?: string | null } = {}): Promise<AudiobookView[]> {
  return (await store(o.region).list(familyId)).map(toView);
}

/** Одна аудиокнига семьи по id; чужой id — null. */
export async function get(familyId: string, id: string, o: { region?: string | null } = {}): Promise<AudiobookView | null> {
  const r = await store(o.region).get(familyId, id);
  return r ? toView(r) : null;
}

/** Главы (по версии книги): номер, id, сколько ответов, готова ли, длительность. Пути наружу не отдаём. */
export async function chapters(familyId: string, id: string, o: { region?: string | null } = {}): Promise<Omit<AudiobookChapter, "m4a" | "mp3">[]> {
  const r = await store(o.region).get(familyId, id);
  return (r?.chapters ?? []).map((c) => ({ n: c.n, id: c.id, blocks: c.blocks, items: c.items, done: c.done, duration_sec: c.duration_sec }));
}

export interface AudiobookUrls {
  /** .m4b с метками глав — только когда «готово» */
  book: string | null;
  /** Готовые главы: m4a (AAC) и mp3 — ссылки на час через /api/media (файлы зашифрованы ключом семьи) */
  chapters: { n: number; id: string; m4a: string | null; mp3: string | null }[];
}

/** Ссылки на файлы (на час). Главы — по мере готовности, книга целиком — при «готово». */
export async function urls(familyId: string, id: string, o: { region?: string | null; downloadName?: string } = {}): Promise<AudiobookUrls | null> {
  const r = await store(o.region).get(familyId, id);
  if (!r) return null;
  const files = objectStoreFor(o.region ?? familyRegion()); // Х1 (#1570): файлы — в регионе семьи запроса
  const paths = r.chapters.flatMap((c) => (c.done ? [c.m4a, c.mp3].filter((p): p is string => Boolean(p)) : []));
  const signed = paths.length ? await files.signGetMany(AUDIOBOOK_BUCKET, paths, AUDIOBOOK_URL_TTL_SEC) : new Map<string, string>();
  const book =
    r.status === "ready" ? await files.signGet(AUDIOBOOK_BUCKET, bookPath(familyId, r.lang, r.track), AUDIOBOOK_URL_TTL_SEC, o.downloadName ? { downloadName: o.downloadName } : undefined).catch(() => null) : null;
  return {
    book,
    chapters: r.chapters.filter((c) => c.done).map((c) => ({ n: c.n, id: c.id, m4a: (c.m4a && signed.get(c.m4a)) || null, mp3: (c.mp3 && signed.get(c.mp3)) || null })),
  };
}

/** Поставить сборку строки в очередь jobs_v2 (повтор — дубль ключа, не вторая сборка). */
export async function enqueueBuild(familyId: string, id: string, o: { region?: string | null; origin?: string } = {}) {
  return enqueueJob({ kind: AUDIOBOOK_JOB, key: audiobookJobKey(id), payload: { family: familyId, id, ...(o.region ? { region: o.region } : {}) } }, { origin: o.origin });
}

async function move(familyId: string, id: string, to: AudiobookStatus, o: { region?: string | null; origin?: string }, patch: Partial<AudiobookRow> = {}) {
  const s = store(o.region);
  const r = await s.get(familyId, id);
  if (!r) throw new AudiobookError("not_found");
  if (r.status === to) return toView(r);
  if (!canMove(r.status, to)) throw new AudiobookError("status");
  if (!(await s.update(familyId, id, { status: to, ...patch }, [r.status]))) throw new AudiobookError("status");
  if (to === "queued") await enqueueBuild(familyId, id, o);
  return toView((await s.get(familyId, id))!);
}

/**
 * Оплачено (А3): B → в очередь (и сборка), A → ждёт подтверждения голоса. Х1: строка после возврата (failed refunded) —
 * та же покупка заново (ошибка и подтверждение сброшены). Х1 (#1562): аудиокнига куплена, а PDF уже собран — пересобрать
 * PDF, чтобы QR аудиокниги появился на обложке (сбой постановки не мешает оплате).
 */
export async function paid(familyId: string, id: string, o: { region?: string | null; origin?: string } = {}): Promise<AudiobookView> {
  const r = await store(o.region).get(familyId, id);
  if (!r) throw new AudiobookError("not_found");
  const again = r.status === "failed" && r.error === REFUNDED;
  const v = await move(familyId, id, paidStatus(r.track), o, again ? { error: null, attempts: 0, confirmed_at: null } : {});
  if (o.origin) await requeueCoverPdf(familyId, o.origin);
  return v;
}

/** Х1 (#1562): PDF уже собирали — поставить пересборку (обложка получит QR аудиокниги). PDF нет — ничего: соберётся с QR сам. */
export async function requeueCoverPdf(familyId: string, origin: string): Promise<boolean> {
  try {
    const { latestBook } = await import("@/lib/book/build");
    const book = await latestBook(familyId);
    if (!book?.pdf_url) return false;
    const { queueBookPdf } = await import("@/lib/book/background");
    await queueBookPdf(familyId, origin);
    return true;
  } catch (e) {
    console.warn(`[audiobook] ${familyId.slice(0, 8)}: пересборка PDF для QR не поставилась — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`);
    return false;
  }
}

/**
 * Х1 (#1567, #1568): бесплатный повтор после ошибки сборки — кнопкой семьи или поддержкой. Готовые главы и кэш абзацев
 * остаются (диктор не читает их второй раз); A без подтверждения — снова «ждёт подтверждения». После возврата — нельзя.
 */
export async function retry(familyId: string, id: string, o: { region?: string | null; origin?: string } = {}): Promise<AudiobookView> {
  const r = await store(o.region).get(familyId, id);
  if (!r) throw new AudiobookError("not_found");
  if (!retryable(r)) throw new AudiobookError("status");
  const to: AudiobookStatus = r.track === "A" && !r.confirmed_at ? "awaiting_confirm" : "queued";
  return move(familyId, id, to, o, { error: null, attempts: 0 });
}

/** Х1 (#1567): повтор поддержкой — все остановившиеся сборки семьи (кроме возврата денег). Сколько строк поставлено. */
export async function retryFamily(familyId: string, o: { region?: string | null; origin?: string } = {}): Promise<number> {
  let n = 0;
  for (const r of await store(o.region).list(familyId)) {
    if (!retryable(r)) continue;
    await retry(familyId, r.id, o);
    n++;
  }
  return n;
}

/**
 * Х1 (#1526): возврат денег за аудиокнигу останавливает сборку — строки семьи (ещё не готовые) → failed refunded.
 * Готовую не трогаем (её файлы уже у семьи; права снимает заказ). lang — только строки этого языка (null — все).
 */
export async function stopRefunded(familyId: string, o: { region?: string | null; lang?: string | null } = {}): Promise<number> {
  const s = store(o.region);
  let n = 0;
  for (const r of await s.list(familyId)) {
    if (o.lang && r.lang !== o.lang) continue;
    if (!["awaiting_confirm", "queued", "building", "failed"].includes(r.status)) continue;
    if (await s.update(familyId, r.id, { status: "failed", error: REFUNDED }, [r.status])) n++;
  }
  return n;
}

/** Х1 (#1526): после подтверждения «Книга вслух» (диктор начал работу) возврат не делаем — только через поддержку. */
export async function narratorStarted(familyId: string, o: { region?: string | null; lang?: string | null } = {}): Promise<boolean> {
  return (await store(o.region).list(familyId)).some((r) => r.track === "A" && !!r.confirmed_at && (!o.lang || r.lang === o.lang) && r.error !== REFUNDED);
}

/** Подтверждение дорожки A (семья прослушала образец голоса) → в очередь. */
export async function confirm(familyId: string, id: string, o: { region?: string | null; origin?: string } = {}): Promise<AudiobookView> {
  return move(familyId, id, "queued", o, { confirmed_at: new Date().toISOString() });
}

/** Пересобрать (готово / ошибка → в очередь): новые рассказы, другая версия книги. Счётчик пересборок растёт. */
export async function rebuild(familyId: string, id: string, o: { region?: string | null; origin?: string; edition?: Edition | null } = {}): Promise<AudiobookView> {
  const r = await store(o.region).get(familyId, id);
  if (!r) throw new AudiobookError("not_found");
  return move(familyId, id, "queued", o, {
    redo_count: r.redo_count + 1,
    chapters: [],
    chapters_done: 0,
    chapters_total: 0,
    duration_sec: null,
    ready_at: null,
    error: null,
    attempts: 0,
    ...(o.edition !== undefined ? { edition: o.edition } : {}),
  });
}

/**
 * А4 (#1523): оплаченная переозвучка дорожки A (готово / ошибка → ждёт подтверждения семьи, как первичная после оплаты).
 * Счётчик пересборок растёт; главы и прогресс — заново. Сборку ставит confirm.
 */
export async function redo(familyId: string, id: string, o: { region?: string | null; origin?: string; edition?: Edition | null } = {}): Promise<AudiobookView> {
  const r = await store(o.region).get(familyId, id);
  if (!r) throw new AudiobookError("not_found");
  if (r.track !== "A") throw new AudiobookError("status");
  return move(familyId, id, "awaiting_confirm", o, {
    redo_count: r.redo_count + 1,
    confirmed_at: null,
    chapters: [],
    chapters_done: 0,
    chapters_total: 0,
    duration_sec: null,
    ready_at: null,
    error: null,
    attempts: 0,
    ...(o.edition !== undefined ? { edition: o.edition } : {}),
  });
}

/** Х1 (#1570): действующий номер ссылки родных (сбой чтения — 0: ссылка как до отзыва; страница родных проверяет так же). */
export async function shareRev(familyId: string): Promise<number> {
  return (await audiobookShares()?.rev(familyId).catch(() => 0)) ?? 0;
}

/**
 * Х1 (#1570): «Отозвать ссылку» — прежние ссылки родных и QR прежнего PDF перестают открываться; новая ссылка — с новым номером.
 * PDF уже собирали — пересобрать (QR обложки — новая ссылка).
 */
export async function revokeShare(familyId: string, o: { origin?: string } = {}): Promise<number> {
  const s = audiobookShares();
  if (!s) throw new AudiobookError("no_db");
  const rev = await s.bump(familyId);
  if (o.origin) await requeueCoverPdf(familyId, o.origin);
  return rev;
}
