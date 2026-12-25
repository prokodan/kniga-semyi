import { expect, type Page } from "@playwright/test";

/** «Дальше» после согласия на голос. П1 (флаг kin_one_screen): согласие и запись на одном экране, кнопки нет — нажимать нечего. */
export async function voiceNext(page: Page) {
  const next = page.getByTestId("voice-next");
  if (await next.count()) await next.click();
}

/** Без имени и согласия записать нельзя: шаг записи не открылся или (на одном экране) закрыт с объяснением. Возвращает текст отказа. */
export async function expectVoiceLocked(page: Page): Promise<string> {
  const locked = page.getByTestId("record-locked");
  if (await locked.count()) return locked.first().innerText();
  await expect(page.getByTestId("voice-record")).toHaveCount(0);
  await expect(page.getByRole("alert").first()).toBeVisible();
  return page.getByRole("alert").first().innerText();
}
