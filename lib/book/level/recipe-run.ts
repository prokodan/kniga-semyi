// #452 (флаг book_assembler + подфлаг family_recipe): перевод «Рецепта семьи» на язык книги — ТЕМ ЖЕ переводом главы и с
// теми же проверками, что «Наказ внукам» (lib/book/level/behest-run.ts). Решение Данила 02.12: перевод рецепта — на
// странице второго языка; нет годного перевода → рецепт только по-русски.
// Рецепт идёт одним «текстом главы», поле = абзац: [блюдо] [кто готовил] [продукты через запятую] [шаг]…: перевод обязан
// вернуть столько же абзацев, а в абзаце продуктов — столько же продуктов. Дальше — как у главы: правила без ИИ
// (kr-check / kk-check), имена по словарю семьи (#529), обратный перевод другой моделью (#494).
// Годен перевод целиком или не годен: карточка с половиной шагов на другом языке хуже русской карточки.
// Без базы: сервер (lib/decisions/recipes.ts) и eval.
import type { AiRouter } from "@/lib/ai/router";
import type { NamePair } from "@/lib/pipeline/names";
import { BACK_MEANING_REVIEW, backTranslateChapter } from "../assemble/back";
import { translateChapter } from "../assemble/translate";
import { translatePair } from "@/lib/pipeline/pair-rules";
import type { BookLang } from "@/lib/types";
import type { FamilyRecipe, RecipeLang, RecipeTr } from "./recipe";

type Ai = Pick<AiRouter, "run" | "runWithMeta">;
type RunOpts = Parameters<AiRouter["run"]>[2];

export interface RecipeTranslateInput {
  recipe: Pick<FamilyRecipe, "storyId" | "dish" | "cook" | "ingredients" | "steps"> & Partial<Pick<FamilyRecipe, "lang">>;
  lang: RecipeLang;
  names: NamePair[];
  required: NamePair[];
}

export interface RecipeTranslated {
  /** Годный перевод или null */
  tr: RecipeTr | null;
  /** Почему перевода нет (для /admin/chapters и логов) */
  reason: string | null;
  models: { translate?: string; back?: string };
}

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
/** Продукты в переводе: запятая любого письма («、», «，») и «·». */
const splitList = (s: string) => s.split(/\s*[,،、，;·]\s*/).map(oneLine).filter(Boolean);

/** Рецепт → абзацы для перевода и как собрать его обратно. */
export function recipeParagraphs(r: RecipeTranslateInput["recipe"]): { paragraphs: string[]; build: (parts: readonly string[]) => RecipeTr | null } {
  const paragraphs: string[] = [];
  const dishAt = r.dish ? paragraphs.push(oneLine(r.dish)) - 1 : -1;
  const cookAt = r.cook ? paragraphs.push(oneLine(r.cook)) - 1 : -1;
  const listAt = paragraphs.push(r.ingredients.map(oneLine).join(", ")) - 1;
  const stepsAt = paragraphs.length;
  for (const s of r.steps) paragraphs.push(oneLine(s));
  const total = paragraphs.length;
  return {
    paragraphs,
    build: (parts) => {
      if (parts.length !== total) return null;
      const ingredients = splitList(parts[listAt]!.replace(/[.。]\s*$/u, ""));
      if (ingredients.length !== r.ingredients.length) return null;
      const steps = parts.slice(stepsAt);
      if (steps.some((s) => !s)) return null;
      // блюдо и «кто готовил» — без точки в конце, которую переводчик ставит абзацу
      const short = (i: number) => (i >= 0 ? parts[i]!.replace(/[.。]\s*$/u, "") || null : null);
      return { dish: short(dishAt), cook: short(cookAt), ingredients, steps: [...steps] };
    },
  };
}

