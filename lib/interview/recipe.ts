// Д8b (#1263, флаг family_recipe_v2): блок «Рецепт семьи» — где рассказчик сейчас. Чистая функция без сервера и ИИ:
// состояние не хранится отдельно, а выводится из ответов-историй (stories.question_id = recipe-<n>-<пункт>[-more]) и
// отметок «пропустить» (family_decisions, kind = recipe_v2, key = n). Так перезагрузка, другое устройство и повтор
// запроса ничего не ломают: вопрос на экране — всегда первый незакрытый пункт.
//
// Правила (промпт Д8b): 4 вопроса с минимумом; уточнение — одно на вопрос и только по недостающему пункту минимума
// (проверка кодом, lib/book/level/recipe.ts → recipeSignals); отказ («не хочу об этом», в том числе по-казахски —
// detectSignal, как во всём интервью) закрывает вопрос без уточнения; «Пропустить» — тоже. Рецептов — до трёх.
import { RECIPE_CLARIFY, RECIPE_ITEMS, RECIPE_QUESTIONS, RECIPES_MAX, parseRecipeQuestionId, type RecipeClarifyKey, type RecipeItem, type RecipeLine } from "@/content/questions/recipe";
import { recipeSignals } from "@/lib/book/level/recipe";
import { detectSignal, wordCount } from "./policy";

/** Ответ блока: история рассказчика (текст — расшифровка; null — ещё не готова). */
export interface RecipeAnswerRow {
  id: string;
  question_id: string | null;
  transcript: string | null;
  status?: string | null;
  created_at?: string;
}

/** Что хранится о рецепте n (family_decisions.payload, kind = recipe_v2). */
export interface RecipeMark {
  /** Семья нажала «Записать рецепт» / «Записать ещё рецепт» — рецепт начат */
  started?: boolean;
  /** Пункты, которые рассказчик пропустил кнопкой */
  skipped?: RecipeItem[];
}

export type ItemStatus = "open" | "clarify" | "answered" | "refused" | "skipped";

export interface RecipeItemState {
  item: RecipeItem;
  status: ItemStatus;
  /** Истории ответа: основной и уточнение (по порядку) */
  storyIds: string[];
  /** Текст ответа (основной + уточнение), как сказано */
  text: string;
  /** Уточнение по недостающему минимуму (status = clarify) */
  clarify?: RecipeClarifyKey;
}

export interface RecipeProgress {
  n: number;
  items: RecipeItemState[];
  /** Все пункты закрыты (отвечены, отказ или пропуск) */
  done: boolean;
  /** Есть хоть один ответ по существу (не отказ и не пропуск) */
  answered: boolean;
}

export interface RecipeAsk {
  n: number;
  item: RecipeItem;
  /** Уточнение к уже записанному ответу */
  more: boolean;
  text: RecipeLine;
  /** id ответа-истории, с которым его сохранять */
  questionId: string;
}

export interface RecipeFlowState {
  recipes: RecipeProgress[];
  /** Что спросить сейчас; null — открытого рецепта нет */
  ask: RecipeAsk | null;
  /** Можно начать ещё рецепт (меньше RECIPES_MAX, открытого нет) */
  canMore: boolean;
  /** Номер следующего рецепта (для «Записать ещё рецепт»); null — больше нельзя */
  nextN: number | null;
}

const refused = (text: string) => detectSignal(text) === "refuses";

/**
 * Уточнение по недостающему пункту минимума или null. Русский ответ разбираем кодом; ответ на другом языке (`spokenRu`
 * = false) — уточняем, только если он совсем короткий (не знаем слов — не гадаем).
 */
export function clarifyFor(item: RecipeItem, text: string, spokenRu = true): RecipeClarifyKey | null {
  const t = text.trim();
  if (!t) return null;
  if (!spokenRu) {
    if (wordCount(t) >= 4 || item === "dish") return null;
    return item === "need" ? "foods" : item === "steps" ? "steps" : "when";
  }
  const s = recipeSignals(t);
  switch (item) {
    case "dish":
      if (!s.dish && wordCount(t) < 3) return "dishName";
      return s.cook ? null : "cook";
    case "need":
      if (s.foods < 2) return "foods";
      return s.amount ? null : "amounts";
    case "steps":
      return s.steps >= 2 ? null : "steps";
    case "when":
      return s.occasion ? null : "when";
  }
}

/** Состояние блока по ответам рассказчика и отметкам семьи. */
export function recipeFlow(rows: readonly RecipeAnswerRow[], marks: Readonly<Record<number, RecipeMark>>, o: { spokenRu?: boolean } = {}): RecipeFlowState {
  const spokenRu = o.spokenRu ?? true;
  const byN = new Map<number, { item: RecipeItem; more: boolean; row: RecipeAnswerRow }[]>();
  for (const row of rows) {
    const q = parseRecipeQuestionId(row.question_id);
    if (!q || row.status === "skipped" || row.status === "failed") continue;
    byN.set(q.n, [...(byN.get(q.n) ?? []), { item: q.item, more: q.more, row }]);
  }
  const ns = [...new Set([...byN.keys(), ...Object.keys(marks).map(Number).filter((n) => marks[n]?.started)])].filter((n) => n >= 1 && n <= RECIPES_MAX).sort((a, b) => a - b);
  const recipes: RecipeProgress[] = [];
  let ask: RecipeAsk | null = null;
  for (const n of ns) {
    const list = (byN.get(n) ?? []).sort((a, b) => String(a.row.created_at ?? "").localeCompare(String(b.row.created_at ?? "")));
    const skipped = new Set(marks[n]?.skipped ?? []);
    const items: RecipeItemState[] = RECIPE_ITEMS.map((item) => {
      const main = list.filter((x) => x.item === item && !x.more);
      const more = list.filter((x) => x.item === item && x.more);
      const all = [...main, ...more];
      const text = all.map((x) => x.row.transcript?.trim() ?? "").filter(Boolean).join("\n\n");
      const storyIds = all.map((x) => x.row.id);
      if (all.some((x) => refused(x.row.transcript ?? ""))) return { item, status: "refused", storyIds, text };
      if (!main.length) return { item, status: skipped.has(item) ? "skipped" : "open", storyIds, text };
      if (more.length || skipped.has(item)) return { item, status: "answered", storyIds, text };
      // расшифровка ещё не готова — не держим рассказчика: вопрос закрыт без уточнения
      const mainText = main.map((x) => x.row.transcript ?? "").join(" ");
      const c = main.every((x) => x.row.transcript != null) ? clarifyFor(item, mainText, spokenRu) : null;
      return c ? { item, status: "clarify", storyIds, text, clarify: c } : { item, status: "answered", storyIds, text };
    });
    const done = items.every((i) => i.status !== "open" && i.status !== "clarify");
    recipes.push({ n, items, done, answered: items.some((i) => i.status === "answered" || i.status === "clarify") });
    if (!ask && !done) {
      const cur = items.find((i) => i.status === "open" || i.status === "clarify")!;
      ask =
        cur.status === "clarify"
          ? { n, item: cur.item, more: true, text: RECIPE_CLARIFY[cur.clarify!], questionId: `recipe-${n}-${cur.item}-more` }
          : { n, item: cur.item, more: false, text: RECIPE_QUESTIONS[cur.item].text, questionId: `recipe-${n}-${cur.item}` };
    }
  }
  const used = new Set(ns);
  let nextN: number | null = null;
  for (let n = 1; n <= RECIPES_MAX; n++) {
    if (!used.has(n)) {
      nextN = n;
      break;
    }
  }
  return { recipes, ask, canMore: !ask && nextN != null, nextN: ask ? null : nextN };
}
