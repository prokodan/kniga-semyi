// А2д (флаг jobs_heavy, #1006): «Экспорт книги» больших книг — архив собирается частями в нескольких тиках очереди.
// Без server-only и окружения: хранилище и часы передаются (тесты гоняют это на памяти с виртуальным временем).
//
// Как устроено:
//  · план (первый шаг): мелкое из памяти (README, главы, древо) + файлы потоком (PDF, аудио) с размерами из `head`;
//    больше предела (lib/hosting → exportMaxBytes) — ExportTooBig: тёплое сообщение и письмо, а не «Собираем» без конца;
//  · сбор: каждый шаг (≤ бюджета шага хостинга) читает файлы из ObjectStore расшифрованными (get) и пишет ОДНУ часть
//    `<семья>/export/work/part-NNN.bin` потоком (putStream): записи ZIP «заголовок → данные → хвост с CRC». Следующий файл
//    начинаем, только если по скорости этого шага он уложится; первый файл шага идёт всегда (шаг обязан продвинуться);
//  · манифест `<семья>/export/work/manifest.json` — что сделано (смещения, CRC), что осталось, размеры частей; пишется ПОСЛЕ
//    части: оборвали посреди — шаг повторится с того же места и перезапишет ту же часть (идемпотентно);
//  · склейка (последний шаг): сначала серверная — `ObjectStore.compose` (S3: UploadPartCopy, части не читаются заново; #1049),
//    иначе части подряд + центральный каталог — один ZIP потоком в `<семья>/export/archive.zip`; рабочие файлы убираются.
//    Supabase Storage серверной склейки не имеет — прежний путь, потоком; файлы семьи при files_enc S3 склеивает без расшифровки
//    (сборный файл KSEF 2, А4-3 #1060: части-шифртексты — сегменты как есть);
//  · маленький архив, который целиком успевает в первый шаг, пишется сразу одним потоком (без частей и склейки);
//    повтор после сбоя (попытка > 1) частей не пропускает — всегда по частям, чтобы шаг продвигался.
// Приватность №1: в манифесте — имена записей архива (раздел и номер), размеры и CRC; ни текстов, ни имён людей. Рабочие файлы
// лежат под папкой семьи — шифруются ключом семьи (files_enc) и уходят вместе с семьёй при удалении.
import { getBytes, ObjectStoreError, type ObjectStore } from "@/lib/db/storage/types";
import type { ExportData } from "@/lib/db/cabinet/sql";
import { exportPlan, EXPORT_BUCKET, exportPath, type ExportFileRef } from "./service";
import { centralDirectory, descriptorBytes, localHeader, recordBytes, type PartEntry } from "./zip-stream";
import { CRC32_INIT, crc32, crc32Final, crc32Update, type ZipEntry } from "./zip";

export const workDir = (familyId: string) => `${familyId}/export/work`;
export const manifestPath = (familyId: string) => `${workDir(familyId)}/manifest.json`;
export const partPath = (familyId: string, index: number) => `${workDir(familyId)}/part-${String(index).padStart(3, "0")}.bin`;

/** Скорость по умолчанию (байт/с), пока шаг её не измерил: осторожно, чтобы первый шаг не взял лишнего. */
export const DEFAULT_RATE_BPS = 3 * 1024 * 1024;
/** Запас шага: запись манифеста, закрытие потока, ответ тика. */
export const STEP_SAFETY_MS = 6_000;
/** «Сразу одним потоком» — только если по оценке уходит не больше доли оставшегося времени. */
export const DIRECT_SHARE = 0.6;
/** Манифест без движения дольше этого — прогон брошен (убили функцию, задание dead); новый запрос начинает заново. */
export const EXPORT_STALE_MS = 45 * 60_000;
/** Серверную склейку (compose) пробуем в этом же шаге, только если до срока осталось не меньше (иначе — отдельным шагом с полным бюджетом). */
export const COMPOSE_ROOM_MS = 15_000;
/** Доля шкалы прогресса, которую занимает сбор; остальное — склейка. */
const COLLECT_SHARE = 90;

