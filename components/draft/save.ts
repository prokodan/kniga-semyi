import "server-only";
// Сохранение правки черновика (I6) и перезапуск только перевода.
// Конвейер (I2) не меняем: проверка ссылки семьи и текущие поля — pipeline.view(),
// запись правки — та же строка stories (Supabase или общая память процесса), перевод — следующий шаг конвейера (runStep).
import { bookRepoOrNull } from "@/lib/db/book";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { loadChapter } from "@/lib/book/chapter";
import { storyTextIn } from "@/lib/book/texts";
import { clearAddition, dropStaleTranslations, pipeline, PipelineError, runStep, STATUS_MESSAGE } from "@/lib/pipeline";
import { RU_T } from "@/lib/i18n/ru-t";
import type { T } from "@/lib/i18n/translate";
import type { BookLang, Story } from "@/lib/types";
import { draftChanged, editedElsewhere, quoteMatch, type DraftFields, type DraftSaveResult } from "./draft";

type DraftPatch = Pick<Story, "title" | "quote" | "text_ru" | "title_ko" | "quote_ko" | "text_ko" | "status" | "error">;

const g = globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo };

async function writeStory(storyId: string, patch: DraftPatch, t: T = RU_T): Promise<void> {
  const repo = bookRepoOrNull(); // А3-5: область book
  if (repo) {
    // #246: правка семьи → story_texts.origin = family в той же записи (зеркало читает заголовок, миграция 20261128213000)
    await repo.saveDraft(storyId, patch, new Date().toISOString());
    return;
  }
  // Локально без базы — та же карта историй, что у конвейера и интервью-агента (lib/pipeline/index.ts).
  g.__interviewMemoryRepo ??= new MemoryInterviewRepo();
  const s = g.__interviewMemoryRepo.stories.get(storyId);
  if (!s) throw new PipelineError("not_found", t("dr.srv.notFound"));
  Object.assign(s, patch, { updated_at: new Date().toISOString() });
}

export class DraftError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DraftError";
  }
}

/** #1964: пока правили, рассказ изменили на другом устройстве — `current` показываем семье, решает она. */
export class DraftConflict extends Error {
  constructor(
    message: string,
    readonly current: DraftFields,
  ) {
    super(message);
    this.name = "DraftConflict";
  }
}

export interface DraftSaveOpts {
  /** #1964: draftHash текста, с которого начали править; нет — старая страница, не сверяем */
  base?: string | null;
  /** #1996: поздний ответ на уточнение вписан руками — плашка «Есть новое дополнение» больше не нужна */
  addition?: boolean;
}

type Shown = { title: string | null; quote: string | null; text_ru: string | null };

function checkBase(current: Shown, fields: DraftFields, base: string | null | undefined, t: T) {
  if (!editedElsewhere(current, fields, base ?? null)) return;
  throw new DraftConflict(t("dr.srv.elsewhere"), { title: current.title?.trim() ?? "", quote: current.quote?.trim() ?? "", text_ru: current.text_ru?.trim() ?? "" });
}

/** #1996: сбой отметки не мешает правке — плашка просто останется. */
async function additionDone(storyId: string, opts: DraftSaveOpts) {
  if (!opts.addition) return;
  try {
    await clearAddition(storyId);
  } catch (e) {
    console.warn("[draft] отметка дополнения", e instanceof Error ? e.message : e);
  }
}

/** Л9c (#1177): `t` — язык интерфейса для сообщений семье; без него — русский, как было. */
export async function saveDraft(storyId: string, token: string, fields: DraftFields, t: T = RU_T, opts: DraftSaveOpts = {}): Promise<DraftSaveResult> {
  const story = await pipeline.view(storyId, { token }); // not_found / forbidden → PipelineError
  if (story.isFollowup) throw new DraftError(t("dr.srv.followup"));
  if (!story.text_ru || story.status === "transcribing" || story.status === "editing") {
    throw new DraftError(t("dr.srv.building"));
  }
  checkBase(story, fields, opts.base, t);

  // Цитата расходится с текстом только написанием («У штабе» / «Уштобе») — не предупреждение.
  const match = quoteMatch(fields.quote, fields.text_ru);
  const quoteWarning = match === "missing";
  const quoteSpelling = match === "spelling";
  if (!draftChanged(story, fields)) {
    return { storyId, changed: false, quoteWarning, quoteSpelling, status: story.status, done: story.done, queued: false, message: t("dr.srv.noChange") };
  }

  // Новый русский текст → старый перевод больше не верен: очищаем KR, следующий шаг по данным — translate.
  await writeStory(storyId, {
    title: fields.title,
    quote: fields.quote || null,
    text_ru: fields.text_ru,
    title_ko: null,
    quote_ko: null,
    text_ko: null,
    status: "translating",
    error: null,
  }, t);
  await additionDone(storyId, opts);
  // #298: и казахский перевод (story_texts) — заново, даже если поменялись только заголовок или цитата
  try {
    await dropStaleTranslations(storyId);
  } catch (e) {
    console.warn("[draft] старые переводы", e instanceof Error ? e.message : e);
  }

  try {
    // #1997: шаг не называем: у книги на одном языке переводить нечего — конвейер сразу отметит «готово» (с "translate" он
    // отвечал «уже выполнен», и семья 45 секунд смотрела на экран перевода)
    const res = await runStep(storyId);
    return {
      storyId,
      changed: true,
      quoteWarning,
      quoteSpelling,
      status: res.status,
      done: res.done,
      queued: res.queued,
      retryInMinutes: res.retryInMinutes,
      message: res.done ? t(res.ran === "translate" ? "dr.srv.savedTr" : "dr.srv.saved") : res.message,
    };
  } catch (e) {
    // Правка уже сохранена; перевод догонит экран главы (он сам двигает /process).
    console.error("[draft] translate", e instanceof Error ? e.message : e);
    return { storyId, changed: true, quoteWarning, quoteSpelling, status: "translating", done: false, queued: true, message: STATUS_MESSAGE.translating };
  }
}

/**
 * Л4e (#1322, флаг book_any_lang): правка истории на языке рассказа — на языке `lang` (оригинал или перевод), как у глав:
 * правка семьи не перетирается переводом ИИ; правка оригинала — переводы заново, правки других языков остаются с флажком
 * «ваша правка сохранена — проверьте». Русская история (оригинал — text_ru) сюда не идёт — saveDraft выше.
 */
export async function saveStoryTextDraft(storyId: string, token: string, lang: BookLang, fields: DraftFields, t: T = RU_T, opts: DraftSaveOpts = {}): Promise<DraftSaveResult> {
  if (opts.base) {
    // тот же текст, что показала страница правки (app/(family)/draft): строка этого языка
    const data = await loadChapter(storyId, { token });
    const row = data ? storyTextIn(data.story, data.texts ?? [], lang) : null;
    if (row) checkBase({ title: row.title, quote: row.quote, text_ru: row.text }, fields, opts.base, t);
  }
  const match = quoteMatch(fields.quote, fields.text_ru);
  const res = await pipeline.editText(storyId, lang, { title: fields.title, text: fields.text_ru, quote: fields.quote || null }, { token });
  const base = { storyId, changed: res.changed, quoteWarning: match === "missing", quoteSpelling: match === "spelling", status: res.status, done: res.done, queued: res.queued };
  if (!res.changed) return { ...base, message: t("dr.srv.noChange") };
  await additionDone(storyId, opts);
  return { ...base, ...(res.retryInMinutes ? { retryInMinutes: res.retryInMinutes } : {}), message: res.done ? t("dr.srv.saved") : res.message };
}
