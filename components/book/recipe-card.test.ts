// #1962: на тёмном экране записи карточка рецепта светлая — текст в ней свой, тёмный, а не унаследованный светлый.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { RecipeCard } from "./RecipeCard";

it("ремонт 1Б: светлая карточка рецепта сама задаёт тёмный цвет текста", () => {
  const html = renderToStaticMarkup(createElement(RecipeCard, { recipe: { dish: "Хлеб", cook: null, ingredients: ["мука"], steps: ["Замесить"] } as never }));
  const root = html.match(/data-testid="recipe-card"[^>]*class="([^"]*)"/)?.[1]?.split(" ") ?? [];
  expect(root).toContain("bg-paper-deep");
  expect(root).toContain("text-ink");
});
