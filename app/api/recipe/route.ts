// Д8b (#1263, флаг family_recipe_v2): блок «Рецепт семьи» — состояние и действия экрана /record/<токен>/recipe.
// Ответ — голос, как в интервью: экран грузит запись (/api/upload-url → /api/stories с questionId = recipe-<n>-<пункт>),
// потом зовёт POST { action: "answered", storyId }: расшифровки ещё нет — { pending: true } (экран спросит ещё раз);
// есть — следующий вопрос, уточнение или конец рецепта. Рецепт закрыт — шаг ИИ recipe_extract раскладывает его в карточку
// (lib/interview/recipe-server.ts, проверки кодом). Права — ссылка семьи с действием record (lib/authz).
// GET — состояние; POST — start (начать рецепт n) · skip (пропустить вопрос) · answered (ответ записан).
import { z } from "zod";
import { RECIPE_ITEMS, RECIPE_PHRASES } from "@/content/questions/recipe";
import { AccessError, findStoryteller } from "@/lib/db/access";
import { recipeLangs, recipeState, skipRecipeItem, startRecipe, transcriptPending, voiceRecipes } from "@/lib/interview/recipe-server";
import type { RecipeFlowState } from "@/lib/interview/recipe";
import { flagFor } from "@/lib/source-flag";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../_family/http";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), storytellerId: z.string().min(1), n: z.number().int().min(1).max(9) }),
  z.object({ action: z.literal("skip"), storytellerId: z.string().min(1), n: z.number().int().min(1).max(9), item: z.enum(RECIPE_ITEMS) }),
  z.object({ action: z.literal("answered"), storytellerId: z.string().min(1), storyId: z.string().min(1).max(80) }),
]);

type View = Awaited<ReturnType<typeof requireFamily>>;

async function gate(view: View) {
  if (!flagFor("family_recipe_v2", { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source })) {
    throw new AccessError("not_found", (await apiT())("api.recipe.off"));
  }
}

/** Рассказ по-русски (ответы разбираем кодом); только по-казахски — уточняем лишь совсем короткие ответы. */
const spokenRu = (st: { spoken_langs?: readonly string[] | null }) => !st.spoken_langs?.length || st.spoken_langs.includes("ru");

/** Ответ экрану: без текстов ответов (они только у рассказчика в голосе) — вопрос, номера, карточки закрытых рецептов. */
async function reply(view: View, st: ReturnType<typeof findStoryteller>, state: RecipeFlowState, o: { run?: boolean; bridge?: string } = {}) {
  const ru = spokenRu(st);
  const doneN = state.recipes.filter((r) => r.done && r.answered).map((r) => r.n);
  // Л3a (#1334, флаг book_any_lang): рассказ не по-русски — карточка на языке рассказа
  // П3 (#1474): карточка, сохранённая при флаге, видна и после его отката (keptLang); флаг решает только новую
  const langs = recipeLangs(st.spoken_langs, flagFor("book_any_lang", { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source }));
  const cards = doneN.length ? await voiceRecipes(view.family.id, view.stories, st.id, { run: Boolean(o.run), spokenRu: ru, ...langs }) : [];
  return ok({
    ask: state.ask,
    canMore: state.canMore,
    nextN: state.nextN,
    recipes: state.recipes.map((r) => ({ n: r.n, done: r.done, answered: r.answered, card: cards.find((c) => c.n === r.n) ?? null })),
    ...(o.bridge ? { bridge: o.bridge } : {}),
  });
}

export async function GET(req: Request) {
  try {
    const view = await requireFamily(familyToken(req, null), "record");
    await gate(view);
    const url = new URL(req.url);
    const st = findStoryteller(view, url.searchParams.get("storytellerId") ?? view.storyteller?.id ?? "");
    const state = await recipeState(view.family.id, view.stories, st.id, { spokenRu: spokenRu(st) });
    return reply(view, st, state);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "record");
    await gate(view);
    const body = Body.parse(raw ?? {});
    const st = findStoryteller(view, body.storytellerId);
    const o = { spokenRu: spokenRu(st) };
    if (body.action === "start") {
      const before = await recipeState(view.family.id, view.stories, st.id, o);
      // открытый рецепт уже есть — продолжаем его; новый — только следующий по счёту (не больше трёх)
      if (!before.ask && before.nextN === body.n && !(await startRecipe(view.family.id, st.id, body.n))) {
        throw new AccessError("bad_request", (await apiT())("api.recipe.startFailed"));
      }
      return reply(view, st, await recipeState(view.family.id, view.stories, st.id, o));
    }
    if (body.action === "skip") {
      await skipRecipeItem(view.family.id, st.id, body.n, body.item);
      const state = await recipeState(view.family.id, view.stories, st.id, o);
      return reply(view, st, state, { run: true, bridge: state.ask ? RECIPE_PHRASES.skip.ru : RECIPE_PHRASES.done.ru });
    }
    // answered: история должна быть ответом блока этого рассказчика
    const state = await recipeState(view.family.id, view.stories, st.id, o);
    const row = state.rows.find((r) => r.id === body.storyId);
    if (!row) throw new AccessError("bad_request", (await apiT())("api.recipe.notFound"));
    if (transcriptPending(state.rows, body.storyId)) return ok({ pending: true });
    const refusedNow = state.recipes.some((r) => r.items.some((i) => i.status === "refused" && i.storyIds.includes(body.storyId)));
    const bridge = refusedNow ? RECIPE_PHRASES.refused.ru : state.ask ? undefined : RECIPE_PHRASES.done.ru;
    return reply(view, st, state, { run: true, ...(bridge ? { bridge } : {}) });
  } catch (e) {
    return errorResponse(e);
  }
}
