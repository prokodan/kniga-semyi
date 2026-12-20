// А1 (#1519, флаг audiobook_v1): контракт аудиокниги для А2 (дорожка A), А3 (экраны), А4 (продажа), ТР4 (голос tr).
// Без server-only и без базы: типы, статусы, переходы и пути файлов — чистые. Описание — docs/v3/AUDIOBOOK.md.
import type { Edition } from "@/content/editions";

/** A «Книга вслух» (диктор читает текст книги), B «Голос рассказчика» (живые ответы + вопросы клипами). */
export type AudiobookTrack = "A" | "B";
export const AUDIOBOOK_TRACKS: readonly AudiobookTrack[] = ["A", "B"];

/**
 * awaiting_payment → (оплачено) → awaiting_confirm (только A) → queued → building → ready | failed.
 * B после оплаты сразу queued. Переозвучка A (оплачена) — ready → awaiting_confirm (А2 / А4).
 */
export type AudiobookStatus = "awaiting_payment" | "awaiting_confirm" | "queued" | "building" | "ready" | "failed";
export const AUDIOBOOK_STATUSES: readonly AudiobookStatus[] = ["awaiting_payment", "awaiting_confirm", "queued", "building", "ready", "failed"];

/** Глава аудиокниги: номер, id главы версии книги, разделы карты жизни, сколько кусков (клипы + ответы), итог. */
export interface AudiobookChapter {
  /** Номер главы с 1 (= номер трека) */
  n: number;
  /** id главы версии книги (content/editions.ts): у Короткой объединённые — свои, у остальных — id раздела */
  id: string;
  blocks: string[];
  /** Ответов в главе (B) / абзацев (A) */
  items: number;
  done: boolean;
  duration_sec: number | null;
  /** Пути файлов главы в бакете audio (папка семьи), когда глава готова */
  m4a: string | null;
  mp3: string | null;
  /**
   * Х1 (#1567): отпечаток состава главы (B — пути ответов и тексты вопросов; A — отпечатки абзацев и живых вставок).
   * Пересборка после новых рассказов оставляет готовыми главы с тем же отпечатком. Старые строки — без него.
   */
  sig?: string;
  /**
   * П1 (#1601): сколько клипов библиотеки (заставка, вопрос) не нашлось при сборке главы B — глава звучала без них. Голос
   * перенесли (клипы появились) — сторож пересобирает главу. Нет поля / 0 — всё было.
   */
  noclip?: number;
}

/** Строка таблицы audiobooks. В ней нет имён и текстов: только номера, коды, числа и пути в папке семьи. */
export interface AudiobookRow {
  id: string;
  family_id: string;
  /** Язык дорожки: B — язык рассказа, A — язык книги */
  lang: string;
  track: AudiobookTrack;
  status: AudiobookStatus;
  /** A — голос диктора (фиксируется на книгу); B — голос клипов вопросов библиотеки */
  voice: string | null;
  edition: Edition | null;
  confirmed_at: string | null;
  chapters: AudiobookChapter[];
  chapters_total: number;
  chapters_done: number;
  duration_sec: number | null;
  redo_count: number;
  attempts: number;
  error: string | null;
  ready_at: string | null;
  /** П1 (#1602): когда в аудиокнигу добавились главы после апгрейда версии книги (семья видит отметку); null — не было */
  added_at?: string | null;
  /** Ф1 (#1620): номер версии, которая собирается / готова (0 — прежняя папка дорожки, N — `…/vN/`). Старые строки — 0 */
  ver?: number;
  /** Ф1 (#1620): прежняя готовая версия, пока новая не собрана целиком (её слушают семья и родные); null — нет */
  live?: AudiobookLive | null;
  created_at: string;
  updated_at: string;
}

export type AudiobookPatch = Partial<
  Pick<AudiobookRow, "status" | "voice" | "edition" | "confirmed_at" | "chapters" | "chapters_total" | "chapters_done" | "duration_sec" | "redo_count" | "attempts" | "error" | "ready_at" | "lang" | "added_at" | "ver" | "live">
>;

/**
 * Ф1 (#1620, решение Данила 20.12): опубликованная версия дорожки, пока рядом собирается новая (переозвучка A, пересборка B).
 * Только номера, числа, коды и пути в папке семьи.
 */
