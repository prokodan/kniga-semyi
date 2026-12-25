// Ф0, «как в проде» (FLAGS_ON=none): прежняя главная, прежние экраны входа в кабинет и киоск — тоже без названия центра; внутри — с ним.
import { test } from "@playwright/test";
import { insideKeepsTheName, oldLinksWork, publicPagesAreClean } from "./public-names";

test.use({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.91" } });

test("посторонний нигде не видит названия центра: все языки", async ({ request }) => {
  test.setTimeout(420_000); // 47 страниц × 6 языков
  await publicPagesAreClean(request);
});

test("внутри центра название на месте, старые ссылки работают", async ({ page, request }) => {
  await insideKeepsTheName(page);
  await oldLinksWork(request);
});
