import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { familyToken, ok, readJson } from "@/lib/interview/http";
import { pipelineError } from "@/lib/pipeline/http";
import { draftSchema } from "@/components/draft/draft";
import { planDraftNames } from "@/components/draft/names-sync";
import { planDraftWords } from "@/components/draft/words-sync";
import { DraftConflict, DraftError, saveDraft, saveStoryTextDraft } from "@/components/draft/save";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { hookStoryDirty } from "@/lib/book/assemble/refresh";
import { getDbOrNullFor } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { markFamilyEditedIn } from "@/lib/interview/edited";
import type { MemoryInterviewRepo } from "@/lib/interview/repo";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// PATCH /api/stories/:id/edit — семья правит заголовок, цитату и текст RU (токен: x-family-token или поле token).
// Сохраняем → перезапускаем только перевод (следующий шаг конвейера). Если ИИ занят — queued: true,
// экран главы сам доведёт перевод. Ответ: DraftSaveResult (components/draft/draft.ts).
// #412 (флаг family_review): поменяли в тексте имя из словаря — словарь тоже (и остальные главы), `names` в ответе.
// Чат C (флаг asr_review): новое написание имени / места / слова семьи — дописать в словарь (подсказка расшифровке).
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "edit").then(() => null, authzError);
    if (denied) return denied;
    const t = await apiT();
    const fields = draftSchema(t).parse({ title: raw?.title ?? "", quote: raw?.quote ?? "", text_ru: raw?.text_ru ?? "" });
    // Л4e (#1322, флаг book_any_lang): история на языке рассказа — правка строки своего языка (lang). Л5b (#1375): правка
    // имени в оригинале — и в словаре имён (остальные главы — по правилам их языка); правка перевода словарь не трогает.
    // Без lang — как было.
    const lang = typeof raw?.lang === "string" && (ALL_BOOK_LANGS as readonly string[]).includes(raw.lang) ? (raw.lang as BookLang) : null;
    // #1964: с какого текста начали править; #1996: дополнение вписано руками
    const opts = { base: typeof raw?.base === "string" ? raw.base : null, addition: raw?.addition === true };
    if (lang) {
      const native = await planDraftNames(id, token, fields, lang);
      const res = await saveStoryTextDraft(id, token, lang, native?.fields ?? fields, t, opts);
      if (res.changed && native) {
        const note = await native.apply(req, t);
        if (note) Object.assign(res, { names: native.renames, namesNote: note, message: `${res.message}. ${note}` });
      }
      if (res.changed) hookStoryDirty(new URL(req.url).origin, id, "edit");
      return ok(res, res.queued ? 202 : 200);
    }
    const names = await planDraftNames(id, token, fields);
    const words = await planDraftWords(id, token);
    const res = await saveDraft(id, token, names?.fields ?? fields, t, opts);
    if (res.changed) await markEdited(id); // #149: поздний ответ на уточнение эту главу не пересоберёт
    if (res.changed && names) {
      const note = await names.apply(req, t);
      if (note) Object.assign(res, { names: names.renames, namesNote: note, message: `${res.message}. ${note}` });
    }
    if (res.changed && words) await words.apply(names?.fields ?? fields);
    // чат T (флаг chapter_fast): «Вписать руками» — глава рассказа пересоберётся после окна тишины (правки подряд — одна)
    if (res.changed) hookStoryDirty(new URL(req.url).origin, id, "edit");
    return ok(res, res.queued ? 202 : 200);
  } catch (e) {
    // #1964: рассказ уже поправили на другом устройстве — отдаём их текст, форма спросит, какой оставить
    if (e instanceof DraftConflict) return ok({ error: "edited_elsewhere", message: e.message, current: e.current }, 409);
    if (e instanceof DraftError) return ok({ error: "conflict", message: e.message }, 409);
    return pipelineError(e);
  }
}

/** #149: отметка «семья правила главу» (story_texts.origin = family у ru; локально — память интервью). Сбой не мешает правке. */
async function markEdited(storyId: string) {
  try {
    const db = getDbOrNullFor(familyRegion());
    if (db) return await markFamilyEditedIn(db, storyId);
    (globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo }).__interviewMemoryRepo?.edited.add(storyId);
  } catch (e) {
    console.warn("[draft] отметка правки:", (e as Error).message);
  }
}