export interface AudiobookLive {
  ver: number;
  chapters: AudiobookChapter[];
  chapters_total: number;
  chapters_done: number;
  duration_sec: number | null;
  ready_at: string | null;
  confirmed_at: string | null;
  edition: Edition | null;
  voice: string | null;
  redo_count: number;
}

export interface NewAudiobook {
  family_id: string;
  lang: string;
  track: AudiobookTrack;
  status: AudiobookStatus;
  voice?: string | null;
  edition?: Edition | null;
}

/** Куда можно перейти из статуса (порт и задание проверяют; гонка двух оплат не откатывает готовую дорожку назад). */
export const TRANSITIONS: Readonly<Record<AudiobookStatus, readonly AudiobookStatus[]>> = {
  awaiting_payment: ["awaiting_confirm", "queued"],
  // Х1 (#1526): возврат до подтверждения останавливает строку; Ф1 (#1620): возврат переозвучки — прежняя версия снова «готово»
  awaiting_confirm: ["queued", "failed", "ready"],
  queued: ["building", "failed"],
  building: ["building", "ready", "failed", "queued"],
  ready: ["awaiting_confirm", "queued"], // переозвучка A (оплачена) / пересборка B после правки книги
  failed: ["queued", "awaiting_confirm"],
};

/**
 * Х1 (#1567, #1568, #1526): коды строки, которые видит экран (без текста модели):
 *   wait_book — книга ещё не готова (нет готовых рассказов / текста): строка в очереди, сборка начнётся сама;
 *   synth:<код> — диктор не смог прочитать абзац после нескольких попыток (повтор — бесплатно, кнопкой);
 *   refunded — оформлен возврат: сборка остановлена, повтора нет.
 */
export const WAIT_BOOK = "wait_book";
export const REFUNDED = "refunded";
/** Можно ли семье / поддержке бесплатно перезапустить упавшую строку. */
export const retryable = (r: Pick<AudiobookRow, "status" | "error">): boolean => r.status === "failed" && r.error !== REFUNDED && r.error !== REDO_REFUNDED;
/**
 * П1 (#1603): вернули деньги за переозвучку до её подтверждения — строка остановлена (бесплатного повтора нет: иначе
 * переозвучка без оплаты). Ф1 (#1620): есть прежняя готовая версия — возврат возвращает её (строка снова «готово»); этот код
 * остаётся только у строки без прежней версии.
 */
export const REDO_REFUNDED = "redo_refunded";

export const canMove = (from: AudiobookStatus, to: AudiobookStatus) => TRANSITIONS[from].includes(to);

/** Статус после оплаты: A ждёт подтверждения семьи, B — сразу в очередь. */
export const paidStatus = (track: AudiobookTrack): AudiobookStatus => (track === "A" ? "awaiting_confirm" : "queued");

// ── Хранилище файлов: бакет audio, папка семьи → файлы шифруются ключом семьи (files_enc) ─────────────────────────────
export const AUDIOBOOK_BUCKET = "audio";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LANG = /^[a-z]{2}$/;

/** Папка дорожки: `<семья>/audiobook/<язык>/<a|b>`. */
export function trackDir(familyId: string, lang: string, track: AudiobookTrack): string {
  if (!UUID.test(familyId) || !LANG.test(lang) || !AUDIOBOOK_TRACKS.includes(track)) throw new Error("audiobook: неверный путь");
  return `${familyId.toLowerCase()}/audiobook/${lang}/${track.toLowerCase()}`;
}

/** Ф1 (#1620): папка версии — 0: папка дорожки (как до версий), N > 0: `<папка>/vN` (рядом, прежняя не перезаписывается). */
export function verDir(familyId: string, lang: string, track: AudiobookTrack, ver = 0): string {
  if (!Number.isInteger(ver) || ver < 0) throw new Error("audiobook: неверная версия");
  const dir = trackDir(familyId, lang, track);
  return ver > 0 ? `${dir}/v${ver}` : dir;
}

