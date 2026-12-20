// Х1 (#1521): склейка главы, которая укладывается в шаг функции при любой длине. Короткая глава — как раньше, одним
// вызовом ffmpeg (loudnorm на всю главу). Длинная (оценка > PART_SEC) — частями: каждая часть собирается отдельным
// вызовом в своём шаге и кэшируется в work/ по отпечатку входа (ch-NN-pK-<отпечаток>), в последнем шаге части склеиваются
// без перекодирования (concat, -c copy) — секунды при любой длине. Часть упала / шаг кончился — следующий шаг продолжит
// с первой несобранной части, готовые не пересобираются.
import { createHash } from "node:crypto";
import { rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { buildChapterAudio, joinChapterParts, type Piece } from "@/lib/media/audiobook";
import { TranscodeError } from "@/lib/media/ffmpeg";
import type { ObjectStore } from "@/lib/db/storage/types";
import { download, headMany, upload } from "./build-b";
import { AUDIOBOOK_BUCKET, chapterPartPaths, chapterPaths, type AudiobookTrack } from "./types";

/** Длина части (оценка, с): 15 мин ≈ 8 с + 15 мс на секунду звука — с запасом в шаге. */
export const PART_SEC = 15 * 60;
export const ASSEMBLE_BASE_MS = 8_000;
export const ASSEMBLE_MS_PER_SEC = 15;
/** Склейка частей без перекодирования */
export const JOIN_MS = 10_000;

/** Кусок главы: оценка длительности, ключ для отпечатка части и загрузка в локальные файлы. */
export interface Seg {
  est: number;
  key: string;
  load(dir: string): Promise<Piece[]>;
}

export interface AssembleDeps {
  files: ObjectStore;
  now(): number;
  deadline: number;
  bin?: string;
}

export type AssembleResult = { state: "more" } | { state: "done"; durationSec: number; m4a: string; mp3: string; parts: number };

/** Куски по частям: часть закрывается, когда следующий кусок вывел бы её за PART_SEC. */
export function splitParts(segs: readonly Seg[], max = PART_SEC): Seg[][] {
  const parts: Seg[][] = [];
  let cur: Seg[] = [];
  let est = 0;
  for (const s of segs) {
    if (cur.length && est + s.est > max) {
      parts.push(cur);
      cur = [];
      est = 0;
    }
    cur.push(s);
    est += s.est;
  }
  if (cur.length) parts.push(cur);
  return parts;
}

const fits = (d: AssembleDeps, est: number) => d.deadline - d.now() >= ASSEMBLE_BASE_MS + est * ASSEMBLE_MS_PER_SEC;
const timeout = (d: AssembleDeps) => Math.max(5_000, d.deadline - d.now() - 3_000);

async function render(d: AssembleDeps, dir: string, segs: readonly Seg[], out: { m4a: string; mp3: string }, meta: { title: string; track: number }): Promise<number> {
  const pieces: Piece[] = [];
  for (const s of segs) pieces.push(...(await s.load(dir)));
  if (!pieces.length) throw new TranscodeError("empty");
  const sec = await buildChapterAudio(pieces, out, meta, { timeoutMs: timeout(d), bin: d.bin });
  if (!(await stat(out.mp3).catch(() => null))?.size) throw new TranscodeError("empty");
  await Promise.all(pieces.map((p) => rm(p.file, { force: true })));
  return sec;
}

/**
 * Собрать главу n дорожки в chapterPaths. worked — шаг уже что-то сделал (тогда при нехватке времени — «ещё»,
 * иначе пробуем: шаг без прогресса не должен уходить в бесконечную цепочку «ещё»).
 */
export async function assembleChapter(
  d: AssembleDeps,
  c: { familyId: string; lang: string; track: AudiobookTrack; n: number; title: string; ver?: number },
  segs: readonly Seg[],
  dir: string,
  worked: boolean,
  o: { partSec?: number } = {},
): Promise<AssembleResult> {
  const meta = { title: c.title, track: c.n };
  // Ф1 (#1620): глава новой версии — в папке версии (прежняя версия рядом не перезаписывается)
  const final = chapterPaths(c.familyId, c.lang, c.track, c.n, c.ver ?? 0);
  const parts = splitParts(segs, o.partSec);
  const out = { m4a: join(dir, "ch.m4a"), mp3: join(dir, "ch.mp3") };
  if (parts.length <= 1) {
    const est = segs.reduce((a, s) => a + s.est, 0);
    if (worked && !fits(d, est)) return { state: "more" };
    const sec = await render(d, dir, segs, out, meta);
    await upload(d.files, out.m4a, final.m4a, "audio/mp4");
    await upload(d.files, out.mp3, final.mp3, "audio/mpeg");
    return { state: "done", durationSec: Math.round(sec * 10) / 10, m4a: final.m4a, mp3: final.mp3, parts: 1 };
  }

  const paths = parts.map((p, i) => chapterPartPaths(c.familyId, c.lang, c.track, c.n, i, createHash("sha256").update(`${c.title}|${i}|${p.map((s) => s.key).join("|")}`).digest("hex").slice(0, 16)));
  const have = await headMany(d.files, paths.flatMap((p) => [p.m4a, p.mp3]));
  let did = worked;
  for (let i = 0; i < parts.length; i++) {
    if (have[2 * i] && have[2 * i + 1]) continue;
    const est = parts[i]!.reduce((a, s) => a + s.est, 0);
    if (did && !fits(d, est)) return { state: "more" };
    const po = { m4a: join(dir, `part-${i}.m4a`), mp3: join(dir, `part-${i}.mp3`) };
    await render(d, dir, parts[i]!, po, meta);
    await upload(d.files, po.m4a, paths[i]!.m4a, "audio/mp4");
    await upload(d.files, po.mp3, paths[i]!.mp3, "audio/mpeg");
    await Promise.all([rm(po.m4a, { force: true }), rm(po.mp3, { force: true })]);
    did = true;
  }
  if (did && d.deadline - d.now() < JOIN_MS) return { state: "more" };
  const local = paths.map((_, i) => ({ m4a: join(dir, `j-${i}.m4a`), mp3: join(dir, `j-${i}.mp3`) }));
  for (let i = 0; i < paths.length; i++) {
    // часть пропала (уборка / сбой) — следующий шаг соберёт её заново
    if (!(await download(d.files, paths[i]!.m4a, local[i]!.m4a)) || !(await download(d.files, paths[i]!.mp3, local[i]!.mp3))) return { state: "more" };
  }
  const sec = await joinChapterParts(dir, local, out, meta, { timeoutMs: timeout(d), bin: d.bin });
  await upload(d.files, out.m4a, final.m4a, "audio/mp4");
  await upload(d.files, out.mp3, final.mp3, "audio/mpeg");
  await d.files.delete(AUDIOBOOK_BUCKET, paths.flatMap((p) => [p.m4a, p.mp3])).catch(() => undefined);
  return { state: "done", durationSec: Math.round(sec * 10) / 10, m4a: final.m4a, mp3: final.mp3, parts: parts.length };
}
