import { translate, type Key, type Vars } from "@/lib/i18n/translate";
import "server-only";
// Чат C (флаг asr_review): «Проверьте слово» на сервере — карточки из stories.asr_unsure и ответ семьи.
// Ответ: слово в тексте рассказа заменяется штатной правкой рассказа (saveDraft — то же, что «Вписать руками» в /draft:
// новый текст RU, перевод KR / KZ заново, глава книги пересоберётся сама по новому тексту), решение — в family_decisions
// (kind = asr, payload.word), выбранное слово — в словарь семьи (подсказка следующим расшифровкам). Карточка уходит.
// До миграции чата A (колонки asr_unsure нет) и без базы — карточек нет.
import { DraftError, saveDraft, saveStoryTextDraft } from "@/components/draft/save";
import type { StoryTextRow } from "@/lib/book/texts";
import { bookRepoOrNull } from "@/lib/db/book";
import { decisionsDb } from "@/lib/db/decisions";
import { entityService } from "@/lib/entities";
import { getEntityRepo } from "@/lib/entities/repo";
import type { FamilyEntityKind } from "@/lib/types";
import { learnWords, type LearnDeps } from "./learn";
import { saveDecision } from "./store";
import { cleanWord, parseUnsure, replaceWord, wordChecks, wordKey, wordKind, wordSource, type WordCheck, type WordStored } from "./words";

/**
 * Л5b (#1375): строки story_texts рассказов — у рассказа на языке рассказа текст в строке-оригинале (Л4e), text_ru пуст.
 * Нет базы книги / сбой — пусто: рассказы читаются по-русски, как раньше.
 */
async function textsOf(ids: readonly string[]): Promise<StoryTextRow[]> {
  if (!ids.length) return [];
  try {
    return (await bookRepoOrNull()?.storyTexts(ids)) ?? [];
  } catch (e) {
    console.warn(`[words] тексты рассказов: ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

/** Карточки «Проверьте слово» семьи. Сбой чтения — карточек нет (страница «Решения» работает как раньше). */
export async function loadWordChecks(familyId: string, stored: readonly WordStored[]): Promise<WordCheck[]> {
  const db = decisionsDb();
  if (!db) return [];
  const stories = await db.wordStories(familyId);
  const texts = await textsOf(stories.map((s) => s.id));
  return wordChecks(texts.length ? stories.map((s) => ({ ...s, texts: texts.filter((r) => r.story_id === s.id) })) : stories, stored);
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
  /** Ф2 (#1450): то же на языке интерфейса — ключ словаря; нет — только message */
  i18n?: { key: Key; vars?: Vars };
}

/** Ответ семье: русский текст (как было) и ключ словаря для языка интерфейса. */
const say = (ok: boolean, key: Key, vars?: Vars): WordDone => ({ ok, message: translate("ru", key, vars), i18n: vars ? { key, vars } : { key } });
const LATER = (): WordDone => say(false, "tl.dec.err.later");

export async function applyWordCheck(familyId: string, token: string, a: WordAnswer): Promise<WordDone> {
  const db = decisionsDb();
  if (!db) return LATER();
  const story = await db.wordStory(familyId, a.storyId);
  if (!story) return say(false, "tl.dec.err.story");
  const item = parseUnsure(story.asr_unsure).find((u) => wordKey(story.id, u) === a.key);
  if (!item) return say(false, "tl.dec.err.solved");
  const word = a.pick === "heard" ? item.heard : a.pick === "suggestion" ? cleanWord(item.suggestion) : cleanWord(a.word ?? "");
  if (!word) return say(false, a.pick === "own" ? "tl.dec.err.own" : "tl.dec.err.answer");

  let changed = false;
  const src = wordSource({ ...story, texts: await textsOf([story.id]) });
  if (word !== item.heard && src.lang !== "ru") {
    // Л5b (#1375): рассказ на языке рассказа — правка строки-оригинала (как «Вписать руками» на его языке): переводы заново
    const text = replaceWord(src.text, item.heard, word, item.sentence, src.lang);
    const quote = src.quote ? replaceWord(src.quote, item.heard, word, item.sentence, src.lang) : { text: "", count: 0 };
    if (text.count > 0) {
      try {
        const res = await saveStoryTextDraft(story.id, token, src.lang, { title: src.title ?? "", quote: quote.count ? quote.text : (src.quote ?? ""), text_ru: text.text });
        changed = res.changed;
      } catch (e) {
        console.warn(`[words] ${familyId.slice(0, 8)}/${story.id.slice(0, 8)}: правка ${src.lang} — ${e instanceof Error ? e.message : e}`);
        return e instanceof DraftError ? { ok: false, message: e.message } : LATER();
      }
    }
  } else if (word !== item.heard) {
    const text = replaceWord(story.text_ru, item.heard, word, item.sentence);
    const quote = story.quote ? replaceWord(story.quote, item.heard, word, item.sentence) : { text: "", count: 0 };
    if (text.count > 0) {
      try {
        const res = await saveDraft(story.id, token, { title: story.title ?? "", quote: quote.count ? quote.text : (story.quote ?? ""), text_ru: text.text });
        changed = res.changed;
        if (changed) await db.markFamilyEdited(story.id);
      } catch (e) {
        console.warn(`[words] ${familyId.slice(0, 8)}/${story.id.slice(0, 8)}: правка — ${e instanceof Error ? e.message : e}`);
        return e instanceof DraftError ? { ok: false, message: e.message } : LATER();
      }
    }
  }
  const saved = await saveDecision(familyId, "asr", a.key, { choice: "word", payload: { storyId: story.id, heard: item.heard, word, pick: a.pick } });
  if (!saved) return LATER();
  const kind: FamilyEntityKind = wordKind({ ...item, suggestion: a.pick === "heard" ? item.heard : word });
  const learned = await learnWords(dictionary(), familyId, [{ kind, name_ru: word }]).catch(() => [] as string[]);
  console.log(`[words] ${familyId.slice(0, 8)}/${story.id.slice(0, 8)}: ${a.pick}${changed ? ", текст поправлен" : ""}${learned.length ? ", в словаре" : ""}`);
  if (changed) return say(true, "tl.word.fixed", { word });
  if (word === item.heard) return say(true, "tl.word.kept", { word });
  return say(true, "tl.word.gone", { word });
}
