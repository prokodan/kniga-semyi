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
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildM4b, cleanAnswer } from "@/lib/media/audiobook";
import { scratchDir, TranscodeError } from "@/lib/media/ffmpeg";
import type { ObjectStore } from "@/lib/db/storage/types";
import { langCodeOf } from "@/lib/voice/settings";
import { BUILD_STALE_MS, download, headMany, pathTag, retireOf, upload, WAIT_BOOK_MS, type StepResult } from "./build-b";
import { assembleChapter, type Seg } from "./assemble";
import { msToNextUtcDay, type Gate, type Held } from "./budget";
import { NARRATOR_MODEL, narratorStyle, parseVoice, voiceString, type NarratorGender } from "./narrator";
import type { AudiobookStore } from "./store";
import type { TrackAChapter, TrackAPlan } from "./text";
import { AUDIOBOOK_BUCKET, bookPath, liveWorkPath, paraPath, WAIT_BOOK, type AudiobookChapter, type AudiobookRow } from "./types";

/** Не начинать синтез абзаца, если до срока меньше (вызов TTS длинного абзаца — до ~25 с, плюс ffmpeg и загрузка). */
export const SYNTH_RESERVE_MS = 40_000;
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
  /** П1 (#1596): провайдер отказал по своему бюджету / квоте — тревога (одна в сутки); нет — без тревоги */
  providerExhausted?(): Promise<void>;
}

export type StepAResult = StepResult | { state: "paused"; retryInMs: number; note: Record<string, number | string>; fail?: ParaFail };

/**
 * Отпечаток абзаца: текст для голоса + модель + голос + стиль + язык. Г1: стиль — на языке дорожки (ru — прежний NARRATOR_STYLE).
 * Г3-хвост (#1639): у не-ru дорожки в хвосте строки — код языка (`|lc:kk-KZ`, как clipHash библиотеки): абзац, синтезированный
 * без кода, не переиспользуется как «с кодом». ru — строка и отпечаток прежние (сторож lib/voice/lang-style.test.ts).
 */
export function paraHash(text: string, v: { model: string; voice: string }, lang: string, style = narratorStyle(lang)): string {
  const code = langCodeOf(lang);
  return createHash("sha256").update(`a2|${v.model}|${v.voice}|${lang}|${style}|${text}${code ? `|lc:${code}` : ""}`).digest("hex").slice(0, 32);
}

/** Скелет глав строки по плану: те же главы (номер и id) — оставляем готовые, иначе заново. */
export function chapterSkeletonA(row: Pick<AudiobookRow, "chapters">, plan: TrackAPlan): { chapters: AudiobookChapter[]; changed: boolean } {
  const same = row.chapters.length === plan.chapters.length && plan.chapters.every((c, i) => row.chapters[i]?.id === c.id && row.chapters[i]?.n === c.n);
  const sigs = plan.chapters.map(chapterSigA);
  // прежнее поведение: тот же список глав и у строки нет отпечатков (старые строки) — как есть
  if (same && row.chapters.every((c) => !c.sig)) return { chapters: row.chapters, changed: false };
  // П1 (#1602): после смены версии (апгрейд / возврат доплаты) готовой остаётся глава с тем же номером, id и составом —
  // заново звучат только новые и изменённые главы (абзацы диктора всё равно из кэша по хэшу)
  let changed = row.chapters.length !== plan.chapters.length;
  const chapters = plan.chapters.map((c, i) => {
    const old = row.chapters[i];
    const keep = old && old.done && old.id === c.id && old.n === c.n && (old.sig ? old.sig === sigs[i] : old.items === c.paras.length);
    if (keep) return old.sig ? old : { ...old, sig: sigs[i] };
    if (!old || old.done || old.id !== c.id || old.n !== c.n || old.sig !== sigs[i]) changed = true;
    return { n: c.n, id: c.id, blocks: c.blocks, items: c.paras.length, done: false, duration_sec: null, m4a: null, mp3: null, sig: sigs[i] };
  });
  return { chapters, changed };
}

/** П1 (#1602): отпечаток главы A — фразы и живые вставки (что именно прозвучит). */
export function chapterSigA(c: Pick<TrackAChapter, "paras" | "live">): string {
  const h = createHash("sha256");
  h.update(JSON.stringify([c.paras, (c.live ?? []).map((l) => [l.key, l.part, l.path, l.at])]));
  return h.digest("hex").slice(0, 12);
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
    await d.store.update(familyId, id, { chapters, chapters_total: chapters.length, chapters_done: chapters.filter((c) => c.done).length, duration_sec: null, error: null }, ["building"]);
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
    await upload(d.files, out, bookPath(familyId, row.lang, "A", row.ver ?? 0), "audio/mp4");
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
          // П1 (#1596): бюджет провайдера исчерпан — пауза до следующих суток UTC, неудача не считается, одна тревога
          if (e.code === "budget") {
            await d.budget.providerExhausted?.().catch(() => undefined);
            return worked ? { state: "more", note } : { state: "paused", retryInMs: msToNextUtcDay(new Date(d.now())), note: { ...note, pause: "provider_budget" } };
          }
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

    // 3. склейка главы (Х1 #1521: длинная — частями по шагам, lib/audiobook/assemble.ts)
    const fileSeg = (path: string, est: number, local: string, why: string): Seg => ({
      est,
      key: path,
      load: async (dir) => {
        const f = join(dir, local);
        if (!(await download(d.files, path, f))) throw new Error(why);
        return [{ kind: "answer", file: f }];
      },
    });
    const segs: Seg[] = [];
    const addLive = (at: number) => {
      for (let k = 0; k < lives.length; k++) {
        if (lives[k]!.at === at && liveWork.has(k)) segs.push(fileSeg(liveWork.get(k)!, lives[k]!.durationSec ?? 60, `l${k}.m4a`, "audiobook: нет живой записи"));
      }
    };
    for (let k = 0; k < paths.length; k++) {
      addLive(k);
      segs.push(fileSeg(paths[k]!, ch.paras[k]!.length / CHARS_PER_SEC, `p${k}.m4a`, "audiobook: нет озвученного абзаца"));
    }
    addLive(paths.length);
    const r = await assembleChapter({ files: d.files, now: d.now, deadline: d.deadline, bin: d.bin }, { familyId: fam, lang: row.lang, track: "A", n: ch.n, title: ch.label, ver: row.ver ?? 0 }, segs, dir, worked);
    if (r.state === "more") return { state: "more", note };
    return { state: "done", durationSec: r.durationSec, m4a: r.m4a, mp3: r.mp3, note: { ...note, ...(r.parts > 1 ? { parts: r.parts } : {}) } };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}