/** Файлы главы версии: `<папка версии>/ch-01.m4a`, `<папка версии>/ch-01.mp3`. */
export function chapterPaths(familyId: string, lang: string, track: AudiobookTrack, n: number, ver = 0): { m4a: string; mp3: string } {
  const base = `${verDir(familyId, lang, track, ver)}/ch-${String(n).padStart(2, "0")}`;
  return { m4a: `${base}.m4a`, mp3: `${base}.mp3` };
}

/** Книга целиком с метками глав: `<папка версии>/book.m4b`. */
export const bookPath = (familyId: string, lang: string, track: AudiobookTrack, ver = 0) => `${verDir(familyId, lang, track, ver)}/book.m4b`;

/** Промежуточный файл: почищенный ответ B (кэш по истории и части записи) — `<папка>/work/<история>-<часть>.m4a`. */
export function workPath(familyId: string, lang: string, storyId: string, part: number, tag: string): string {
  if (!UUID.test(storyId)) throw new Error("audiobook: неверный id истории");
  // tag — отпечаток пути записи (hex): перезаписанный ответ (новый файл) не возьмёт старую чистку
  if (!/^[0-9a-f]{6,16}$/.test(tag) || !Number.isInteger(part) || part < 0) throw new Error("audiobook: неверный кусок ответа");
  return `${trackDir(familyId, lang, "B")}/work/${storyId.toLowerCase()}-${part}-${tag}.m4a`;
}

/**
 * А2 (#1553): озвученный абзац дорожки A — кэш по отпечатку (текст для голоса + модель + голос + стиль + язык):
 * `<папка A>/work/p-<hex>.m4a`. Правка абзаца → новый отпечаток → пересинтез только его.
 */
export function paraPath(familyId: string, lang: string, hash: string): string {
  if (!/^[0-9a-f]{16,64}$/.test(hash)) throw new Error("audiobook: неверный отпечаток абзаца");
  return `${trackDir(familyId, lang, "A")}/work/p-${hash}.m4a`;
}

/** А2: «Прослушать имена» (А3) — список имён и мест голосом диктора: `<папка A>/names-<hex>.m4a` (кэш по отпечатку списка). */
export function namesPath(familyId: string, lang: string, hash: string): string {
  if (!/^[0-9a-f]{16,64}$/.test(hash)) throw new Error("audiobook: неверный отпечаток списка имён");
  return `${trackDir(familyId, lang, "A")}/names-${hash}.m4a`;
}

/**
 * Х1 (#1574): живая запись в дорожке A (ответ рассказчика на вопрос родных, голос родных) — почищенная копия:
 * `<папка A>/work/live-<ключ>-<отпечаток пути>.m4a`. key — id рассказа / голоса (uuid).
 */
export function liveWorkPath(familyId: string, lang: string, key: string, part: number, tag: string): string {
  if (!UUID.test(key)) throw new Error("audiobook: неверный id записи");
  if (!/^[0-9a-f]{6,16}$/.test(tag) || !Number.isInteger(part) || part < 0) throw new Error("audiobook: неверный кусок записи");
  return `${trackDir(familyId, lang, "A")}/work/live-${key.toLowerCase()}-${part}-${tag}.m4a`;
}

/** Х1 (#1521): часть длинной главы (склейка частями): `<папка>/work/ch-01-p2-<отпечаток>.{m4a,mp3}`. */
export function chapterPartPaths(familyId: string, lang: string, track: AudiobookTrack, n: number, part: number, sig: string): { m4a: string; mp3: string } {
  if (!/^[0-9a-f]{6,32}$/.test(sig) || !Number.isInteger(part) || part < 0) throw new Error("audiobook: неверная часть главы");
  const base = `${trackDir(familyId, lang, track)}/work/ch-${String(n).padStart(2, "0")}-p${part}-${sig}`;
  return { m4a: `${base}.m4a`, mp3: `${base}.mp3` };
}

/** Файл аудиокниги семьи (для проверки ссылок и уборки): папка семьи / audiobook / …. */
export function isAudiobookPath(familyId: string, path: string): boolean {
  return path.startsWith(`${familyId.toLowerCase()}/audiobook/`) && !path.includes("..");
}

// ── Ф1 (#1620, решение Данила 20.12): версии ─────────────────────────────────────────────────────────────────────────
// Готовая дорожка уходит на пересборку (переозвучка A, пересборка B, новые главы) — прежняя версия остаётся в live, новая
// собирается рядом (ver + 1) и подменяет прежнюю только целиком готовой. Файлы прежней — через RETIRE_AFTER_MS после подмены.

