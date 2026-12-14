// Почта, набранная на /login до гидрации (медленный телефон): React 19 оставляет адрес в поле, но onChange не зовёт —
// кнопка «Получить код» оставалась выключенной (плавающий account-security.family). iPhone и Pixel.
import { expect, test } from "@playwright/test";
import { holdScripts } from "./support";

test("/login: почта, набранная до гидрации, включает отправку кода", async ({ page }) => {
  const release = await holdScripts(page);
  await page.goto("/login", { waitUntil: "commit" });
  const email = page.getByTestId("auth-email");
  const send = page.getByTestId("auth-send");
  const address = `early-${test.info().project.name}-${Date.now().toString(36)}@e2e.test`;
  await email.fill(address);
  await expect(send).toBeDisabled(); // JS задержан — это серверная разметка
  release();
  await expect(send).toBeEnabled();
  await expect(email).toHaveValue(address);
});
