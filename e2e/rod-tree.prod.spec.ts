// Р5г: сайт «как в проде» (FLAGS_ON=none, флаг rod_v1 выключен) — экранов древа Рода нет даже по прямому адресу, а на древе книги нет
// ни слоя «Род», ни кнопок карточки: ?layer=rod отдаёт обычное древо.
import { expect, test } from "@playwright/test";
import { alwaysOnFlags } from "./env";
import { skipWelcome } from "./support";

test("rod_v1 выключен: управление, якорь, подтверждение и «Добавить книгу» — 404; древо как раньше", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
  const id = "00000000-0000-4000-8000-000000000001";
  for (const path of [`/account/rod/manage?book=${id}&rod=${id}`, `/account/rod/manage?book=${id}&rod=${id}&do=leave`, `/account/rod/anchor?book=${id}&rod=${id}`, `/account/rod/confirm?book=${id}&guest=${id}`, `/account/rod/add?book=${id}&rod=${id}&add=${id}`]) {
    expect((await page.goto(path))!.status(), path).toBe(404);
  }

  const res = await page.request.post("/api/families", { multipart: { name: `Книга E2E Р5г прод ${Date.now().toString(36)}`, storytellerName: "Анна" } });
  expect(res.status()).toBe(201);
  const { token } = (await res.json()) as { token: string };
  await skipWelcome(page, token);
  for (const query of ["", `?layer=rod&rod=${id}&open=all&hint=${id}`]) {
    await page.goto(`/f/${token}/tree${query}`);
    await expect(page.getByRole("heading", { name: /Древо семьи/ })).toBeVisible();
    expect(await page.content()).not.toMatch(/layer-rod|data-testid="rod-/);
  }
});