export class ExportTooBig extends Error {
  constructor(
    readonly bytes: number,
    readonly limit: number,
  ) {
    super("Архив больше предела");
    this.name = "ExportTooBig";
  }
}

export interface Manifest {
  v: 1;
  runId: string;
  startedAt: number;
  updatedAt: number;
  /** Файлов к потоковой записи (PDF и аудио) и их байт — для прогресса */
  total: number;
  bytesTotal: number;
  todo: ExportFileRef[];
  /** Сколько файлов уже в частях и сколько байт */
  cursor: number;
  bytesDone: number;
  entries: PartEntry[];
  /** Размеры записанных частей, по порядку */
  parts: number[];
  missing: number;
  /** Измеренная скорость чтения+записи, байт/с (последний шаг) */
  rateBps: number | null;
}

export interface ExportRun {
  now(): number;
  /** Шаг обязан закончиться до этого момента (мс) */
  deadline: number;
  /** Какая это попытка шага (1 — первая) */
  attempt: number;
  /** Предел архива, байт (lib/hosting → exportMaxBytes) */
  maxBytes: number;
  /** Дата файлов в архиве */
  at: Date;
  log?: (line: string) => void;
}

export type ExportStep =
  | { kind: "continue"; progress: ExportProgress }
  | { kind: "done"; files: number; bytes: number; missing: number }
  /** Этим прогоном ведётся другой / манифест чужой — ничего не делали */
  | { kind: "noop" };

export interface ExportProgress {
  stage: "collect" | "merge";
  /** 0–100, растёт монотонно: сбор — до 90, склейка — 95 */
  pct: number;
  done: number;
  total: number;
  bytesDone: number;
  bytesTotal: number;
  /** Прогон живой (манифест обновлялся недавно) */
  fresh: boolean;
}

const enc = new TextEncoder();
const dec = new TextDecoder();

async function readManifest(files: ObjectStore, familyId: string): Promise<Manifest | null> {
  const f = await getBytes(files, EXPORT_BUCKET, manifestPath(familyId));
  if (!f) return null;
  try {
    const m = JSON.parse(dec.decode(f.bytes)) as Manifest;
    return m && m.v === 1 && Array.isArray(m.todo) && Array.isArray(m.entries) && Array.isArray(m.parts) ? m : null;
  } catch {
    return null;
  }
}

async function writeManifest(files: ObjectStore, familyId: string, m: Manifest): Promise<void> {
  await files.put(EXPORT_BUCKET, manifestPath(familyId), enc.encode(JSON.stringify(m)), { contentType: "application/json", upsert: true });
}

/** Убрать рабочие файлы прогона (манифест и части). Ошибки не пробрасываем: уборка не должна ломать результат. */
export async function cleanWork(files: ObjectStore, familyId: string, parts?: number): Promise<void> {
  try {
    const n: number = parts ?? (await files.list(EXPORT_BUCKET, workDir(familyId))).length;
    const paths = [manifestPath(familyId)];
    for (let i = 0; i < Math.max(n, 0) + 2; i++) paths.push(partPath(familyId, i));
    await files.delete(EXPORT_BUCKET, paths);
  } catch {
    // следующая уборка (удаление семьи, повторный экспорт) доберёт
  }
}

/** Прогресс живого прогона для кабинета; нет манифеста — null (маленький архив одним шагом или ещё не начали). */
export async function exportProgress(files: ObjectStore, familyId: string, now: number = Date.now()): Promise<ExportProgress | null> {
  const m = await readManifest(files, familyId);
  return m ? progressOf(m, now) : null;
}

function progressOf(m: Manifest, now: number): ExportProgress {
  const collecting = m.cursor < m.total;
  const pct = collecting ? Math.min(COLLECT_SHARE, Math.floor((COLLECT_SHARE * m.bytesDone) / Math.max(m.bytesTotal, 1))) : 95;
  return {
    stage: collecting ? "collect" : "merge",
    pct,
    done: m.cursor,
    total: m.total,
    bytesDone: m.bytesDone,
    bytesTotal: m.bytesTotal,
    fresh: now - m.updatedAt < EXPORT_STALE_MS,
  };
}

