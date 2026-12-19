// А2 (#1553, флаг audiobook_v1): сборка дорожки A «Книга вслух» — один шаг фонового задания audiobook.build.
// Чистый модуль: хранилище строк, файлы (обёртка шифрования files_enc), текст книги, синтез, бюджет и часы передаёт
// вызывающий (lib/audiobook/job.ts — задание очереди jobs_v2; тесты — память, заглушка синтеза и настоящий ffmpeg).
//
//   0. без подтверждения семьи (confirmed_at, экран А3 «Всё верно — начать озвучку») — синтез не начинается
//   1. queued → building (claim: одна сборка за раз); голос диктора — по полу рассказчика, фиксируется в строке при первом
//      шаге (audiobooks.voice) и дальше не меняется; план — текст книги на языке дорожки по главам версии
//   2. первая неготовая глава: абзацы синтезируются по одному (только Vertex, lib/audiobook/synth.ts) → паузы > 1,5 с
//      ужимаются, без шумоподавления (оно только у живого голоса B) → промежуточный файл `a/work/p-<отпечаток>.m4a`.
//      Отпечаток = текст для голоса + модель + голос + стиль + язык: повтор шага и переозвучка после правки
//      синтезируют только новые / изменённые абзацы. Перед каждым вызовом — бюджет и квота (lib/audiobook/budget.ts):
//      нельзя — пауза (retryIn без счёта попытки), голос тот же. Отказ провайдера — тоже пауза
//   3. все абзацы главы есть → склейка (заставка «Текст читает диктор» / «Глава N.» / название — те же абзацы диктора)
//      → loudnorm −16 LUFS → m4a + mp3 главы
//   4. все главы готовы → .m4b с метками глав → ready
// В лог и заметку — только числа и коды (без текста книги, имён и голосов).
import { createHash } from "node:crypto";
import { rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildChapterAudio, buildM4b, cleanAnswer, type Piece } from "@/lib/media/audiobook";
import { scratchDir, TranscodeError } from "@/lib/media/ffmpeg";
import type { ObjectStore } from "@/lib/db/storage/types";
import { BUILD_STALE_MS, download, headMany, pathTag, upload, WAIT_BOOK_MS, type StepResult } from "./build-b";
import type { Gate, Held } from "./budget";
import { NARRATOR_MODEL, NARRATOR_STYLE, parseVoice, voiceString, type NarratorGender } from "./narrator";
import type { AudiobookStore } from "./store";
import type { TrackAChapter, TrackAPlan } from "./text";
import { AUDIOBOOK_BUCKET, bookPath, chapterPaths, liveWorkPath, paraPath, WAIT_BOOK, type AudiobookChapter, type AudiobookRow } from "./types";

/** Не начинать синтез абзаца, если до срока меньше (вызов TTS длинного абзаца — до ~25 с, плюс ffmpeg и загрузка). */
export const SYNTH_RESERVE_MS = 40_000;
/** Оценка склейки главы: база + мс на секунду звука (как у B). */
export const ASSEMBLE_BASE_MS = 8_000;
export const ASSEMBLE_MS_PER_SEC = 15;
/** Оценка длины речи диктора: символов в секунду (≈ 150 слов в минуту по-русски). */
export const CHARS_PER_SEC = 15;

export interface SynthOut {
  wav: Uint8Array;
  durationSec: number;
  /** Платный вызов (не заглушка) — идёт в бюджет */
  paid: boolean;
  model: string;
}

/** Синтез недоступен сейчас (провайдер отказал / остывает) — пауза и продолжение позже тем же голосом. */
export class NarratorUnavailableError extends Error {
  /** paid — провайдер, вероятно, списал за вызов (bad_output у Vertex): в бюджет идёт вход */
  constructor(
    readonly code: string,
    readonly paid = false,
  ) {
    super(`narrator: ${code}`);
    this.name = "NarratorUnavailableError";
  }
}

