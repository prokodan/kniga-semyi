import "server-only";
// А2д (флаг jobs_heavy, #967): PDF книги фоном — задание очереди book.pdf вместо одного долгого запроса.
// Этапы: «главы» (прочитать и подготовить вход вёрстки, посчитать хэш состава) → «вёрстка» (renderBook, загрузка PDF
// в хранилище под именем-хэшем) → «сохранение» (строка books: ready, ссылка, число страниц, старый PDF убрать).
// Каждый этап — отдельный запуск задания (then с тем же key), поэтому каждый укладывается в бюджет шага хостинга.
// Прогресс — books.cover.build (без миграции), экран книги опрашивает GET /api/books/:id/build. Повтор того же состава
// не пересобирает: хэш входа вёрстки совпал с хэшем текущего PDF — книга остаётся как есть, только «готова» снова.
// В хэш и прогресс не попадает ничего из текстов семьи: sha256 и числа.
import { createHash } from "node:crypto";
import { BUCKETS } from "@/lib/db";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { enqueueJob } from "@/lib/jobs/client";
import type { Book } from "@/lib/types";
import { IDLE_PROGRESS as IDLE } from "./progress";
import { bookHead, composeInput, latestBook, loadSource, preparePhotoCaptions, saveBook, setMemoryPdf, spelled } from "./build";
import type { BookInput } from "./pdf/model";
import { renderBook } from "./pdf/render";
import { stateOf, type BookProgress, type BuildState, type PdfStep } from "./progress";
import { bookProgress } from "./progress";

export { PDF_STEPS, bookProgress, buildStalled, type BookProgress, type BuildState, type PdfStep } from "./progress";

/** Версия вёрстки: поднять, когда меняется шаблон PDF без изменения входа (шрифты, поля) — книги пересоберутся. */
export const PDF_LAYOUT_VERSION = 1;

/** Запаса на соседний этап в том же запуске: только когда бюджет шага большой (контейнер), на Vercel — по тику на этап */
const GLUE_MIN_MS = 120_000;
const MAX_ATTEMPTS = 3;
const FAILED_TEXT = "Не получилось собрать книгу. Подождите минуту и нажмите «Собрать PDF» ещё раз — прежний PDF, если он был, остался на месте.";

// ---------------- хэш состава ----------------

/**
 * sha256 входа вёрстки: всё, что печатает renderBook. Фото — по байтам, voiceUrl (функция) — по ссылкам рассказов,
 * builtAt (дата сборки) в хэш не входит, иначе он менялся бы при каждом прогоне. Плюс версия вёрстки.
 */
export function bookInputHash(input: BookInput): string {
  const h = createHash("sha256");
  h.update(`layout:${PDF_LAYOUT_VERSION}\n`);
  const { voiceUrl, builtAt: _builtAt, ...rest } = input;
  void _builtAt;
  h.update(
    JSON.stringify(rest, function (this: Record<string, unknown>, key: string, value: unknown) {
      const raw = this[key]; // toJSON уже отработал у Buffer — смотрим на исходное значение
      if (Buffer.isBuffer(raw)) return { bytes: raw.length, sha256: createHash("sha256").update(raw).digest("hex") };
      return value;
    }),
  );
  h.update("\nvoices:" + JSON.stringify(input.stories.map((s) => voiceUrl(s.id))));
  return h.digest("hex");
}

// ---------------- запуск ----------------