/** Идёт ли прогон, который не стоит начинать заново (живой манифест). */
export async function exportRunning(files: ObjectStore, familyId: string, now: number = Date.now()): Promise<boolean> {
  const p = await exportProgress(files, familyId, now);
  return Boolean(p?.fresh);
}

// ── потоковая запись части ──

interface Piece {
  entries: PartEntry[];
  /** Сколько файлов взято (включая пропавшие) и сколько байт данных записано */
  taken: number;
  bytes: number;
  missing: number;
  /** Байт всего в части */
  size: number;
  /** Скорость шага, байт/с (None — нечего мерить) */
  rateBps: number | null;
}

/**
 * Поток части: мелкие записи из памяти (если заданы), затем файлы из хранилища, пока по скорости укладываемся в срок. Режим
 * `direct` — весь архив одним потоком: файлы без остановки, в конце центральный каталог (части и склейка не нужны).
 */
function pieceStream(o: {
  files: ObjectStore;
  part: number;
  small: ZipEntry[];
  todo: ExportFileRef[];
  from: number;
  direct: boolean;
  rateBps: number;
  run: ExportRun;
}): { stream: ReadableStream<Uint8Array>; result: () => Piece } {
  const { files, run } = o;
  const piece: Piece = { entries: [], taken: 0, bytes: 0, missing: 0, size: 0, rateBps: null };
  const started = run.now();
  let streamed = 0;

  const rate = () => {
    const el = (run.now() - started) / 1000;
    return streamed > 4 * 1024 * 1024 && el > 0 ? streamed / el : o.rateBps;
  };
  // Файл укладывается, если и по скорости (байт/с), и по среднему времени на файл (запрос, ключ, заголовки — у мелких файлов
  // оно главное) он закончится до срока. Среднее — по уже взятым файлам этого шага; консервативно, чтобы не выйти за срок.
  const fits = (f: ExportFileRef) => {
    const avgFileMs = piece.taken > 0 ? (run.now() - started) / piece.taken : 0;
    return run.now() + Math.max((f.size / rate()) * 1000, avgFileMs) + STEP_SAFETY_MS <= run.deadline;
  };
  const guard = () => {
    // прямой проход нельзя продолжить в следующем шаге: вышли за срок — стоп, повтор пойдёт частями (попытка > 1)
    if (o.direct && run.now() > run.deadline) throw new Error("export: прямой проход не успел за шаг");
  };

  async function* gen(): AsyncGenerator<Uint8Array> {
    const at = run.at;
    const push = (e: PartEntry) => piece.entries.push(e);
    for (const e of o.small) {
      const crc = crc32(e.data);
      const h = localHeader(e.name, { crc, size: e.data.length, date: at, descriptor: false });
      push({ name: e.name, part: o.part, offset: piece.size, size: e.data.length, crc, dd: false, time: h.time, date: h.date });
      piece.size += h.bytes.length + e.data.length;
      yield h.bytes;
      if (e.data.length) yield e.data;
    }
    for (let i = o.from; i < o.todo.length; i++) {
      const f = o.todo[i]!;
      // первый файл шага идёт всегда (шаг обязан продвинуться), дальше — только если укладываемся
      if (!o.direct && piece.taken > 0 && !fits(f)) break;
      guard();
      const obj = await files.get(f.bucket, f.path);
      piece.taken++;
      if (!obj) {
        piece.missing++;
        continue;
      }
      const h = localHeader(f.name, { crc: 0, size: 0, date: at, descriptor: true });
      const offset = piece.size;
      yield h.bytes;
      piece.size += h.bytes.length;
      let crc = CRC32_INIT;
      let size = 0;
      const reader = obj.body.getReader();
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value?.length) continue;
          guard();
          crc = crc32Update(crc, value);
          size += value.length;
          streamed += value.length;
          piece.size += value.length;
          yield value;
        }
      } finally {
        await reader.cancel().catch(() => undefined);
      }
      const fin = crc32Final(crc);
      const tail = descriptorBytes(fin, size);
      piece.size += tail.length;
      piece.bytes += size;
      push({ name: f.name, part: o.part, offset, size, crc: fin, dd: true, time: h.time, date: h.date });
      yield tail;
    }
    if (o.direct) {
      const cd = centralDirectory(piece.entries, [0]);
      piece.size += cd.length;
      yield cd;
    }
    const el = (run.now() - started) / 1000;
    piece.rateBps = streamed > 0 && el > 0 ? Math.round(streamed / el) : null;
  }

  const it = gen();
  const stream = new ReadableStream<Uint8Array>({
    async pull(c) {
      try {
        const r = await it.next();
        if (r.done) c.close();
        else c.enqueue(r.value);
      } catch (e) {
        c.error(e);
      }
    },
    async cancel() {
      await it.return(undefined).catch(() => undefined);
    },
  });
  return { stream, result: () => piece };
}

