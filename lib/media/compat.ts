// А4-4 (#1043): копия зашифрованной записи для iPhone < iOS 17 (`*.aac.m4a`) — в функции сайта, без воркера и без KEK на раннере.
//
//   запись    `<семья>/<рассказчик>/story-<id>.<ext>` в бакете audio, зашифрована ключом семьи (files_enc)
//   нужна ли  как в audio-plan / audio-copy: mp3 / wav — нет; webm / ogg / opus — да; m4a / mp4 / 3gp — по кодеку в начале файла
//   копия     расшифровка потоком (EncryptedObjectStore.get) → ffmpeg stdin → AAC m4a (lib/media/ffmpeg) → проверка (mp4,
//             AAC, moov в начале, длительность) → `put` тем же путём `*.aac.m4a` — обёртка шифрует ключом семьи → проверка, что
//             лежит шифртекст нужного размера. Плеер уже берёт копию, если она есть (lib/book/chapter.ts playableSignedUrls)
//   повтор    копия есть — «уже», ничего не делаем (идемпотентно); открытая запись — не наша работа (workflow audio-transcode)
//   флаг      files_enc выключен на цели — «выключено», ничего не пишем: иначе копия зашифрованной записи легла бы открытой
//
// Чистый модуль: хранилище, часы и перекодировщик передаёт вызывающий (задание audio.compat, ручка /api/ops/audio-compat,
// загрузка записи без очереди). В отчёте — только числа и коды; ни путей, ни содержимого.
import { isPlayableCopy, playablePath } from "@/lib/book/playable";
import { copyNeedByHead, copyNeedByPath, HEAD_BYTES } from "@/lib/pipeline/audio-copy";
import { isEncryptedHead } from "@/lib/db/storage/crypto";
import { familyOfPath, type EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { listTree, readBytes } from "@/lib/db/storage/types";
import { TranscodeError, toAac, type AacResult, type TranscodeCode } from "./ffmpeg";
import { copyOk, inspectMp4 } from "./mp4";

export const AUDIO_BUCKET = "audio";
export const COMPAT_KIND = "audio.compat";

/** Запись больше — не перекодируем в функции (запись ≤ 20 мин: 64 кбит/с ≈ 10 МБ, диктофон 128 кбит/с ≈ 20 МБ). */
export const COMPAT_MAX_IN_BYTES = 48 * 1024 * 1024;

/**
 * Не начинать перекодировку, если до срока меньше: 20 минут записи на одном ядре — ≈ 12–14 с (замер А4-4 на Xeon 2,1 ГГц,
 * ffmpeg 7.0 static), плюс расшифровка, загрузка копии ≈ 15 МБ и проверка; запас ×2.
 */
export const COMPAT_MIN_START_MS = 30_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Путь записи рассказа семьи (как isOwnAudioPath; копия `.aac.m4a` и части загрузки сюда не подходят). */
const STORY_AUDIO = /^[0-9a-f-]{36}\/[A-Za-z0-9-]+\/story-[A-Za-z0-9-]+\.[a-z0-9]{2,5}$/i;

export function isStoryAudioPath(path: string, familyId?: string): boolean {
  if (!STORY_AUDIO.test(path) || isPlayableCopy(path)) return false;
  const fam = familyOfPath(path);
  return Boolean(fam && (!familyId || fam === familyId.toLowerCase()));
}

export type CompatOutcome =
  | "not_needed" // играет и так (mp3 / wav / AAC внутри)
  | "exists" // копия уже есть
  | "plain" // запись открытая — её копию делает workflow audio-transcode
  | "missing" // записи нет
  | "off" // files_enc выключен на цели — не пишем (копия легла бы открытой)
  | "need" // dry run: копия нужна
  | "too_big" // запись больше COMPAT_MAX_IN_BYTES
  | "no_time" // до срока мало — позже (курсор)
  | "made" // копия сделана и проверена
  | "failed"; // не вышло — запись как была, повтор доделает

export interface CompatResult {
  outcome: CompatOutcome;
  /** Код сбоя (TranscodeCode | check | store) — только для failed. */
  code?: TranscodeCode | "check" | "store";
  /** Байт копии (открытый размер). */
  bytes?: number;
}

export interface CompatDeps {
  now?: () => number;
  /** Перекодировщик (тесты подменяют); по умолчанию ffmpeg. */
  transcode?: (input: ReadableStream<Uint8Array>, o: { timeoutMs: number }) => Promise<AacResult>;
  minStartMs?: number;
}

/** Копия одной записи. `deadline` — срок вызывающего (мс): перекодировка начинается, только если до него ≥ minStartMs. */
export async function compatCopy(
  store: EncryptedObjectStore,
  path: string,
  o: { apply: boolean; deadline: number } & CompatDeps,
): Promise<CompatResult> {
  const now = o.now ?? Date.now;
  const need = copyNeedByPath(path);
  const copyPath = playablePath(path);
  if (need === "no" || !copyPath) return { outcome: "not_needed" };
  const enc = await store.isEncrypted(AUDIO_BUCKET, path);
  if (enc === null) return { outcome: "missing" };
  if (!enc) return { outcome: "plain" };
  if (await store.inner.head(AUDIO_BUCKET, copyPath)) return { outcome: "exists" };
  if (need === "sniff") {
    const head = await store.get(AUDIO_BUCKET, path, { range: [0, HEAD_BYTES - 1] });
    if (head && !copyNeedByHead((await readBytes(head)).subarray(0, HEAD_BYTES))) return { outcome: "not_needed" };
  }
  if (!store.active) return { outcome: "off" };
  const info = await store.head(AUDIO_BUCKET, path);
  if (!info) return { outcome: "missing" };
  if (info.size > COMPAT_MAX_IN_BYTES) return { outcome: "too_big" };
  if (!o.apply) return { outcome: "need" };
  const left = o.deadline - now();
  if (left < (o.minStartMs ?? COMPAT_MIN_START_MS)) return { outcome: "no_time" };

  const obj = await store.get(AUDIO_BUCKET, path);
  if (!obj) return { outcome: "missing" };
  let aac: AacResult;
  try {
    aac = await (o.transcode ?? toAac)(obj.body, { timeoutMs: left - 5_000 });
  } catch (e) {
    return { outcome: "failed", code: e instanceof TranscodeError ? e.code : "ffmpeg" };
  }
  // поток записи оборвался, а ffmpeg успел закрыть «короткий» файл — такой копии не верим
  if (aac.inBytes !== info.size) return { outcome: "failed", code: "input" };
  if (!copyOk(inspectMp4(aac.bytes))) return { outcome: "failed", code: "check" };
  try {
    await store.put(AUDIO_BUCKET, copyPath, aac.bytes, { contentType: "audio/mp4", upsert: true });
    // лежит шифртекст (ключ семьи), а открытый размер — как у копии; иначе копию убираем: открытой ей лежать нельзя
    const raw = await store.inner.get(AUDIO_BUCKET, copyPath, { range: [0, 3] });
    const sealed = raw ? isEncryptedHead(await readBytes(raw)) : false;
    const after = await store.head(AUDIO_BUCKET, copyPath);
    if (!sealed || after?.size !== aac.bytes.length) {
      await store.delete(AUDIO_BUCKET, [copyPath]).catch(() => 0);
      return { outcome: "failed", code: "store" };
    }
  } catch {
    return { outcome: "failed", code: "store" };
  }
  return { outcome: "made", bytes: aac.bytes.length };
}

export interface CompatCounts {
  /** Записей рассказов просмотрено. */
  files: number;
  notNeeded: number;
  exists: number;
  /** Открытые записи (их копии — workflow audio-transcode). */
  plain: number;
  /** Dry run: копия нужна. */
  need: number;
  made: number;
  tooBig: number;
  failed: number;
  /** files_enc выключен на цели — копию не писали. */
  disabled: number;
  /** Байт копий сделано. */
  bytes: number;
}

export const emptyCompatCounts = (): CompatCounts => ({ files: 0, notNeeded: 0, exists: 0, plain: 0, need: 0, made: 0, tooBig: 0, failed: 0, disabled: 0, bytes: 0 });

/** Коды сбоев по числу (только коды, без путей) — для заметки задания и отчёта. */
export type FailCodes = Partial<Record<NonNullable<CompatResult["code"]>, number>>;

function add(c: CompatCounts, r: CompatResult, codes: FailCodes) {
  c.files++;
  switch (r.outcome) {
    case "not_needed":
      c.notNeeded++;
      break;
    case "exists":
      c.exists++;
      break;
    case "plain":
      c.plain++;
      break;
    case "off":
      c.disabled++;
      break;
    case "need":
      c.need++;
      break;
    case "too_big":
      c.tooBig++;
      break;
    case "made":
      c.made++;
      c.bytes += r.bytes ?? 0;
      break;
    case "failed":
      c.failed++;
      if (r.code) codes[r.code] = (codes[r.code] ?? 0) + 1;
      break;
    case "missing":
      c.files--; // исчезла между листингом и чтением — не считаем
      break;
  }
}

export interface CompatRun extends CompatCounts {
  codes: FailCodes;
  /** Все пути пройдены. */
  done: boolean;
  /** Остановились по сроку: следующий непройденный путь (с него продолжить). */
  next: string | null;
}

/** Копии для списка записей по порядку (задание по одной истории: основной файл и части). */
export async function compatPaths(
  store: EncryptedObjectStore,
  paths: readonly string[],
  o: { apply: boolean; deadline: number } & CompatDeps,
): Promise<CompatRun> {
  const c = emptyCompatCounts();
  const codes: FailCodes = {};
  for (const path of paths) {
    let r: CompatResult;
    try {
      r = await compatCopy(store, path, o);
    } catch {
      r = { outcome: "failed", code: "store" }; // без текста ошибки: в нём бывает путь
    }
    if (r.outcome === "no_time") return { ...c, codes, done: false, next: path };
    add(c, r, codes);
    if (r.outcome === "failed" && r.code === "no_ffmpeg") return { ...c, codes, done: true, next: null }; // дальше то же самое
  }
  return { ...c, codes, done: true, next: null };
}

/**
 * Копии для записей одной семьи (разовый проход по уже зашифрованным): папка семьи в бакете audio, записи рассказов по пути
 * (алфавит); `from` — продолжить с этого пути (включительно), остановились — `next` (тот, что не пройден).
 */
export async function compatFamily(
  store: EncryptedObjectStore,
  familyId: string,
  o: { apply: boolean; deadline: number; from?: string | null } & CompatDeps,
): Promise<CompatRun> {
  const id = familyId.toLowerCase();
  const entries = (await listTree(store.inner, AUDIO_BUCKET, `${id}/`, 10))
    .map((e) => e.path)
    .filter((p) => isStoryAudioPath(p, id) && (!o.from || p >= o.from))
    .sort();
  return compatPaths(store, entries, o);
}

// ── задание очереди ──

export interface CompatPayload {
  /** История (key задания). */
  story: string;
  family: string;
  /** Записи истории (основной файл и части длинной записи) — пути из id, без содержимого. */
  paths: string[];
  region?: string;
}

export function isCompatPayload(p: Record<string, unknown>): p is Record<string, unknown> & CompatPayload {
  if (typeof p.story !== "string" || !UUID.test(p.story) || typeof p.family !== "string" || !Array.isArray(p.paths) || p.paths.length === 0 || p.paths.length > 12) return false;
  if (p.region !== undefined && typeof p.region !== "string") return false;
  return p.paths.every((x) => typeof x === "string" && isStoryAudioPath(x, p.family as string));
}

/** Задание копии для одной истории; key — по истории (дубль не встаёт, пока первое в очереди или идёт). */
export function compatSpec(p: CompatPayload): { kind: string; key: string; payload: Record<string, unknown>; maxAttempts: number } {
  const story = p.story.toLowerCase();
  return {
    kind: COMPAT_KIND,
    key: `${COMPAT_KIND}:${story}`,
    payload: { story, family: p.family.toLowerCase(), paths: [...p.paths], ...(p.region ? { region: p.region } : {}) },
    maxAttempts: 3,
  };
}

/** Заметка задания / строка лога: только числа и коды. */
export function compatNote(r: CompatRun): Record<string, unknown> {
  const n: Record<string, unknown> = { files: r.files, made: r.made };
  for (const k of ["exists", "notNeeded", "plain", "tooBig", "failed", "disabled"] as const) if (r[k]) n[k] = r[k];
  if (Object.keys(r.codes).length) n.codes = r.codes;
  return n;
}

// ── курсор разового прохода (/api/ops/audio-compat): «семья» — пройдена; «семья|запись» — продолжить с этой записи ──

export interface CompatCursor {
  family: string;
  /** Продолжить в этой семье с этой записи; null — семья пройдена, дальше следующие. */
  from: string | null;
}

export function parseCompatCursor(s: unknown): CompatCursor | null {
  if (typeof s !== "string" || !s) return null;
  const i = s.indexOf("|");
  const family = (i < 0 ? s : s.slice(0, i)).toLowerCase();
  if (!UUID.test(family)) return null;
  const from = i < 0 ? null : s.slice(i + 1);
  if (from !== null && !isStoryAudioPath(from, family)) return null;
  return { family, from };
}

export const formatCompatCursor = (c: CompatCursor) => (c.from ? `${c.family}|${c.from}` : c.family);