/** Положить задание book.pdf и записать «в очереди». inline — очереди нет (локально без базы): вызывающий собирает по-старому. */
export async function queueBookPdf(familyId: string, origin: string): Promise<{ state: "queued" | "duplicate" | "inline"; progress: BookProgress }> {
  const book = await latestBook(familyId);
  const current = bookProgress(book);
  if (current.active) return { state: "duplicate", progress: current };
  const queued: BuildState = { hash: "", stage: "queued", step: 0, of: 3, at: new Date().toISOString() };
  const saved = await saveBook(familyId, book, { status: "building", error: null, cover: { ...(book?.cover ?? {}), build: queued } });
  const r = await enqueueJob({ kind: "book.pdf", key: `book.pdf:${familyId}`, payload: { family: familyId, step: "chapters" }, maxAttempts: MAX_ATTEMPTS }, { origin }).catch((e: unknown) => {
    console.error("[book.pdf] очередь:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return false as const;
  });
  if (!r) {
    await saveBook(familyId, saved, { status: book?.status ?? "draft", error: book?.error ?? null, cover: book?.cover ?? {} });
    return { state: "inline", progress: IDLE };
  }
  return { state: r, progress: bookProgress(saved) };
}

export interface PdfRun {
  now(): number;
  deadline: number;
  attempt: number;
  maxAttempts: number;
  origin: string;
}

export interface PdfStepResult {
  note: Record<string, unknown>;
  next: PdfStep | null;
}

/** Убрать состояние сборки из cover, остальное (assembled, pdfHash, title…) оставить */
function withoutBuild(cover: Book["cover"], extra: Record<string, unknown> = {}): Book["cover"] {
  const { build: _build, ...rest } = (cover ?? {}) as Record<string, unknown>;
  void _build;
  return { ...rest, ...extra };
}

async function pdfExists(path: string | null | undefined): Promise<boolean> {
  if (!path) return false;
  const store = objectStoreOrNull();
  if (!store) return path.startsWith("memory:");
  return Boolean(await store.head(BUCKETS.books, path).catch(() => null));
}

async function prepare(familyId: string, origin: string, captions = false) {
  const raw = await loadSource(familyId);
  if (!raw) return null;
  const { src, spell } = await spelled(raw);
  const book = await latestBook(familyId);
  const { title, elder } = bookHead(src, book);
  if (captions) await preparePhotoCaptions(src); // Ф3 (#2170): переводы описаний фото — до хэша состава
  const { input, assembled } = await composeInput(src, spell, familyId, { origin, title, elder });
  return { book, title, input, assembled, hash: bookInputHash(input) };
}

async function failBook(familyId: string): Promise<void> {
  const book = await latestBook(familyId);
  if (!book) return;
  // pdf_url прошлой удачной сборки оставляем — её по-прежнему можно скачать
  await saveBook(familyId, book, { status: "failed", error: FAILED_TEXT, cover: withoutBuild(book.cover) });
}

/** Этап «сохранение»: только строка books — ничего не читает заново (состав и PDF уже в состоянии сборки). */
async function saveStep(familyId: string): Promise<PdfStepResult> {
  const book = await latestBook(familyId);
  const state = stateOf(book);
  if (!book || !state?.pdf || state.step < 2) return { note: { step: 2, redo: 1 }, next: "layout" }; // вёрстки нет — с вёрстки
  const old = book.pdf_url ?? null;
  await saveBook(familyId, book, {
    status: "ready",
    pdf_url: state.pdf,
    page_count: state.pages ?? null,
    error: null,
    built_at: new Date().toISOString(),
    cover: withoutBuild(book.cover ?? {}, { pdfHash: state.hash, ...(state.assembled != null ? { assembled: state.assembled } : {}) }),
  });
  const store = objectStoreOrNull();
  if (store && old && old !== state.pdf && !old.startsWith("memory:")) void store.delete(BUCKETS.books, [old]).then(() => undefined, () => undefined);
  return { note: { step: 3, pages: state.pages ?? 0 }, next: null };
}

/** Один этап. Исключение — повтор по backoff; на последней попытке книга помечается failed (тёплый текст), исключение уходит дальше. */
async function runStep(familyId: string, step: PdfStep, run: PdfRun): Promise<PdfStepResult> {
  if (step === "save") return saveStep(familyId);
  const p = await prepare(familyId, run.origin, step === "chapters");
  if (!p) {
    await failBook(familyId);
    return { note: { skipped: "no_family" }, next: null };
  }
  const { book, title, input, assembled, hash } = p;
  const state = stateOf(book);
  const now = new Date().toISOString();

  if (step === "chapters") {
    // тот же состав и PDF на месте — вёрстка не нужна, книга снова «готова»
    if ((book?.cover as { pdfHash?: unknown } | null)?.pdfHash === hash && (await pdfExists(book?.pdf_url))) {
      await saveBook(familyId, book, {
        status: "ready",
        title,
        error: null,
        built_at: now,
        cover: withoutBuild(book?.cover ?? {}, assembled !== null ? { assembled } : {}),
      });
      return { note: { reused: 1, step: 3 }, next: null };
    }
    const next: BuildState = { hash, stage: "chapters", step: 1, of: 3, at: now, assembled };
    await saveBook(familyId, book, { status: "building", title, error: null, cover: { ...(book?.cover ?? {}), build: next } });
    return { note: { step: 1 }, next: "layout" };
  }

  if (step === "layout") {
    // повтор после сбоя между этапами: PDF этого состава уже загружен — не верстать заново
    if (state && state.hash === hash && state.step >= 2 && (await pdfExists(state.pdf))) return { note: { reused: 1, step: 2 }, next: "save" };
    const rendered = await renderBook(input);
    if (rendered.missingKorean.length) console.warn(`[book.pdf] ${familyId.slice(0, 8)}: нет в шрифте слогов ${rendered.missingKorean.join("")}`);
    const store = objectStoreOrNull();
    let path: string;
    if (store) {
      path = `${familyId}/kniga-${hash.slice(0, 24)}.pdf`;
      await store.put(BUCKETS.books, path, rendered.pdf, { contentType: "application/pdf", upsert: true }).catch((e: unknown) => {
        throw new Error(`загрузка PDF: ${e instanceof Error ? e.message : String(e)}`);
      });
    } else {
      path = `memory:${familyId}`;
      setMemoryPdf(familyId, rendered.pdf);
    }
    const next: BuildState = { hash, stage: "layout", step: 2, of: 3, at: now, pdf: path, pages: rendered.pageCount, bytes: rendered.pdf.length, assembled };
    await saveBook(familyId, book, { status: "building", title, error: null, cover: { ...(book?.cover ?? {}), build: next } });
    console.info(`[book.pdf] ${familyId.slice(0, 8)}: вёрстка, ${rendered.pageCount} стр., ${Math.round(rendered.pdf.length / 1024)} КБ`);
    return { note: { step: 2, pages: rendered.pageCount, bytes: rendered.pdf.length }, next: "save" };
  }

  return { note: {}, next: null };
}

/**
 * Обработчик задания book.pdf: этап из payload; осталось время (контейнер с большим бюджетом) — следующие этапы в том же
 * запуске, иначе — продолжение отдельным заданием (then).
 */
export async function runBookPdf(familyId: string, first: PdfStep, run: PdfRun): Promise<PdfStepResult> {
  let step: PdfStep | null = first;
  let last: PdfStepResult = { note: {}, next: null };
  while (step) {
    try {
      last = await runStep(familyId, step, run);
    } catch (e) {
      console.error(`[book.pdf] ${familyId.slice(0, 8)}: этап ${step}:`, e instanceof Error ? e.message.slice(0, 160) : "ошибка");
      if (run.attempt >= run.maxAttempts) await failBook(familyId).catch(() => undefined);
      throw e;
    }
    step = last.next;
    if (step && run.deadline - run.now() < GLUE_MIN_MS) break;
  }
  return last;
}
