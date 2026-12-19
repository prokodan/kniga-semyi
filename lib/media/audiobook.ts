// А1 (#1519, флаг audiobook_v1): звук аудиокниги — чистые аргументы ffmpeg и сборка из файлов временной папки.
// Без server-only: модуль зовут тесты (фикстуры из lavfi) и задание очереди. Бинарник — lib/media/ffmpeg (FFMPEG_PATH →
// ffmpeg-static → PATH). ffprobe не нужен (в ffmpeg-static его нет): длительность — из mvhd (./mp4.ts), громкость — ebur128.
//
//   ответ    (только дорожка B) моно 44,1 кГц → подавление шума afftdn → паузы длиннее 1,5 с ужимаются до 1,5 с
//            (silenceremove, порог −45 dBFS) → AAC 128 кбит/с — промежуточный файл ответа (кэш: глава пересобирается без
//            повторной чистки ответов)
//   глава    заставка «Глава N. …», [вопрос-клип, ответ, …] с короткими паузами → склейка → loudnorm −16 LUFS (TP −1,5) →
//            один проход, два выхода: AAC m4a (для .m4b) и MP3 (по главам)
//   книга    m4a глав → .m4b (muxer ipod, без перекодирования) с метками глав (ffmetadata) — Apple Books, плееры подкастов
//
// Приватность (принцип №1): входы — расшифрованные файлы семьи во временной папке 0700 в памяти (/dev/shm), удаляются в finally
// вызывающим. В лог — ничего: stderr ffmpeg не печатаем (кроме чисел замера громкости).
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { findFfmpeg, runFfmpeg, TranscodeError } from "./ffmpeg";
import { inspectMp4 } from "./mp4";

/** Целевая громкость (решение Данила): −16 LUFS, пик −1,5 dBTP — как у подкастов и Apple Books. */
export const AB_LUFS = -16;
export const AB_TRUE_PEAK = -1.5;
export const AB_LRA = 11;
/** Паузы в живом ответе длиннее — ужимаются до этой длины. */
export const AB_PAUSE_MAX_SEC = 1.5;
/** Порог тишины для обрезки пауз. */
export const AB_SILENCE_DB = -45;
export const AB_RATE = 44_100;
/** Пауза после клипа (заставка, вопрос) и после ответа — чтобы вопрос и ответ не слипались. */
export const AB_GAP_SEC = 0.6;
/** Битрейт выходов (моно, голос). */
export const AB_BITRATE = "96k";

export type PieceKind = "clip" | "answer";

export interface Piece {
  kind: PieceKind;
  /** Файл во временной папке. */
  file: string;
}

const mono = `aresample=${AB_RATE},aformat=sample_fmts=fltp:channel_layouts=mono`;

/** Фильтр живого ответа дорожки B: моно → шумоподавление (только B) → паузы > 1,5 с ужимаются до 1,5 с. */
export function answerFilter(o: { denoise: boolean }): string {
  return [
    mono,
    ...(o.denoise ? ["afftdn=nf=-25"] : []),
    `silenceremove=stop_periods=-1:stop_duration=${AB_PAUSE_MAX_SEC}:stop_threshold=${AB_SILENCE_DB}dB`,
  ].join(",");
}

const quiet = ["-hide_banner", "-loglevel", "error", "-nostdin"];
/** Вход из файла: только протокол file (файл семьи — недоверенный вход, никаких сетевых протоколов). */
const fileIn = (f: string) => ["-protocol_whitelist", "file", "-i", f];

/** Аргументы чистки ответа: первая аудиодорожка → фильтр ответа → AAC 128 кбит/с, moov в начале. */
export function cleanArgs(input: string, output: string, o: { denoise: boolean } = { denoise: true }): string[] {
  return [...quiet, ...fileIn(input), "-vn", "-map", "0:a:0", "-af", answerFilter(o), "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-f", "mp4", "-y", output];
}

