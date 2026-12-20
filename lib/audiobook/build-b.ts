// А1 (#1519, флаг audiobook_v1): сборка дорожки B «Голос рассказчика» — один шаг фонового задания audiobook.build.
// Чистый модуль: хранилище строк, хранилище файлов (обёртка шифрования files_enc), план, клипы библиотеки и часы передаёт
// вызывающий (lib/audiobook/server.ts — задание очереди jobs_v2; тесты — память и настоящий ffmpeg).
//
// Шаг делает столько, сколько успевает до срока функции, и говорит «ещё» — очередь ставит следующий шаг тем же ключом:
//   1. queued → building (claim: одна сборка за раз); план; скелет глав в строке (номера, id, сколько ответов)
//   2. первая неготовая глава: ответы чистятся по одному (шум, паузы) → промежуточный файл `work/` (кэш: повтор и
//      пересборка главы не чистят ответ заново) → заставка + [вопрос-клип, ответ…] → loudnorm → m4a + mp3 главы
//   3. все главы готовы → .m4b с метками глав (без перекодирования) → ready
// Битая запись (ffmpeg не прочитал) или файла нет — ответ пропускается и считается в заметке, книга собирается дальше.
// Файлы — в бакете audio в папке семьи: обёртка шифрует их ключом семьи. Расшифрованные входы — во временной папке 0700
// в памяти (/dev/shm), удаляется в finally. В лог и заметку — только числа и коды.
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { buildM4b, cleanAnswer } from "@/lib/media/audiobook";
import { scratchDir, TranscodeError } from "@/lib/media/ffmpeg";
import type { ObjectStore } from "@/lib/db/storage/types";
import { assembleChapter, type Seg } from "./assemble";
import type { PlanChapter, TrackBPlan } from "./plan";
import type { AudiobookStore } from "./store";
import { AUDIOBOOK_BUCKET, bookPath, retirePaths, WAIT_BOOK, workPath, type AudiobookChapter, type AudiobookRow } from "./types";

/** Сборка «building» без движения дольше — умерла (функцию убили), следующий шаг перехватывает. */
export const BUILD_STALE_MS = 15 * 60_000;

/**
 * Ф1 (#1620): новая версия подменила прежнюю — какие файлы прежней удалить позже (её главы и .m4b, кроме глав, которые
 * новая версия оставила себе по прежним путям). Прежней версии не было — ничего.
 */
export function retireOf(row: AudiobookRow, chapters: AudiobookChapter[]): { retire?: string[]; retireVer?: number } {
  if (!row.live) return {};
  const retire = retirePaths({ ...row, chapters, live: null }, row.live);
  return retire.length ? { retire, retireVer: row.live.ver } : {};
}
/** Не начинать чистку ответа, если до срока меньше. */
export const CLEAN_RESERVE_MS = 25_000;

export interface BuildBDeps {
  store: AudiobookStore;
  files: ObjectStore;
  /** План дорожки по строке (источник — рассказы семьи, главы — версия книги строки) */
  plan(row: AudiobookRow): Promise<TrackBPlan>;
  /** Клип библиотеки: первый найденный текст из списка → байты MP3; нет — null */
  clip(texts: readonly string[], lang: string): Promise<Uint8Array | null>;
  now(): number;
  /** Срок шага (мс): после него функцию убьют */
  deadline: number;
  bin?: string;
  /** Название книги в метаданных .m4b */
  title?: string;
  /**
   * Х1 (#1574): фраза диктора (вопрос родного, подпись голоса, название новой главы) → путь почищенного m4a в бакете (кэш по
   * тексту и голосу); pauseMs — бюджет / квота / провайдер (шаг на паузу); null — синтеза нет (фраза пропускается).
   */
  say?(row: AudiobookRow, text: string): Promise<{ path: string } | { pauseMs: number } | null>;
  /** П1 (#1601): есть ли в библиотеке готовый клип хотя бы для одного текста (без скачивания); нет — глава помечается noclip */
  clipReady?(texts: readonly string[], lang: string): Promise<boolean>;
}

/**
 * П1 (#1601): сколько клипов библиотеки (заставки, вопросы без фразы диктора) главе B сейчас не хватает. Та же мера при сборке
 * (поле noclip главы) и у сторожа: стало меньше — голос перенесли, главу пересобираем.
 */