export async function translateRecipe(ai: Ai, input: RecipeTranslateInput, opts?: RunOpts & { avoidModels?: readonly string[] }): Promise<RecipeTranslated> {
  const none = (reason: string, models: RecipeTranslated["models"] = {}): RecipeTranslated => ({ tr: null, reason: reason.slice(0, 240), models });
  const { paragraphs, build } = recipeParagraphs(input.recipe);
  const { avoidModels, ...runOpts } = opts ?? {};
  // Л4b (#1353): en / uk — своих написаний имён в словаре семьи нет (как у главы), обратного перевода нет (backWanted)
  // Л6a (#1382): рецепт из истории на языке рассказа — перевод с её языка (пары Л2b-1); обратный перевод сверяет с русским
  // оригиналом, поэтому у такого рецепта его нет (как у en / uk), правила без ИИ и имена — те же
  const from = input.recipe.lang ?? "ru";
  const own = (input.lang === "ko" || input.lang === "kk") && from === "ru";
  const t = await translateChapter(
    ai,
    {
      lang: input.lang,
      from,
      block: "traditions",
      chapter: { paragraphs: paragraphs.map((text) => ({ text, ladder: false, stories: [] })), captions: [], epigraph: "", subtitle: "" },
      names: input.lang === "ko" || input.lang === "kk" ? input.names : [],
      required: input.lang === "ko" || input.lang === "kk" ? input.required : [],
    },
    runOpts,
  );
  const parts = t.text.split(/\n{2,}/).map(oneLine).filter(Boolean);
  if (!t.ok) return none(`перевод не прошёл проверки: ${t.flags.filter((f) => f.severity === "major").map((f) => f.detail).join("; ") || "без причины"}`);
  const tr = build(parts);
  if (!tr) return none(`перевод другой формы: абзацев ${parts.length} вместо ${paragraphs.length} или продуктов не столько же`);
  // имена по словарю семьи (#529): имя с расхождением — рецепт без перевода
  if (t.nameErrors.length) return none(`имя не по словарю семьи: ${t.nameErrors.map((e) => `«${e.ru}» (${e.ko})`).join(", ")}`);
  // Л9a (#1432): рецепт из истории на языке рассказа (kk → ru, kk → en, en → ko…) — обратный перевод на язык оригинала
  // через правила пар Л6b (translatePair, как у историй) и сверка кодом с оригиналом: те же абзацы, столько же продуктов,
  // те же числа (годы, граммы, стаканы). Промпт back_translate сверяет с русским — для таких пар он не годится.
  if (from !== "ru") {
    const reason = await backByPair(ai, input.lang, from as BookLang, paragraphs, parts, build, runOpts);
    return reason ? none(`обратный перевод: ${reason}`) : { tr, reason: null, models: {} };
  }
  // Л4b: ru → en / uk — без обратного перевода (backWanted), как раньше
  if (!own || (input.lang !== "ko" && input.lang !== "kk")) return { tr, reason: null, models: {} };
  // обратный перевод другой моделью (#494)
  const back = await backTranslateChapter(ai, { id: `recipe:${input.recipe.storyId}`, lang: input.lang, textRu: paragraphs.join("\n\n"), text: parts.join("\n\n") }, { ...runOpts, ...(avoidModels?.length ? { avoidModels } : {}) });
  if (back.meaning !== null && back.meaning <= BACK_MEANING_REVIEW) return none(`обратный перевод: смысл ${back.meaning} из 5`, { back: back.model });
  if (back.major.length) return none(`обратный перевод: ${back.major.map((f) => f.issue).join("; ")}`, { back: back.model });
  return { tr, reason: null, models: { back: back.model } };
}

const NUMBER = /\d+(?:[.,]\d+)?/g;
const numbersOf = (texts: readonly string[]) => texts.flatMap((t) => (t.match(NUMBER) ?? []).map((n) => n.replace(",", "."))).sort();

/**
 * Л9a (#1432): обратный перевод рецепта не с русского — перевод назад (to → from) общим путём пар Л6b и сверка без ИИ:
 * абзацев столько же, продуктов столько же (build), все числа оригинала на месте. Расхождение — причина (рецепт без перевода);
 * всё сошлось — null.
 */
async function backByPair(
  ai: Ai,
  to: BookLang,
  from: BookLang,
  paragraphs: readonly string[],
  parts: readonly string[],
  build: (parts: readonly string[]) => RecipeTr | null,
  opts: RunOpts | undefined,
): Promise<string | null> {
  const t = await translatePair((input) => ai.run("translate", input, opts), to, from, { text: parts.join("\n\n"), title: "", quote: "" }, { names: [], required: [] });
  const back = t.out.text_ko.split(/\n{2,}/).map(oneLine).filter(Boolean);
  if (back.length !== paragraphs.length) return `абзацев ${back.length} вместо ${paragraphs.length}`;
  if (!build(back)) return "продуктов не столько же, сколько в оригинале";
  const want = numbersOf(paragraphs);
  const got = numbersOf(back);
  const lost = want.filter((n, i) => want.indexOf(n) === i && want.filter((x) => x === n).length > got.filter((x) => x === n).length);
  return lost.length ? `числа оригинала потерялись: ${lost.slice(0, 6).join(", ")}` : null;
}
