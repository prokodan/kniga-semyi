import "server-only";
// #412 (флаг family_review): правка имени в тексте главы попадает в словарь имён — и, как правка в словаре, в остальные
// главы (их перевод обновится в фоне). Флаг выключен — правка главы как раньше, словарь не трогаем.
import { bookOf, translateInBackground } from "@/app/api/families/[token]/entities/_lib";
import { requireFamily } from "@/app/api/_family/http";
import { nativeOriginal } from "@/lib/book/texts";
import { bookRepoOrNull } from "@/lib/db/book";
import { entityService } from "@/lib/entities";
import { pipeline } from "@/lib/pipeline";
import type { BookLang } from "@/lib/types";
import { RU_T } from "@/lib/i18n/ru-t";
import type { T } from "@/lib/i18n/translate";
import type { DraftFields } from "./draft";
import { applyRenames, renamesFromDraft, type DraftRename } from "./names";

export interface DraftNames {
  /** Поля главы с новым написанием везде в этой главе */
  fields: DraftFields;
  renames: DraftRename[];
  /** После сохранения главы: переименовать записи словаря (замена в других главах + перевод в фоне) */
  apply(req: Request, t?: T): Promise<string | null>;
}

/**
 * null — флаг выключен, глава ещё не готова или имена словаря не менялись. Ошибка (ссылка, база) — тоже null:
 * проверки ссылки и главы делает saveDraft, словарь правке главы не мешает.
 */
export async function planDraftNames(storyId: string, token: string, fields: DraftFields, lang?: BookLang): Promise<DraftNames | null> {
  try {
    return await plan(storyId, token, fields, lang);
  } catch (e) {
    console.warn("[draft] словарь:", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * Л5b (#1375, флаг book_any_lang): прежний текст оригинала истории на языке рассказа. Правка перевода (не оригинала) —
 * null: словарь учится только по словам рассказчика.
 */
async function nativeBefore(storyId: string, lang: BookLang): Promise<{ title: string; quote: string; text_ru: string } | null> {
  const rows = (await bookRepoOrNull()?.storyTexts([storyId])) ?? [];
  const orig = nativeOriginal({ id: storyId, title: null, quote: null, text_ru: null, title_ko: null, quote_ko: null, text_ko: null }, rows);
  if (!orig || orig.lang !== lang || !orig.text) return null;
  return { title: orig.title ?? "", quote: orig.quote ?? "", text_ru: orig.text };
}

async function plan(storyId: string, token: string, fields: DraftFields, lang?: BookLang): Promise<DraftNames | null> {
  const { family } = await requireFamily(token);
  const before = await pipeline.view(storyId, { token });
  if (before.isFollowup) return null;
  const textLang: BookLang = lang ?? "ru";
  const was = lang && lang !== "ru" ? await nativeBefore(storyId, lang) : before.text_ru ? { title: before.title ?? "", quote: before.quote ?? "", text_ru: before.text_ru } : null;
  if (!was) return null;
  const svc = entityService();
  const renames = renamesFromDraft(was, fields, await svc.list(family.id), textLang);
  if (!renames.length) return null;
  return {
    fields: applyRenames(fields, renames, textLang),
    renames,
    async apply(req, t = RU_T) {
      const { langs, opts: book } = bookOf(family);
      // правка текста главы (/draft) — не правка древа / словаря: остальные главы — как раньше, без слоя name_spelling
      const opts = { ...book, spelling: false };
      const done: string[] = [];
      for (const r of renames) {
        try {
          const change = await svc.edit(family.id, r.id, { [r.field ?? "name_ru"]: r.to }, opts);
          translateInBackground(req, token, change, langs);
          const others = change.retranslate.filter((id) => id !== storyId).length;
          done.push(`«${r.from}» → «${r.to}»${others ? ` ${t(others === 1 ? "ch.alsoIn.one" : "ch.alsoIn.other", { n: others })}` : ""}`);
        } catch (e) {
          console.warn(`[draft] словарь «${r.from}» → «${r.to}»:`, (e as Error).message);
        }
      }
      return done.length ? t("ch.namesFixed", { list: done.join(", ") }) : null;
    },
  };
}