export async function chapterNoclip(ch: Pick<PlanChapter, "intro" | "items">, lang: string, ready: (texts: readonly string[], lang: string) => Promise<boolean>): Promise<number> {
  let n = 0;
  for (const t of ch.intro) if (!(await ready([t], lang))) n++;
  for (const i of ch.items) if (!i.say && i.question.length && !(await ready(i.question, i.lang))) n++;
  return n;
}

export type StepState = "skipped" | "more" | "ready" | "failed";

export type StepResult =
  /** Ф1 (#1620): retire — файлы прежней версии после подмены (удаляет задание через RETIRE_AFTER_MS), retireVer — её номер */
  | { state: StepState; note: Record<string, number | string>; retire?: string[]; retireVer?: number }
  /** Х1 (#1567): ответов ещё нет — строка ждёт книгу (queued, wait_book), задание смотрит снова через retryInMs */
  | { state: "paused"; retryInMs: number; note: Record<string, number | string> };

/** Х1 (#1567, #1569): отпечаток состава главы B — новые / изменённые / убранные ответы меняют его (глава пересобирается). */
export function chapterSig(c: Pick<PlanChapter, "intro" | "items" | "sayIntro">): string {
  const h = createHash("sha256");
  h.update(JSON.stringify([c.intro, c.sayIntro ?? "", c.items.map((i) => [i.storyId, i.question[0] ?? "", i.say ?? "", i.answers.map((a) => a.path)])]));
  return h.digest("hex").slice(0, 12);
}

/**
 * Скелет глав строки по плану: глава с тем же номером, id и составом (sig) остаётся готовой, остальные — заново.
 * Х1 (#1567): так готовая аудиокнига дособирается после новых рассказов — заново только изменённые главы.
 */
export function chapterSkeleton(row: Pick<AudiobookRow, "chapters">, plan: TrackBPlan): { chapters: AudiobookChapter[]; changed: boolean } {
  let changed = row.chapters.length !== plan.chapters.length;
  const chapters = plan.chapters.map((c, i) => {
    const sig = chapterSig(c);
    const old = row.chapters[i];
    if (old && old.id === c.id && old.n === c.n && (old.sig === undefined || old.sig === sig)) return old.sig ? old : { ...old, sig };
    changed = true;
    return { n: c.n, id: c.id, blocks: c.blocks, items: c.items.length, done: false, duration_sec: null, m4a: null, mp3: null, sig };
  });
  return { chapters, changed };
}

export async function download(files: ObjectStore, path: string, to: string): Promise<boolean> {
  const obj = await files.get(AUDIOBOOK_BUCKET, path);
  if (!obj) return false;
  await pipeline(Readable.fromWeb(obj.body as unknown as NodeReadableStream<Uint8Array>), createWriteStream(to, { mode: 0o600 }));
  return true;
}

export async function upload(files: ObjectStore, file: string, path: string, contentType: string): Promise<void> {
  await files.putStream(AUDIOBOOK_BUCKET, path, Readable.toWeb(createReadStream(file)) as unknown as ReadableStream<Uint8Array>, { contentType, upsert: true });
}

/** Х1 (#1567): книги ещё нет — ждём и смотрим снова через это время (строка остаётся queued, error wait_book). */
export const WAIT_BOOK_MS = 30 * 60_000;

/** Есть ли файлы в бакете — параллельно, пачками по 10 (длинная глава не тратит шаг на последовательные HEAD). */
export async function headMany(files: ObjectStore, paths: readonly string[]): Promise<boolean[]> {
  const out: boolean[] = [];
  for (let i = 0; i < paths.length; i += 10) {
    out.push(...(await Promise.all(paths.slice(i, i + 10).map((p) => files.head(AUDIOBOOK_BUCKET, p).then(Boolean)))));
  }
  return out;
}

/** Отпечаток пути записи для имени промежуточного файла. */
export const pathTag = (p: string) => createHash("sha256").update(p).digest("hex").slice(0, 10);

const ext = (p: string) => (/\.([a-z0-9]{2,5})$/i.exec(p)?.[1] ?? "bin").toLowerCase();

