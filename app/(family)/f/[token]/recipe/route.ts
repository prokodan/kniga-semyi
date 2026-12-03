// #452 (флаг book_assembler + подфлаг family_recipe): POST /f/<токен>/recipe — перевести «Рецепт семьи» на языки книги.
// Страница семьи толкает эту ручку после ответа, если у рецепта ещё не пробовали перевод: своя функция со своим временем
// (перевод главы + обратный перевод — десятки секунд). Повтор безопасен: что уже пробовали, второй раз не переводится.
// Ответ — счётчики без текстов. Семья входит по токену; без флагов — 404.
import { getBookLevel } from "@/lib/book/build";
import { getFamilyByToken } from "@/lib/db/access";
import { translateFamilyRecipes } from "@/lib/decisions/recipes";
import { flag } from "@/lib/flags";
import { familyBookLangs } from "@/lib/pipeline/book-langs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const view = await getFamilyByToken(token);
  if (!view) return Response.json({ error: "not_found" }, { status: 404 });
  const { family } = view;
  const ctxFlag = { familyId: family.id, labs: family.labs };
  if (!flag("book_assembler", ctxFlag) || !flag("family_recipe", ctxFlag)) return Response.json({ error: "not_found" }, { status: 404 });
  const level = await getBookLevel(family.id);
  if (!level?.recipes.length) return Response.json({ done: 0, translated: 0, left: 0 });
  const run = await translateFamilyRecipes({ familyId: family.id, recipes: level.recipes, langs: familyBookLangs(family).slice(0, 2), deadline: Date.now() + 45_000 });
  if (run.notes.length) console.log(`[recipe] ${family.id.slice(0, 8)}: ${run.notes.join(" · ").slice(0, 400)}`);
  return Response.json({ done: run.done, translated: run.translated, left: run.left });
}
