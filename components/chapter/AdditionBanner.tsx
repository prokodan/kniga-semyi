import "server-only";
// #320 (флаг followup_addition): плашка «Есть новое дополнение — пересобрать?» на /chapter/<id> и /draft/<id>.
// Подключается одной строкой: <AdditionBanner story={story} token={token} place="chapter" />. Сама читает флаг
// (labs семьи) и отметку правки семьи (#149, story_texts.origin = family). Нет флага / отметки — ничего не рисует.
import { getDbOrNull } from "@/lib/db";
import { familyEditedIn } from "@/lib/interview/edited";
import { storyOriginal, type StoryTextRow } from "@/lib/book/texts";
import type { Story } from "@/lib/types";
import { additionView } from "./addition";
import { AdditionBannerClient } from "./AdditionBannerClient";

export async function AdditionBanner({ story, token, place, texts }: { story: Story; token: string; place: "chapter" | "draft"; texts?: readonly StoryTextRow[] }) {
  if (!story.addition_pending || story.status !== "ready") return null; // частый случай — без запросов
  const db = getDbOrNull();
  let edited = false;
  if (db) {
    try {
      edited = await familyEditedIn(db, story.id);
    } catch (e) {
      console.warn("[chapter] плашка дополнения:", (e as Error).message);
    }
  }
  // Л5b (#1375): история на языке рассказа — текст в строке-оригинале; без строк — как было (text_ru)
  const view = additionView(story, { edited, hasText: Boolean(story.text_ru || storyOriginal(story, texts ?? [])?.text) });
  if (!view) return null;
  return <AdditionBannerClient storyId={story.id} token={token} place={place} view={view} />;
}
