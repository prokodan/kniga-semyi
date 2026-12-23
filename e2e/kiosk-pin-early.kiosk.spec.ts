// PIN, набранный до гидрации (медленный планшет; поле с autoFocus — печатать можно сразу): React 19 оставляет цифры в поле,
// но onChange не зовёт — кнопка «Войти» оставалась выключенной (плавающий вход в kiosk-archive-v2). Киоск и кабинет центра.
import { expect, test } from "@playwright/test";
import { E2E_ENV, holdScripts } from "./support";

const FORMS = [
  { name: "киоск", path: "/kiosk", label: "PIN волонтёра", pin: E2E_ENV.KIOSK_PIN },
  { name: "кабинет центра", path: "/center", label: "PIN центра", pin: E2E_ENV.CENTER_PIN },
] as const;

for (const form of FORMS) {
  test(`${form.name}: PIN, набранный до гидрации, включает «Войти»`, async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto(form.path, { waitUntil: "commit" });
    // Ц2: в кабинете PIN — под свёрнутой строкой; раскрывается и без скриптов (<details>)
    if (form.path === "/center") await page.getByTestId("center-pin-open").click();
    const field = page.getByLabel(form.label);
    const enter = page.getByRole("button", { name: "Войти", exact: true });
    await field.fill(form.pin);
    await expect(enter).toBeDisabled(); // JS задержан — это серверная разметка
    release();
    await expect(enter).toBeEnabled();
    await expect(field).toHaveValue(form.pin);
    await enter.click();
    await expect(field).toBeHidden();
  });
}
