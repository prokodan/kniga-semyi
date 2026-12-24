// Ц5: правила, общие для обоих адаптеров. Чистый модуль.
import { isKinAnswer } from "@/content/questions/kin";
import { isRecipeAnswer } from "@/content/questions/recipe";
import { CENTER } from "@/lib/centers/settings";
import type { BookProgress } from "@/lib/centers/status";
import { LIFE_BLOCKS, type OrgBookRow, type StoryStatus } from "@/lib/types";

/** Что из рассказа нужно для «глава 3 из 8»: ни названия, ни текста. */
export interface StoryMark {
  storyteller_id: string;
  question_id: string | null;
  block: string | null;
  status: StoryStatus;
  parent_story_id: string | null;
}

/** Главы — разные части жизни у главного рассказчика; рецепты, ответы родным и пропуски главой не считаются (как «Мои книги»). */
export function progressOf(stories: readonly StoryMark[], storytellerId: string | null): BookProgress {
  const started = new Set<string>();
  const ready = new Set<string>();
  for (const s of stories) {
    if (s.storyteller_id !== storytellerId || s.parent_story_id || s.status === "skipped") continue;
    if (!s.block || !(LIFE_BLOCKS as readonly string[]).includes(s.block) || isRecipeAnswer(s.question_id) || isKinAnswer(s.question_id)) continue;
    started.add(s.block);
    if (s.status === "ready") ready.add(s.block);
  }
  return { stories: started.size, ready: ready.size, total: LIFE_BLOCKS.length };
}

const DAY = 86_400_000;

/** Когда снова можно просить. */
export const retryAt = (askedAt: string): string => new Date(Date.parse(askedAt) + CENTER.askAgainDays * DAY).toISOString();

/**
 * Кого просить (§4.5): книга у семьи или старая книга АКНЦ без владельца — её ссылка у семьи. И никакого показа ещё нет. Книгу, которую
 * рассказчик записал в центре, спрашивают на планшете, а не письмом.
 */
export const canAsk = (row: Pick<OrgBookRow, "custody" | "link_open" | "origin" | "show_staff" | "show_screen">): boolean =>
  !row.show_staff && !row.show_screen && (row.custody === "family" || (row.custody === "center" && row.link_open && row.origin === "legacy"));

/** Книга у семьи, а аккаунта-владельца уже нет (его удалили): по ссылке отвечает та же семья — для правил показа это ответ владельца. */
export const answeredBy = (custody: OrgBookRow["custody"], by: "owner" | "narrator"): "owner" | "narrator" => (custody === "family" ? "owner" : by);
