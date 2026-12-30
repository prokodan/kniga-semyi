// П1 (#2064): сайт «как в проде» (FLAGS_ON=none, флаги kin_one_screen и narrator_link выключены) — на странице книги одна ссылка, как раньше.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { alwaysOnFlags } from "./env";

test("narrator_link выключен: одна ссылка «Отправить семье»", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
  await page.goto(`/f/${FIXTURE_FAMILY.access_token}`);
  await expect(page.getByRole("button", { name: "Отправить семье" })).toBeVisible();
  await expect(page.getByTestId("share-two")).toHaveCount(0);
});
