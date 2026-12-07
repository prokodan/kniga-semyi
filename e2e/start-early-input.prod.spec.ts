// #819: /start прода — набранное до гидрации не стирается первым ререндером. Чат 2A (07.12): «как в проде» — v2+: форма
// /start прода (раскладка без start_v2) с галочкой согласия (consent_v2) — она и ререндерит форму после гидрации.
import { test } from "@playwright/test";
import { typedBeforeHydration } from "./start-early-input";

test("/start прода (v2+): имя, название и год, набранные до гидрации, остаются; с галочкой согласия книга создаётся с ними", async ({ page }) => {
  await typedBeforeHydration(page, {
    book: `Книга E2E до гидрации v2+ ${Date.now().toString(36)}`,
    storyteller: "Дедушка Пётр",
    consent: true,
  });
});
