// #452 (подфлаг family_recipe): карточка «Рецепт семьи» — блюдо, кто готовил, продукты и шаги словами рассказчика.
// Одна и та же на странице семьи (блок «Решения», U1 — страница «Решения») и на странице книги; в PDF — lib/book/pdf/document.tsx (RecipeBox).
// U1 (#770): общий компонент книжного модуля (components/book) — семья, центр, киоск; запросов к базе нет.
import { RECIPE_LABELS, RECIPE_TITLE, type FamilyRecipe, type RecipeTr } from "@/lib/book/level/recipe";
import type { BookLang } from "@/lib/types";

export function RecipeCard({ recipe, lang = "ru" }: { recipe: Pick<FamilyRecipe, "dish" | "cook" | "ingredients" | "steps"> | RecipeTr; lang?: BookLang }) {
  const L = RECIPE_LABELS[lang];
  return (
    <div data-testid="recipe-card" lang={lang} className="flex flex-col gap-2 rounded-card border-l-2 border-gold bg-paper-deep px-4 py-4 text-ink">
      <p className="text-sm tracking-widest text-seal uppercase">{RECIPE_TITLE[lang]}</p>
      {recipe.dish ? <h3 className="font-serif text-2xl leading-tight">{recipe.dish}</h3> : null}
      {recipe.cook ? (
        <p className="text-sm text-ink-soft">
          {L.cook}: {recipe.cook}
        </p>
      ) : null}
      <p className="text-elder">
        <b>{L.need}:</b> {recipe.ingredients.join(", ")}
      </p>
      <p className="font-semibold text-elder">{L.steps}</p>
      <ol className="flex list-decimal flex-col gap-2 pl-6 text-elder marker:font-semibold marker:text-seal">
        {recipe.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
      <p className="text-sm text-muted">{L.said}</p>
    </div>
  );
}