/** Х1 (#1569): меньше этого до срока в начале шага — даже первый абзац не начинаем (новый шаг получит полный срок). */
export const SYNTH_MIN_MS = 20_000;
/** Х1 (#1569): пауза перед новым шагом, когда этот не успел ничего синтезировать. */
export const IDLE_PAUSE_MS = 5_000;
/**
 * Х1 (#1568): сколько подряд сбоев одного абзаца терпим, потом строка → failed `synth:<код>` (повтор — бесплатно, кнопкой).
 * bad_output (Vertex вернул слишком короткое аудио) — почти наверняка повторится: 3; провайдер недоступен (402, сеть) — 8,
 * паузы растут 2 → 4 → … → 30 мин (≈ 2 ч всего). rate_limited (квота) — пауза без счёта, как бюджет.
 */
export const PARA_FAIL_MAX: Readonly<Record<string, number>> = { bad_output: 3, unavailable: 8 };
export const failPauseMs = (n: number) => Math.min(30 * 60_000, 2 * 60_000 * 2 ** Math.max(0, n - 1));
/** Х1 (#1568): сбой абзаца, который считаем: отпечаток абзаца и сколько раз подряд. */
export interface ParaFail {
  hash: string;
  n: number;
}

/** Х1 (#1574): живая запись в главе A — почищенная копия кэшируется (liveWorkPath). */
export interface LiveAudio {
  /** id рассказа / голоса (uuid) */
  key: string;
  part: number;
  /** Путь записи в бакете audio (папка семьи) */
  path: string;
  durationSec: number | null;
}

export interface BuildADeps {
  store: AudiobookStore;
  files: ObjectStore;
  /** Текст книги на языке строки: план по главам, пол рассказчика, текст для голоса (формы произношения) */
  text(row: AudiobookRow): Promise<{ plan: TrackAPlan; gender: NarratorGender; speak(text: string): string }>;
  /** Голос диктора для новой книги по полу рассказчика (имя голоса провайдера) */
  voice(gender: NarratorGender): Promise<string>;
  /** Синтез одного абзаца выбранным голосом и моделью; недоступен — NarratorUnavailableError */
  synth(text: string, v: { model: string; voice: string }, o: { familyId: string; lang: string; deadline: number }): Promise<SynthOut>;
  /**
   * Бюджет и квота: можно ли звать синтез (с est — атомарно занять оценку вызова, Х1 #1570); учёт расхода вызова
   * (held — занятое досчитывается до факта; failed — неудачный вызов: считается вызовом, деньги — только входа, если платный).
   */
  budget: BudgetPort;
  now(): number;
  deadline: number;
  bin?: string;
  title?: string;
  /** Х1 (#1568): прошлый сбой абзаца (из задания) — счёт подряд */
  fail?: ParaFail | null;
}

export interface BudgetPort {
  check(est?: { model: string; chars: number }): Promise<Gate & { held?: Held }>;
  spend(o: { model: string; chars: number; durationSec: number; paid: boolean; held?: Held; failed?: boolean }): Promise<void>;
}

export type StepAResult = StepResult | { state: "paused"; retryInMs: number; note: Record<string, number | string>; fail?: ParaFail };

/** Отпечаток абзаца: текст для голоса + модель + голос + стиль + язык. */
export function paraHash(text: string, v: { model: string; voice: string }, lang: string, style = NARRATOR_STYLE): string {
  return createHash("sha256").update(`a2|${v.model}|${v.voice}|${lang}|${style}|${text}`).digest("hex").slice(0, 32);
}

/** Скелет глав строки по плану: те же главы (номер и id) — оставляем готовые, иначе заново. */
export function chapterSkeletonA(row: Pick<AudiobookRow, "chapters">, plan: TrackAPlan): { chapters: AudiobookChapter[]; changed: boolean } {
  const same = row.chapters.length === plan.chapters.length && plan.chapters.every((c, i) => row.chapters[i]?.id === c.id && row.chapters[i]?.n === c.n);
  if (same) return { chapters: row.chapters, changed: false };
  return {
    chapters: plan.chapters.map((c) => ({ n: c.n, id: c.id, blocks: c.blocks, items: c.paras.length, done: false, duration_sec: null, m4a: null, mp3: null })),
    changed: true,
  };
}

