import "server-only";
// Чат C (флаг asr_review): «Проверьте слово» на сервере — карточки из stories.asr_unsure и ответ семьи.
// Ответ: слово в тексте рассказа заменяется штатной правкой рассказа (saveDraft — то же, что «Вписать руками» в /draft:
// новый текст RU, перевод KR / KZ заново, глава книги пересоберётся сама по новому тексту), решение — в family_decisions
// (kind = asr, payload.word), выбранное слово — в словарь семьи (подсказка следующим расшифровкам). Карточка уходит.
// До миграции чата A (колонки asr_unsure нет) и без базы — карточек нет.
import { DraftError, saveDraft } from "@/components/draft/save";
import { getDbOrNull } from "@/lib/db";
import { entityService } from "@/lib/entities";
import { getEntityRepo } from "@/lib/entities/repo";
import { markFamilyEditedIn } from "@/lib/interview/edited";
import type { FamilyEntityKind } from "@/lib/types";
import { learnWords, type LearnDeps } from "./learn";
import { saveDecision } from "./store";
import { cleanWord, parseUnsure, replaceWord, wordChecks, wordKey, wordKind, type WordCheck, type WordStored, type WordStory } from "./words";

/** Карточки «Проверьте слово» семьи. Сбой чтения — карточек нет (страница «Решения» работает как раньше). */
export async function loadWordChecks(familyId: string, stored: readonly WordStored[]): Promise<WordCheck[]> {
  const db = getDbOrNull();
  if (!db) return [];
  const { data, error } = await db
    .from("stories")
    .select("id, title, text_ru, parent_story_id, asr_unsure, created_at")
    .eq("family_id", familyId)
    .is("parent_story_id", null)
    .not("asr_unsure", "is", null)
    .order("created_at", { ascending: true });
  if (error) {
    if (!/asr_unsure/.test(error.message)) console.warn(`[words] ${familyId.slice(0, 8)}: чтение — ${error.message}`);
    return [];
  }
  return wordChecks((data ?? []) as WordStory[], stored);
}

/** Словарь семьи — настоящее хранилище (с псевдонимами, чтобы не плодить дубликаты). */
export const dictionary = (): LearnDeps => ({
  all: (familyId) => getEntityRepo().list(familyId),
  add: (familyId, input) => entityService().add(familyId, input),
});

export interface WordAnswer {
  key: string;
  storyId: string;
  /** suggestion — вариант модели; heard — как услышали; own — свой вариант (поле word) */
  pick: "suggestion" | "heard" | "own";
  word?: string;
}

export interface WordDone {
  ok: boolean;
  message: string;
}

const LATER = "Пока не получилось сохранить. Попробуйте ещё раз чуть позже.";

export async function applyWordCheck(familyId: string, token: string, a: WordAnswer): Promise<WordDone> {
  const db = getDbOrNull();
  if (!db) return { ok: false, message: LATER };
  const found = await db.from("stories").select("id, family_id, title, quote, text_ru, parent_story_id, asr_unsure").eq("id", a.storyId).eq("family_id", familyId).maybeSingle();
  if (found.error || !found.data) return { ok: false, message: "Не нашли этот рассказ — обновите страницу." };
  const story = found.data as WordStory & { quote: string | null };
  const item = parseUnsure(story.asr_unsure).find((u) => wordKey(story.id, u) === a.key);
  if (!item) return { ok: false, message: "Этот вопрос уже решён — обновите страницу." };
  const word = a.pick === "heard" ? item.heard : a.pick === "suggestion" ? cleanWord(item.suggestion) : cleanWord(a.word ?? "");
  if (!word) return { ok: false, message: a.pick === "own" ? "Впишите слово — так, как оно должно быть в книге." : "Не поняли ответ — обновите страницу и попробуйте ещё раз." };

  let changed = false;
  if (word !== item.heard) {
    const text = replaceWord(story.text_ru, item.heard, word, item.sentence);
    const quote = story.quote ? replaceWord(story.quote, item.heard, word, item.sentence) : { text: "", count: 0 };
    if (text.count > 0) {
      try {
        const res = await saveDraft(story.id, token, { title: story.title ?? "", quote: quote.count ? quote.text : (story.quote ?? ""), text_ru: text.text });
        changed = res.changed;
        if (changed) await markFamilyEditedIn(db, story.id);
      } catch (e) {
        console.warn(`[words] ${familyId.slice(0, 8)}/${story.id.slice(0, 8)}: правка — ${e instanceof Error ? e.message : e}`);
        return { ok: false, message: e instanceof DraftError ? e.message : LATER };
      }
    }
  }
  const saved = await saveDecision(familyId, "asr", a.key, { choice: "word", payload: { storyId: story.id, heard: item.heard, word, pick: a.pick } });
  if (!saved) return { ok: false, message: LATER };
  const kind: FamilyEntityKind = wordKind({ ...item, suggestion: a.pick === "heard" ? item.heard : word });
  const learned = await learnWords(dictionary(), familyId, [{ kind, name_ru: word }]).catch(() => [] as string[]);
  console.log(`[words] ${familyId.slice(0, 8)}/${story.id.slice(0, 8)}: ${a.pick}${changed ? ", текст поправлен" : ""}${learned.length ? ", в словаре" : ""}`);
  const dict = "Слово запомнили — дальше будем писать так.";
  if (changed) return { ok: true, message: `Поправили в рассказе: «${word}». ${dict}` };
  if (word === item.heard) return { ok: true, message: `Оставили «${word}». ${dict}` };
  return { ok: true, message: `Запомнили «${word}» — в тексте рассказа этого места уже нет. ${dict}` };
}