// ── шаги ──

async function plan(d: { files: ObjectStore }, data: ExportData, run: ExportRun, runId: string): Promise<{ m: Manifest; small: ZipEntry[] }> {
  const p = await exportPlan(data, d.files);
  const smallBytes = p.small.reduce((n, e) => n + recordBytes(e.name, e.data.length, false), 0);
  const filesBytes = p.files.reduce((n, f) => n + f.size, 0);
  if (smallBytes + filesBytes > run.maxBytes) throw new ExportTooBig(smallBytes + filesBytes, run.maxBytes);
  const t = run.now();
  return {
    small: p.small,
    m: {
      v: 1,
      runId,
      startedAt: t,
      updatedAt: t,
      total: p.files.length,
      bytesTotal: filesBytes,
      todo: p.files,
      cursor: 0,
      bytesDone: 0,
      entries: [],
      parts: [],
      missing: p.missing,
      rateBps: null,
    },
  };
}

/**
 * Один шаг сбора: одна часть — или весь архив одним потоком, если он успевает за один раз (direct). Возвращает новый манифест
 * (часть записана) либо `{ direct }` — архив готов, файлов в нём столько-то.
 */
async function collect(
  d: { files: ObjectStore },
  familyId: string,
  m: Manifest,
  small: ZipEntry[],
  run: ExportRun,
): Promise<{ next: Manifest } | { direct: { entries: number; missing: number } }> {
  const rate = m.rateBps ?? DEFAULT_RATE_BPS;
  const remaining = m.todo.slice(m.cursor).reduce((n, f) => n + f.size, 0);
  const smallBytes = small.reduce((n, e) => n + e.data.length, 0);
  const left = run.deadline - run.now() - STEP_SAFETY_MS;
  const direct = m.parts.length === 0 && m.cursor === 0 && run.attempt === 1 && ((remaining + smallBytes) / rate) * 1000 <= left * DIRECT_SHARE;
  const part = m.parts.length;
  const path = direct ? exportPath(familyId) : partPath(familyId, part);
  const { stream, result } = pieceStream({ files: d.files, part, small, todo: m.todo, from: m.cursor, direct, rateBps: rate, run });
  await d.files.putStream(EXPORT_BUCKET, path, stream, { contentType: direct ? "application/zip" : "application/octet-stream", upsert: true });
  const piece = result();
  if (direct) {
    const info = await d.files.head(EXPORT_BUCKET, path);
    if (!info || info.size !== piece.size) throw new Error("export: размер архива не сошёлся");
    return { direct: { entries: piece.entries.length, missing: m.missing + piece.missing } };
  }
  return {
    next: {
      ...m,
      updatedAt: run.now(),
      cursor: m.cursor + piece.taken,
      bytesDone: m.bytesDone + piece.bytes,
      entries: [...m.entries, ...piece.entries],
      parts: [...m.parts, piece.size],
      missing: m.missing + piece.missing,
      rateBps: piece.rateBps ?? m.rateBps,
    },
  };
}

export interface MergeResult {
  bytes: number;
  /** compose — склеило хранилище; stream — части прочитаны и записаны потоком */
  via: "compose" | "stream";
}

function layout(m: Pick<Manifest, "parts" | "entries">) {
  const bases: number[] = [];
  let at = 0;
  for (const size of m.parts) {
    bases.push(at);
    at += size;
  }
  const cd = centralDirectory(m.entries, bases);
  return { cd, parts: at, total: at + cd.length };
}