/** Один шаг сборки дорожки A семьи. */
export async function buildStepA(d: BuildADeps, familyId: string, id: string): Promise<StepAResult> {
  let row = await d.store.get(familyId, id);
  if (!row || row.track !== "A") return { state: "skipped", note: { why: "row" } };
  // этика и деньги: без подтверждения семьи синтез A не запускается (А3), что бы ни стояло в статусе
  if (!row.confirmed_at) return { state: "skipped", note: { why: "not_confirmed" } };
  if (row.status === "queued" || (row.status === "building" && d.now() - Date.parse(row.updated_at) > BUILD_STALE_MS)) {
    row = await d.store.claim(familyId, id, BUILD_STALE_MS, new Date(d.now()));
    if (!row) return { state: "skipped", note: { why: "claimed" } };
  } else if (row.status !== "building") {
    return { state: "skipped", note: { why: row.status } };
  }

  const text = await d.text(row);
  // голос фиксируется на книгу: уже записан — только он (выбор в настройках и отказ провайдера его не меняют)
  let v = parseVoice(row.voice);
  if (!v) {
    v = { model: NARRATOR_MODEL, voice: await d.voice(text.gender) };
    const ok = await d.store.update(familyId, id, { voice: voiceString(v.model, v.voice) }, ["building"]);
    if (!ok) return { state: "skipped", note: { why: "moved" } };
  }
  const plan = text.plan;
  if (!plan.chapters.length) {
    // Х1 (#1567): книга ещё не готова (купили заранее) — строка ждёт в очереди, задание заглянет позже; не «ошибка навсегда»
    await d.store.update(familyId, id, { status: "queued", error: WAIT_BOOK }, ["building"]);
    return { state: "paused", retryInMs: WAIT_BOOK_MS, note: { why: WAIT_BOOK } };
  }
  const sk = chapterSkeletonA(row, plan);
  let chapters = sk.chapters;
  if (sk.changed) {
    await d.store.update(familyId, id, { chapters, chapters_total: chapters.length, chapters_done: 0, duration_sec: null, error: null }, ["building"]);
  }

  const idx = chapters.findIndex((c) => !c.done);
  if (idx >= 0) {
    const r = await buildChapter(d, row, plan.chapters[idx]!, v, text.speak);
    if (r.state === "failed") {
      await d.store.update(familyId, id, { status: "failed", error: `synth:${r.code}` }, ["building"]);
      return { state: "failed", note: { chapter: idx + 1, why: `synth:${r.code}`, ...r.note } };
    }
    if (r.state === "paused") return { state: "paused", retryInMs: r.retryInMs, note: { chapter: idx + 1, ...r.note }, ...(r.fail ? { fail: r.fail } : {}) };
    if (r.state !== "done") return { state: "more", note: { chapter: idx + 1, ...r.note } };
    chapters = chapters.map((c, i) => (i === idx ? { ...c, done: true, duration_sec: r.durationSec, m4a: r.m4a, mp3: r.mp3 } : c));
    const doneN = chapters.filter((c) => c.done).length;
    const ok = await d.store.update(familyId, id, { chapters, chapters_done: doneN }, ["building"]);
    if (!ok) return { state: "skipped", note: { why: "moved" } };
    return { state: "more", note: { chapter: idx + 1, done: doneN, total: chapters.length, ...r.note } };
  }

  const withAudio = chapters.filter((c) => c.m4a && (c.duration_sec ?? 0) > 0);
  if (!withAudio.length) {
    await d.store.update(familyId, id, { status: "failed", error: "no_audio" }, ["building"]);
    return { state: "failed", note: { why: "no_audio" } };
  }
  const dir = await scratchDir("ab-book-a");
  try {
    const marks: { title: string; durationSec: number; file: string }[] = [];
    for (const c of withAudio) {
      const file = join(dir, `ch-${c.n}.m4a`);
      if (!(await download(d.files, c.m4a!, file))) throw new Error("audiobook: нет файла главы");
      marks.push({ title: plan.chapters.find((p) => p.id === c.id)?.label ?? `${c.n}`, durationSec: c.duration_sec!, file });
    }
    const out = join(dir, "book.m4b");
    const total = await buildM4b(dir, marks, d.title ?? "Книга семьи", out, { timeoutMs: Math.max(5_000, d.deadline - d.now()), bin: d.bin });
    await upload(d.files, out, bookPath(familyId, row.lang, "A"), "audio/mp4");
    await d.store.update(familyId, id, { status: "ready", duration_sec: Math.round(total), ready_at: new Date(d.now()).toISOString(), error: null }, ["building"]);
    return { state: "ready", note: { chapters: withAudio.length, sec: Math.round(total) } };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

type ChapterResult =
  | { state: "done"; durationSec: number | null; m4a: string | null; mp3: string | null; note: Record<string, number> }
  | { state: "more"; note: Record<string, number> }
  | { state: "paused"; retryInMs: number; note: Record<string, number | string>; fail?: ParaFail }
  | { state: "failed"; code: string; note: Record<string, number> };

/** Сырой ответ синтеза абзаца (до чистки): упала чистка или загрузка — следующий шаг чистит его, не синтезируя заново. */
const rawPath = (p: string) => p.replace(/\.m4a$/, ".raw.wav");

async function buildChapter(d: BuildADeps, row: AudiobookRow, ch: TrackAChapter, v: { model: string; voice: string }, speak: (t: string) => string): Promise<ChapterResult> {
  const fam = row.family_id;
  const dir = await scratchDir("ab-ch-a");
  const note = { synth: 0, cached: 0, live: 0, liveMissing: 0 };
  let worked = false;
  const clean = async (wav: string, to: string) => {
    const m4a = join(dir, "para.m4a");
    try {
      // паузы > 1,5 с ужимаются; шумоподавления нет — у диктора нечего давить
      await cleanAnswer(wav, m4a, { timeoutMs: Math.max(5_000, d.deadline - d.now() - 3_000), bin: d.bin, denoise: false });
    } finally {
      await rm(wav, { force: true });
    }
    await upload(d.files, m4a, to, "audio/mp4");
    await rm(m4a, { force: true });
  };
  try {
    // 1. абзацы (кэш work/ по отпечатку); наличие — одним проходом параллельно (Х1 #1569: head по одному съедал шаг)
    const says = ch.paras.map((para) => speak(para));
    const paths = says.map((say) => paraPath(fam, row.lang, paraHash(say, v, row.lang)));
    const have = await headMany(d.files, paths);
    for (let k = 0; k < paths.length; k++) {
      const p = paths[k]!;
      const say = says[k]!;
      if (have[k]) {
        note.cached++;
        continue;
      }
      // Х1 (#1570): сырой ответ прошлого шага есть (упала чистка / загрузка) — чистим его, синтез не повторяем
      const raw = rawPath(p);
      const wav = join(dir, "para.wav");
      if (await download(d.files, raw, wav)) {
        await clean(wav, p);
        await d.files.delete(AUDIOBOOK_BUCKET, [raw]).catch(() => undefined);
        note.synth++;
        worked = true;
        continue;
      }
      // Х1 (#1569): первый абзац шага начинаем при меньшем запасе — шаг без прогресса не уходит в цепочку «ещё»
      const left = d.deadline - d.now();
      if (left < (worked ? SYNTH_RESERVE_MS : SYNTH_MIN_MS)) return worked ? { state: "more", note } : { state: "paused", retryInMs: IDLE_PAUSE_MS, note: { ...note, pause: "idle" } };
      const hash = p.slice(p.lastIndexOf("/p-") + 3, -4);
      const g = await d.budget.check({ model: v.model, chars: say.length });
      if (!g.ok) return worked ? { state: "more", note } : { state: "paused", retryInMs: g.retryInMs, note: { ...note, pause: g.why } };
      let out: SynthOut;
      try {
        out = await d.synth(say, v, { familyId: fam, lang: row.lang, deadline: d.deadline - 10_000 });
      } catch (e) {
        if (e instanceof NarratorUnavailableError) {
          // Х1 (#1568): неудачный вызов — в бюджет (вызов; вход — если провайдер, вероятно, списал), занятое — назад
          await d.budget.spend({ model: v.model, chars: say.length, durationSec: 0, paid: e.paid, held: g.held, failed: true });
          if (e.code === "rate_limited") return worked ? { state: "more", note } : { state: "paused", retryInMs: 3 * 60_000, note: { ...note, pause: e.code } };
          const code = e.code === "bad_output" ? "bad_output" : "unavailable";
          const n = d.fail?.hash === hash ? d.fail.n + 1 : 1;
          if (n >= (PARA_FAIL_MAX[code] ?? 8)) return { state: "failed", code, note: { ...note, fails: n } };
          return { state: "paused", retryInMs: failPauseMs(n), note: { ...note, pause: code, fails: n }, fail: { hash, n } };
        }
        await d.budget.spend({ model: v.model, chars: say.length, durationSec: 0, paid: false, held: g.held, failed: true });
        throw e;
      }
      await d.budget.spend({ model: out.model, chars: say.length, durationSec: out.durationSec, paid: out.paid, held: g.held });
      worked = true;
      await writeFile(wav, out.wav, { mode: 0o600 });
      // сырой ответ — сразу в хранилище: упадёт чистка — следующий шаг не платит за синтез второй раз
      await upload(d.files, wav, raw, "audio/wav");
      await clean(wav, p);
      await d.files.delete(AUDIOBOOK_BUCKET, [raw]).catch(() => undefined);
      note.synth++;
    }

    // 2. живые записи главы (Х1 #1574: ответы рассказчика на вопросы родных, голоса родных) — чистка с кэшем, как у B
    const lives = ch.live ?? [];
    const liveWork = new Map<number, string>();
    const liveHave = await headMany(
      d.files,
      lives.map((l) => liveWorkPath(fam, row.lang, l.key, l.part, pathTag(l.path))),
    );
    for (let k = 0; k < lives.length; k++) {
      const l = lives[k]!;
      const wp = liveWorkPath(fam, row.lang, l.key, l.part, pathTag(l.path));
      if (liveHave[k]) {
        liveWork.set(k, wp);
        continue;
      }
      if (worked && d.deadline - d.now() < SYNTH_RESERVE_MS) return { state: "more", note };
      worked = true;
      const src = join(dir, `live-src.${/\.([a-z0-9]{2,5})$/i.exec(l.path)?.[1] ?? "bin"}`);
      if (!(await download(d.files, l.path, src))) {
        note.liveMissing++;
        continue;
      }
      const out = join(dir, "live.m4a");
      try {
        await cleanAnswer(src, out, { timeoutMs: Math.max(5_000, d.deadline - d.now() - 3_000), bin: d.bin, denoise: true });
      } catch (e) {
        if (e instanceof TranscodeError && (e.code === "ffmpeg" || e.code === "empty")) {
          note.liveMissing++;
          continue;
        }
        throw e;
      } finally {
        await rm(src, { force: true });
      }
      await upload(d.files, out, wp, "audio/mp4");
      await rm(out, { force: true });
      liveWork.set(k, wp);
      note.live++;
    }

    // 3. склейка главы
    const estSec = ch.paras.reduce((a, t) => a + t.length / CHARS_PER_SEC, 0) + lives.reduce((a, l) => a + (l.durationSec ?? 60), 0);
    if (worked && d.deadline - d.now() < ASSEMBLE_BASE_MS + estSec * ASSEMBLE_MS_PER_SEC) return { state: "more", note };
    const pieces: Piece[] = [];
    const addLive = async (at: number) => {
      for (let k = 0; k < lives.length; k++) {
        if (lives[k]!.at !== at || !liveWork.has(k)) continue;
        const f = join(dir, `l${k}.m4a`);
        if (!(await download(d.files, liveWork.get(k)!, f))) throw new Error("audiobook: нет живой записи");
        pieces.push({ kind: "answer", file: f });
      }
    };
    for (let k = 0; k < paths.length; k++) {
      await addLive(k);
      const f = join(dir, `p${k}.m4a`);
      if (!(await download(d.files, paths[k]!, f))) throw new Error("audiobook: нет озвученного абзаца");
      pieces.push({ kind: "answer", file: f });
    }
    await addLive(paths.length);
    const out = { m4a: join(dir, "ch.m4a"), mp3: join(dir, "ch.mp3") };
    const durationSec = await buildChapterAudio(pieces, out, { title: ch.label, track: ch.n }, { timeoutMs: Math.max(5_000, d.deadline - d.now() - 3_000), bin: d.bin });
    if (!(await stat(out.mp3).catch(() => null))?.size) throw new TranscodeError("empty");
    const cp = chapterPaths(fam, row.lang, "A", ch.n);
    await upload(d.files, out.m4a, cp.m4a, "audio/mp4");
    await upload(d.files, out.mp3, cp.mp3, "audio/mpeg");
    return { state: "done", durationSec: Math.round(durationSec * 10) / 10, m4a: cp.m4a, mp3: cp.mp3, note };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}
