import "server-only";
// Чат C (флаг asr_review): правка руками текста рассказа (/draft) учит словарь семьи — новые написания имён, мест и
// слов семьи (components/draft/learn.ts) дописываются в словарь (lib/decisions/learn.ts). Только добавление; правке
// главы словарь не мешает — любой сбой здесь только в лог. Флаг выключен — словарь не трогаем.
import { requireFamily } from "@/app/api/_family/http";
import { dictionary } from "@/lib/decisions/words-db";
import { learnWords } from "@/lib/decisions/learn";
import { getEntityRepo } from "@/lib/entities/repo";
import { flag } from "@/lib/flags";
import { pipeline } from "@/lib/pipeline";
import type { DraftFields } from "./draft";
import { learnedFromEdit } from "./learn";

export interface DraftWords {
  /** После сохранения правки (и после #412 — переименований словаря): дописать новые слова */
  apply(fields: DraftFields): Promise<string[]>;
}

/** null — флаг выключен, глава ещё не готова или ссылка / база не ответили (проверки ссылки делает saveDraft). */
export async function planDraftWords(storyId: string, token: string): Promise<DraftWords | null> {
  try {
    const { family } = await requireFamily(token);
    if (!flag("asr_review", { familyId: family.id, labs: family.labs ?? null })) return null;
    const before = await pipeline.view(storyId, { token });
    if (before.isFollowup || !before.text_ru) return null;
    const was = { title: before.title ?? "", quote: before.quote ?? "", text_ru: before.text_ru };
    return {
      async apply(fields) {
        try {
          const list = learnedFromEdit(was, fields, await getEntityRepo().list(family.id));
          const added = await learnWords(dictionary(), family.id, list);
          if (added.length) console.log(`[draft] словарь ${family.id.slice(0, 8)}: +${added.length}`);
          return added;
        } catch (e) {
          console.warn("[draft] словарь (asr_review):", e instanceof Error ? e.message : e);
          return [];
        }
      },
    };
  } catch (e) {
    console.warn("[draft] словарь (asr_review):", e instanceof Error ? e.message : e);
    return null;
  }
}
