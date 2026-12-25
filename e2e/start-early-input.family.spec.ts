// #819: /start v2 (все флаги) — набранное до гидрации не стирается и название не заменяется подсказкой. iPhone и Pixel.
import { test } from "@playwright/test";
import { laterBeforeHydration, typedBeforeHydration } from "./start-early-input";

test("/start v2: имя, название и год, набранные до гидрации, остаются; книга создаётся с ними", async ({ page }) => {
  await typedBeforeHydration(page, {
    book: `Книга E2E до гидрации ${test.info().project.name} ${Date.now().toString(36)}`,
    storyteller: "Бабушка Вера",
    consent: true,
    path: "/start?country=KZ",
  });
});

test("#2080: «Позже» под почтой, нажатое до гидрации, не теряется", async ({ page }) => {
  await laterBeforeHydration(page, "/start?country=KZ");
});