/**
 * #1049: склейка силами хранилища (ObjectStore.compose; S3 — UploadPartCopy; при files_enc — сборный файл без расшифровки, #1060).
 * null — хранилище так не умеет (Supabase; часть открытая — флаг включали посреди сбора): вызывающий склеивает потоком. Размеры частей сверяются с манифестом заранее (как и при потоке: повреждена —
 * ошибка). Сбой самой склейки на первой попытке — исключение (повтор задания с паузой: сеть и S3 моргают); на повторной
 * попытке — тоже null: хранилище её не осилило (например, S3-протокол без UploadPartCopy), берём прежний путь.
 */
export async function composeMerge(d: { files: ObjectStore }, familyId: string, m: Pick<Manifest, "parts" | "entries">, run: ExportRun): Promise<MergeResult | null> {
  const { cd, total } = layout(m);
  const sources = m.parts.map((_, i) => partPath(familyId, i));
  for (let i = 0; i < sources.length; i++) {
    const info = await d.files.head(EXPORT_BUCKET, sources[i]!);
    if (!info) throw new Error("export: нет части архива");
    if (info.size !== m.parts[i]) throw new Error("export: часть архива повреждена");
  }
  let done = false;
  try {
    done = await d.files.compose(EXPORT_BUCKET, sources, exportPath(familyId), { contentType: "application/zip", upsert: true, tail: cd });
  } catch (e) {
    if (run.attempt <= 1) throw e;
    run.log?.(`[export] ${familyId.slice(0, 8)}: серверная склейка не вышла (${e instanceof ObjectStoreError ? "ошибка хранилища" : "сбой"}), склеиваем потоком`);
    return null;
  }
  if (!done) return null;
  const info = await d.files.head(EXPORT_BUCKET, exportPath(familyId));
  if (!info || info.size !== total) throw new Error("export: размер архива не сошёлся");
  return { bytes: total, via: "compose" };
}

/** Склейка потоком: части подряд и центральный каталог — один ZIP (читает все части ещё раз). */
export async function mergeStream(d: { files: ObjectStore }, familyId: string, m: Pick<Manifest, "parts" | "entries">, run: ExportRun): Promise<MergeResult> {
  const { cd, total } = layout(m);
  async function* gen(): AsyncGenerator<Uint8Array> {
    for (let i = 0; i < m.parts.length; i++) {
      const obj = await d.files.get(EXPORT_BUCKET, partPath(familyId, i));
      if (!obj) throw new Error("export: нет части архива");
      let read = 0;
      const reader = obj.body.getReader();
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value?.length) continue;
          // склейку нельзя продолжить в следующем шаге (один объект — один поток): не успели — честно «слишком большая»
          if (run.now() > run.deadline) throw new ExportTooBig(total, run.maxBytes);
          read += value.length;
          yield value;
        }
      } finally {
        await reader.cancel().catch(() => undefined);
      }
      if (read !== m.parts[i]) throw new Error("export: часть архива повреждена");
    }
    yield cd;
  }
  const it = gen();
  const stream = new ReadableStream<Uint8Array>({
    async pull(c) {
      try {
        const r = await it.next();
        if (r.done) c.close();
        else c.enqueue(r.value);
      } catch (e) {
        c.error(e);
      }
    },
    async cancel() {
      await it.return(undefined).catch(() => undefined);
    },
  });
  await d.files.putStream(EXPORT_BUCKET, exportPath(familyId), stream, { contentType: "application/zip", upsert: true });
  const info = await d.files.head(EXPORT_BUCKET, exportPath(familyId));
  if (!info || info.size !== total) throw new Error("export: размер архива не сошёлся");
  return { bytes: total, via: "stream" };
}

/**
 * Один выполнение задания family.export (heavy): продвинуть прогон `runId` настолько, насколько хватает бюджета шага.
 * continue — поставить продолжение (то же задание, тот же runId); done — архив лежит в хранилище; noop — этим прогоном
 * ведётся другой (повторный клик, брошенный манифест).
 * Исключения: ExportTooBig — не повторять (тёплое сообщение); остальные — повтор по правилам задания.
 */