/**
 * Аргументы главы: каждый кусок → моно 44,1 кГц + пауза AB_GAP_SEC → склейка → loudnorm (−16 LUFS) → asplit: m4a (AAC) и MP3.
 * title / track — в метаданные MP3 и m4a (файлы шифруются ключом семьи).
 */
export function chapterArgs(pieces: readonly Piece[], out: { m4a: string; mp3: string }, meta: { title: string; track: number }): string[] {
  if (!pieces.length) throw new Error("chapterArgs: пустая глава");
  const inputs = pieces.flatMap((p) => fileIn(p.file));
  const chains = pieces.map((_, i) => `[${i}:a:0]${mono},apad=pad_dur=${AB_GAP_SEC}[s${i}]`);
  const concat = `${pieces.map((_, i) => `[s${i}]`).join("")}concat=n=${pieces.length}:v=0:a=1,loudnorm=I=${AB_LUFS}:TP=${AB_TRUE_PEAK}:LRA=${AB_LRA},${mono},asplit=2[m][p]`;
  const md = ["-metadata", `title=${meta.title}`, "-metadata", `track=${meta.track}`];
  return [
    ...quiet,
    ...inputs,
    "-filter_complex",
    [...chains, concat].join(";"),
    "-map", "[m]", "-c:a", "aac", "-b:a", AB_BITRATE, ...md, "-movflags", "+faststart", "-f", "mp4", "-y", out.m4a,
    "-map", "[p]", "-c:a", "libmp3lame", "-b:a", AB_BITRATE, ...md, "-id3v2_version", "3", "-f", "mp3", "-y", out.mp3,
  ];
}

