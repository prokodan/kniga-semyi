// #819: /start v1 (как в проде, без флагов) — набранное до гидрации не стирается первым ререндером.
import { test } from "@playwright/test";
import { typedBeforeHydration } from "./start-early-input";

test("/start v1: имя, название и год, набранные до гидрации, остаются; книга создаётся с ними", async ({ page }) => {
  await typedBeforeHydration(page, {
    book: `Книга E2E до гидрации v1 ${Date.now().toString(36)}`,
    storyteller: "Дедушка Пётр",
    consent: false,
  });
});