/** Файлы прежней версии удаляются через столько после подмены. */
export const RETIRE_AFTER_MS = 7 * 24 * 60 * 60_000;

/** Снимок готовой строки — прежняя версия. */
export const liveOf = (r: AudiobookRow): AudiobookLive => ({
  ver: r.ver ?? 0,
  chapters: r.chapters,
  chapters_total: r.chapters_total,
  chapters_done: r.chapters_done,
  duration_sec: r.duration_sec,
  ready_at: r.ready_at,
  confirmed_at: r.confirmed_at,
  edition: r.edition,
  voice: r.voice,
  redo_count: r.redo_count,
});

/**
 * Патч «начать новую версию»: готовая строка без прежней версии — снимок в live и ver + 1. Строка не готова (ещё / уже
 * собирается, упала) или прежняя версия уже есть — ничего: продолжаем ту же новую версию, прежняя остаётся прежней.
 */
export function versionPatch(r: AudiobookRow): AudiobookPatch {
  if (r.status !== "ready" || r.live) return {};
  return { live: liveOf(r), ver: (r.ver ?? 0) + 1 };
}

/** Патч «вернуть прежнюю версию» (возврат переозвучки до подтверждения): строка снова «готово», как до покупки. */
export function restorePatch(r: AudiobookRow): AudiobookPatch | null {
  const l = r.live;
  if (!l) return null;
  return {
    status: "ready",
    ver: l.ver,
    live: null,
    chapters: l.chapters,
    chapters_total: l.chapters_total,
    chapters_done: l.chapters_done,
    duration_sec: l.duration_sec,
    ready_at: l.ready_at,
    confirmed_at: l.confirmed_at,
    edition: l.edition,
    voice: l.voice,
    redo_count: l.redo_count,
    error: null,
    attempts: 0,
  };
}

/** Что слушать сейчас: готовая строка — её версия; новая ещё собирается / упала, а прежняя есть — прежняя; иначе — текущая. */
export interface ServedVersion {
  ver: number;
  chapters: AudiobookChapter[];
  /** Вся книга готова (.m4b и zip) */
  complete: boolean;
  edition: Edition | null;
  durationSec: number | null;
  readyAt: string | null;
  /** Это прежняя версия (новая рядом ещё не готова) */
  previous: boolean;
}

export function servedVersion(r: AudiobookRow): ServedVersion {
  if (r.status !== "ready" && r.live) {
    const l = r.live;
    return { ver: l.ver, chapters: l.chapters, complete: true, edition: l.edition, durationSec: l.duration_sec, readyAt: l.ready_at, previous: true };
  }
  return { ver: r.ver ?? 0, chapters: r.chapters, complete: r.status === "ready", edition: r.edition, durationSec: r.duration_sec, readyAt: r.ready_at, previous: false };
}

/** Пути файлов версии (главы и .m4b), без кэша work/. */
export function versionFiles(familyId: string, lang: string, track: AudiobookTrack, v: { ver: number; chapters: readonly AudiobookChapter[] }): string[] {
  return [...v.chapters.flatMap((c) => [c.m4a, c.mp3].filter((p): p is string => Boolean(p))), bookPath(familyId, lang, track, v.ver)];
}

/**
 * Файлы прежней версии, которые можно удалить после подмены: её главы и .m4b, кроме тех, что новая версия взяла себе
 * (неизменённые главы пересборки остаются по прежним путям) и кроме кэша work/.
 */
export function retirePaths(r: Pick<AudiobookRow, "family_id" | "lang" | "track" | "chapters"> & { ver?: number; live?: AudiobookLive | null }, old: AudiobookLive): string[] {
  const keep = new Set(versionFiles(r.family_id, r.lang, r.track, { ver: r.ver ?? 0, chapters: r.chapters }));
  if (r.live) for (const p of versionFiles(r.family_id, r.lang, r.track, r.live)) keep.add(p);
  return [...new Set(versionFiles(r.family_id, r.lang, r.track, old))].filter((p) => !keep.has(p) && isAudiobookPath(r.family_id, p) && !p.includes("/work/"));
}
