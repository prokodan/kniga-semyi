// #1243: кабинет центра — имя волонтёра, набранное до гидрации (медленный планшет), включает «Добавить». Приём — общий хук
// components/ui/useEarlyFields; остальные формы — early-input-forms.family.spec. Ничего не отправляем.
// Имя *.center.spec.ts — проект iphone (WebKit): кабинет центра на телефоне.
import { expect, test } from "@playwright/test";
import { centerLogin, typedEarly } from "./support";

test("кабинет центра: имя волонтёра, набранное до гидрации, включает «Добавить»", async ({ page }) => {
  await centerLogin(page, "/center/volunteers"); // вход (cookie) — до того, как задержим скрипты
  const name = page.getByPlaceholder("Имя и фамилия");
  const add = page.getByRole("button", { name: "Добавить", exact: true });
  await typedEarly(page, "/center/volunteers", add, async () => {
    await name.fill("Ранний Ввод");
  });
  await expect(name).toHaveValue("Ранний Ввод");
});