export async function runExportChunked(
  d: { files: ObjectStore; loadData: () => Promise<ExportData | null> },
  familyId: string,
  runId: string,
  run: ExportRun,
): Promise<ExportStep> {
  let m = await readManifest(d.files, familyId);
  if (m && m.runId !== runId) {
    if (run.now() - m.updatedAt < EXPORT_STALE_MS) return { kind: "noop" }; // идёт другой прогон
    await cleanWork(d.files, familyId, m.parts.length); // брошенный — начинаем заново
    m = null;
  }
  let small: ZipEntry[] = [];
  let triedCompose = false;
  // в лог — только способ, размер и время склейки (замер для #1050), без путей и содержимого
  const timed = async <T extends MergeResult | null>(f: () => Promise<T>, how: string): Promise<T> => {
    const t = run.now();
    const r = await f();
    if (r) run.log?.(`[export] ${familyId.slice(0, 8)}: склейка ${how}, ${Math.round(r.bytes / 1048576)} МБ, ${((run.now() - t) / 1000).toFixed(1)} с`);
    return r;
  };
  const finishMerge = async (r: MergeResult, done: Manifest): Promise<ExportStep> => {
    await cleanWork(d.files, familyId, done.parts.length);
    return { kind: "done", files: done.entries.length, bytes: r.bytes, missing: done.missing };
  };
  if (!m) {
    const data = await d.loadData();
    if (!data) return { kind: "done", files: 0, bytes: 0, missing: 0 }; // семью уже удалили
    ({ m, small } = await plan(d, data, run, runId));
  }
  for (;;) {
    if (m.cursor < m.total || small.length) {
      const step = await collect(d, familyId, m, small, run);
      small = [];
      if ("direct" in step) {
        // весь архив лёг одним потоком: частей и склейки нет
        await cleanWork(d.files, familyId, m.parts.length);
        const bytes = (await d.files.head(EXPORT_BUCKET, exportPath(familyId)))?.size ?? 0;
        return { kind: "done", files: step.direct.entries, bytes, missing: step.direct.missing };
      }
      m = step.next;
      await writeManifest(d.files, familyId, m);
      run.log?.(`[export] ${familyId.slice(0, 8)}: часть ${m.parts.length}, файлов ${m.cursor}/${m.total}, ${Math.round(m.bytesDone / 1048576)} из ${Math.round(m.bytesTotal / 1048576)} МБ`);
      if (m.cursor < m.total) {
        // сбор не закончен: времени много (контейнер) — ещё одна часть здесь же, иначе продолжение в очереди
        const need = ((m.todo[m.cursor]?.size ?? 0) / (m.rateBps ?? DEFAULT_RATE_BPS)) * 1000 + STEP_SAFETY_MS;
        if (run.deadline - run.now() > need * 1.5) continue;
        return { kind: "continue", progress: progressOf(m, run.now()) };
      }
      // сбор закончен. Сначала серверная склейка (#1049) — она почти не зависит от размера, пробуем здесь же, если есть запас
      // времени; хранилище так не умеет — склейка потоком здесь же, только если по скорости успеваем, иначе отдельным шагом
      if (run.deadline - run.now() > COMPOSE_ROOM_MS) {
        triedCompose = true;
        const cur = m;
        const c = await timed(() => composeMerge(d, familyId, cur, run), "compose");
        if (c) return finishMerge(c, cur);
      }
      const mergeMs = (m.parts.reduce((n, x) => n + x, 0) / (m.rateBps ?? DEFAULT_RATE_BPS)) * 1000 + STEP_SAFETY_MS;
      if (run.deadline - run.now() < mergeMs * 1.3) return { kind: "continue", progress: progressOf(m, run.now()) };
    }
    const last = m;
    const r = (!triedCompose && (await timed(() => composeMerge(d, familyId, last, run), "compose"))) || (await timed(() => mergeStream(d, familyId, last, run), "stream"));
    return finishMerge(r, last);
  }
}