/** Один шаг сборки дорожки B семьи. */
export async function buildStepB(d: BuildBDeps, familyId: string, id: string): Promise<StepResult> {
  let row = await d.store.get(familyId, id);
  if (!row || row.track !== "B") return { state: "skipped", note: { why: "row" } };
  if (row.status === "queued" || (row.status === "building" && d.now() - Date.parse(row.updated_at) > BUILD_STALE_MS)) {
    row = await d.store.claim(familyId, id, BUILD_STALE_MS, new Date(d.now()));
    if (!row) return { state: "skipped", note: { why: "claimed" } };
  } else if (row.status !== "building") {
    return { state: "skipped", note: { why: row.status } };
  }

  const plan = await d.plan(row);
  if (!plan.chapters.length) {
    // Х1 (#1567): купили раньше, чем появились рассказы, — не ошибка: ждём книгу, сборка начнётся сама
    await d.store.update(familyId, id, { status: "queued", error: WAIT_BOOK }, ["building"]);
    return { state: "paused", retryInMs: WAIT_BOOK_MS, note: { why: WAIT_BOOK } };
  }
  const sk = chapterSkeleton(row, plan);
  let chapters = sk.chapters;
  if (sk.changed) {
    await d.store.update(familyId, id, { chapters, chapters_total: chapters.length, chapters_done: chapters.filter((c) => c.done).length, duration_sec: null, error: null }, ["building"]);
  }

  const idx = chapters.findIndex((c) => !c.done);
  if (idx >= 0) {
    const r = await buildChapter(d, row, plan.chapters[idx]!);
    if (r.state === "paused") return { state: "paused", retryInMs: r.retryInMs, note: { chapter: idx + 1, ...r.note, pause: "say" } };
    if (r.state !== "done") return { state: "more", note: { chapter: idx + 1, ...r.note } };
    const noclip = d.clipReady ? await chapterNoclip(plan.chapters[idx]!, row.lang, d.clipReady).catch(() => 0) : 0;
    chapters = chapters.map((c, i) => {
      if (i !== idx) return c;
      const { noclip: _old, ...rest } = c;
      void _old;
      return { ...rest, done: true, duration_sec: r.durationSec, m4a: r.m4a, mp3: r.mp3, ...(noclip ? { noclip } : {}) };
    });
    const doneN = chapters.filter((c) => c.done).length;
    const ok = await d.store.update(familyId, id, { chapters, chapters_done: doneN }, ["building"]);
    if (!ok) return { state: "skipped", note: { why: "moved" } };
    return { state: "more", note: { chapter: idx + 1, done: doneN, total: chapters.length, ...r.note, ...(noclip ? { noclip } : {}) } };
  }

  // все главы готовы → .m4b
  const withAudio = chapters.filter((c) => c.m4a && (c.duration_sec ?? 0) > 0);
  if (!withAudio.length) {
    await d.store.update(familyId, id, { status: "failed", error: "no_audio" }, ["building"]);
    return { state: "failed", note: { why: "no_audio" } };
  }
  const dir = await scratchDir("ab-book");
  try {
    const marks: { title: string; durationSec: number; file: string }[] = [];
    for (const c of withAudio) {
      const file = join(dir, `ch-${c.n}.m4a`);
      if (!(await download(d.files, c.m4a!, file))) throw new Error("audiobook: нет файла главы");
      marks.push({ title: plan.chapters.find((p) => p.id === c.id)?.label ?? `${c.n}`, durationSec: c.duration_sec!, file });
    }
    const out = join(dir, "book.m4b");
    const total = await buildM4b(dir, marks, d.title ?? "Книга семьи", out, { timeoutMs: Math.max(5_000, d.deadline - d.now()), bin: d.bin });
    await upload(d.files, out, bookPath(familyId, row.lang, "B", row.ver ?? 0), "audio/mp4");
    // Ф1 (#1620): новая версия готова целиком — подменяет прежнюю (live → null); файлы прежней — через 7 дней
    if (!(await d.store.update(familyId, id, { status: "ready", duration_sec: Math.round(total), ready_at: new Date(d.now()).toISOString(), error: null, live: null }, ["building"]))) {
      return { state: "skipped", note: { why: "moved" } };
    }
    return { state: "ready", note: { chapters: withAudio.length, sec: Math.round(total) }, ...retireOf(row, chapters) };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

type ChapterResult =
  | { state: "done"; durationSec: number | null; m4a: string | null; mp3: string | null; note: Record<string, number> }
  | { state: "more"; note: Record<string, number> }
  | { state: "paused"; retryInMs: number; note: Record<string, number> };

async function buildChapter(d: BuildBDeps, row: AudiobookRow, ch: PlanChapter): Promise<ChapterResult> {
  const fam = row.family_id;
  const dir = await scratchDir("ab-ch");
  const note = { cleaned: 0, missing: 0, bad: 0, noQuestion: 0 };
  let worked = false;
  try {
    // 1. чистка ответов (кэш work/)
    const work = new Map<string, string>(); // путь записи → путь промежуточного файла (есть)
    for (const item of ch.items) {
      for (const a of item.answers) {
        const wp = workPath(fam, row.lang, a.storyId, a.part, pathTag(a.path));
        if (await d.files.head(AUDIOBOOK_BUCKET, wp)) {
          work.set(a.path, wp);
          continue;
        }
        if (worked && d.deadline - d.now() < CLEAN_RESERVE_MS) return { state: "more", note };
        worked = true;
        const src = join(dir, `src.${ext(a.path)}`);
        if (!(await download(d.files, a.path, src))) {
          note.missing++;
          continue;
        }
        const out = join(dir, "clean.m4a");
        try {
          await cleanAnswer(src, out, { timeoutMs: Math.max(5_000, d.deadline - d.now() - 3_000), bin: d.bin, denoise: true });
        } catch (e) {
          if (e instanceof TranscodeError && (e.code === "ffmpeg" || e.code === "empty")) {
            note.bad++;
            continue;
          }
          throw e;
        } finally {
          await rm(src, { force: true });
        }
        await upload(d.files, out, wp, "audio/mp4");
        await rm(out, { force: true });
        work.set(a.path, wp);
        note.cleaned++;
      }
    }

    // 1б. фразы диктора новых глав Полной (Х1 #1574): синтез с кэшем, пауза бюджета — шаг на паузу
    const said = new Map<string, string>();
    for (const text of [ch.sayIntro, ...ch.items.map((i) => (i.answers.some((a) => work.has(a.path)) ? i.say : undefined))]) {
      if (!text || said.has(text) || !d.say) continue;
      if (worked && d.deadline - d.now() < CLEAN_RESERVE_MS) return { state: "more", note };
      const r = await d.say(row, text);
      if (!r) continue;
      if ("pauseMs" in r) return { state: "paused", retryInMs: r.pauseMs, note };
      said.set(text, r.path);
      worked = true;
    }

    // 2. склейка главы (Х1 #1521: длинная — частями по шагам, lib/audiobook/assemble.ts)
    const answers = ch.items.flatMap((i) => i.answers.filter((a) => work.has(a.path)));
    if (!answers.length) return { state: "done", durationSec: 0, m4a: null, mp3: null, note };

    let k = 0;
    const clipSeg = (texts: readonly string[], lang: string, missed?: () => void): Seg => ({
      est: 3,
      key: `c:${lang}:${texts.join("/")}`,
      load: async (dir) => {
        const bytes = texts.length ? await d.clip(texts, lang) : null;
        if (!bytes) {
          missed?.();
          return [];
        }
        const f = join(dir, `p${k++}.mp3`);
        await writeFile(f, bytes, { mode: 0o600 });
        return [{ kind: "clip", file: f }];
      },
    });
    const fileSeg = (path: string, est: number, missed?: () => void, must = false): Seg => ({
      est,
      key: `f:${path}`,
      load: async (dir) => {
        const f = join(dir, `p${k++}.m4a`);
        if (await download(d.files, path, f)) return [{ kind: "answer", file: f }];
        if (must) throw new Error("audiobook: нет промежуточного файла");
        missed?.();
        return [];
      },
    });
    const segs: Seg[] = ch.intro.map((t) => clipSeg([t], row.lang));
    if (ch.sayIntro && said.has(ch.sayIntro)) segs.push(fileSeg(said.get(ch.sayIntro)!, 3));
    for (const item of ch.items) {
      const mine = item.answers.filter((a) => work.has(a.path));
      if (!mine.length) continue;
      const missed = () => void note.noQuestion++;
      if (item.say) {
        if (said.has(item.say)) segs.push(fileSeg(said.get(item.say)!, 6, missed));
        else missed();
      } else segs.push(clipSeg(item.question, item.lang, missed));
      // оценка по длительностям записей (нет — минута на ответ); замер: глава 20 мин ≈ 15,5 с на одном ядре
      for (const a of mine) segs.push(fileSeg(work.get(a.path)!, a.durationSec ?? 60, undefined, true));
    }
    const r = await assembleChapter({ files: d.files, now: d.now, deadline: d.deadline, bin: d.bin }, { familyId: fam, lang: row.lang, track: "B", n: ch.n, title: ch.label, ver: row.ver ?? 0 }, segs, dir, worked);
    if (r.state === "more") return { state: "more", note };
    return { state: "done", durationSec: r.durationSec, m4a: r.m4a, mp3: r.mp3, note: { ...note, ...(r.parts > 1 ? { parts: r.parts } : {}) } };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

