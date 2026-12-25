// 2А (#1910): печатную книгу продаём только с адресом — заполнить поля «Куда отправить книгу» вымышленным получателем.
import { expect, type Page } from "@playwright/test";

export const DELIVERY = { name: "Тестовый Получатель", phone: "+7 700 000 00 00", address: "Казахстан, Алматы, улица Примерная, 1, кв. 2" };

/** На экране цифровой книги полей нет — ничего не делает. */
export async function fillDelivery(page: Page) {
  if (!(await page.getByTestId("delivery").count())) return;
  for (const [k, v] of Object.entries(DELIVERY)) await page.getByTestId(`delivery-${k}`).fill(v);
  await expect(page.getByTestId("delivery-address")).toHaveValue(DELIVERY.address);
}
