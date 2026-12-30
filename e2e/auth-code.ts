// П1 (#2064, флаг steps_forward): код из письма с экрана входа. С флагом форма проверяет новый код сама после шестой цифры
// (data-auto на поле) — кнопку не жмём; без флага и для того же самого кода ещё раз — нажимаем «Войти».
import type { Page } from "@playwright/test";

export async function enterCode(page: Page, code: string) {
  const input = page.getByTestId("auth-code");
  const auto = (await input.getAttribute("data-auto")) !== null && (await input.inputValue()) !== code;
  await input.fill(code);
  if (!auto) await page.getByTestId("auth-verify").click();
}