/** Строка ffmetadata: `=`, `;`, `#`, `\` и перевод строки экранируются обратной косой. */
export function metaEscape(s: string): string {
  return s.replace(/[\\=;#\n]/g, (c) => (c === "\n" ? " " : `\\${c}`));
}

export interface ChapterMark {
  title: string;
  durationSec: number;
}

/** Файл ffmetadata с метками глав (мс). */
export function chaptersMeta(title: string, chapters: readonly ChapterMark[]): string {
  const lines = [";FFMETADATA1", `title=${metaEscape(title)}`, "genre=Audiobook"];
  let at = 0;
  for (const c of chapters) {
    const end = at + Math.max(1, Math.round(c.durationSec * 1000));
    lines.push("[CHAPTER]", "TIMEBASE=1/1000", `START=${at}`, `END=${end}`, `title=${metaEscape(c.title)}`);
    at = end;
  }
  return `${lines.join("\n")}\n`;
}

/** Аргументы .m4b: список m4a глав (concat) + метки глав → без перекодирования, muxer ipod, moov в начале. */
export function m4bArgs(list: string, meta: string, out: string): string[] {
  return [
    ...quiet,
    "-f", "concat", "-safe", "0", "-protocol_whitelist", "file", "-i", list,
    ...fileIn(meta),
    "-map", "0:a", "-map_metadata", "1", "-map_chapters", "1", "-c", "copy", "-movflags", "+faststart", "-f", "ipod", "-y", out,
  ];
}

/**
 * Х1 (#1521): аргументы склейки частей длинной главы без перекодирования (concat, -c copy): части уже выровнены по
 * громкости и в нужных кодеках, склейка укладывается в шаг функции при любой длине главы.
 */
export function partsArgs(list: string, out: string, kind: "m4a" | "mp3", meta: { title: string; track: number }): string[] {
  const md = ["-metadata", `title=${meta.title}`, "-metadata", `track=${meta.track}`];
  return [
    ...quiet,
    "-f", "concat", "-safe", "0", "-protocol_whitelist", "file", "-i", list,
    "-map", "0:a", "-c", "copy", ...md,
    ...(kind === "m4a" ? ["-movflags", "+faststart", "-f", "mp4"] : ["-id3v2_version", "3", "-f", "mp3"]),
    "-y", out,
  ];
}

/** Строка файла списка concat: путь в одинарных кавычках, кавычка внутри — `'\''`. */
export const concatLine = (file: string) => `file '${file.replace(/'/g, "'\\''")}'`;

async function bin(o: { bin?: string }): Promise<string> {
  const b = o.bin ?? (await findFfmpeg());
  if (!b) throw new TranscodeError("no_ffmpeg");
  return b;
}

/** Длительность m4a / m4b по mvhd; нет — ошибка «empty». */
export async function mp4Duration(file: string): Promise<number> {
  const info = inspectMp4(new Uint8Array(await readFile(file)));
  if (!info.ftyp || !info.aac || !info.durationSec) throw new TranscodeError("empty");
  return info.durationSec;
}

/** Почистить ответ (B): файл → файл AAC; длительность результата. */
export async function cleanAnswer(input: string, output: string, o: { timeoutMs: number; bin?: string; denoise?: boolean }): Promise<number> {
  await runFfmpeg(await bin(o), cleanArgs(input, output, { denoise: o.denoise ?? true }), o.timeoutMs);
  return mp4Duration(output);
}

/** Собрать главу: куски по порядку → m4a + mp3; длительность главы (по m4a). */
export async function buildChapterAudio(
  pieces: readonly Piece[],
  out: { m4a: string; mp3: string },
  meta: { title: string; track: number },
  o: { timeoutMs: number; bin?: string },
): Promise<number> {
  await runFfmpeg(await bin(o), chapterArgs(pieces, out, meta), o.timeoutMs);
  return mp4Duration(out.m4a);
}

/** Х1 (#1521): склеить готовые части главы (m4a и mp3) без перекодирования; длительность — по m4a. */
export async function joinChapterParts(
  dir: string,
  parts: readonly { m4a: string; mp3: string }[],
  out: { m4a: string; mp3: string },
  meta: { title: string; track: number },
  o: { timeoutMs: number; bin?: string },
): Promise<number> {
  if (!parts.length) throw new Error("joinChapterParts: нет частей");
  const b = await bin(o);
  for (const kind of ["m4a", "mp3"] as const) {
    const list = join(dir, `parts-${kind}.txt`);
    await writeFile(list, `${parts.map((p) => concatLine(p[kind])).join("\n")}\n`, { mode: 0o600 });
    await runFfmpeg(b, partsArgs(list, out[kind], kind, meta), o.timeoutMs);
  }
  return mp4Duration(out.m4a);
}

/** Собрать .m4b из m4a глав (файлы во временной папке dir). */
export async function buildM4b(
  dir: string,
  chapters: readonly (ChapterMark & { file: string })[],
  title: string,
  out: string,
  o: { timeoutMs: number; bin?: string },
): Promise<number> {
  if (!chapters.length) throw new Error("buildM4b: нет глав");
  const list = join(dir, "chapters.txt");
  const meta = join(dir, "chapters.meta");
  await writeFile(list, `${chapters.map((c) => concatLine(c.file)).join("\n")}\n`, { mode: 0o600 });
  await writeFile(meta, chaptersMeta(title, chapters), { mode: 0o600 });
  await runFfmpeg(await bin(o), m4bArgs(list, meta, out), o.timeoutMs);
  return mp4Duration(out);
}

/** Интегральная громкость файла (LUFS) по ebur128 — проверка сборки и тесты. null — не разобрали. */
export async function measureLufs(file: string, o: { timeoutMs: number; bin?: string }): Promise<number | null> {
  const err = await runFfmpeg(await bin(o), ["-hide_banner", "-nostats", "-nostdin", ...fileIn(file), "-af", "ebur128=framelog=quiet", "-f", "null", "-"], o.timeoutMs, { stderr: true });
  const all = [...err.matchAll(/\bI:\s+(-?\d+(?:\.\d+)?)\s+LUFS/g)];
  const last = all.at(-1);
  return last ? Number(last[1]) : null;
}
