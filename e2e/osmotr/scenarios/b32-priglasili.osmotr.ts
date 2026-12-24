// Б3-2, область 9: кабинет книги — соавторы, права, ссылка, возврат, архив, передача, удаление, письма.
import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { emailHmac } from "../../../lib/auth/core";
import { E2E_ENV } from "../../support";
import { admin, akk, davno, db, glava, type Kniga, must, oplacheno, peredat, poPromokodu, rows, uchastnik, ushlo, vladelec, zadanie } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const proshlo = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const DEN = 24 * 60;
const kabinet = (page: Page, id: string) => page.goto(`/account/books/${id}`);
const pozvat = async (page: Page, mail: string, role: "editor" | "viewer") => {
  await page.getByTestId("invite-email").fill(mail);
  await page.getByTestId("invites-list").or(page.getByTestId("invite-send")).first().scrollIntoViewIfNeeded();
  const r = page.locator(`input[name="role"][value="${role}"]`);
  if (await r.count()) await r.first().check({ force: true });
  else await page.locator('select[name="role"]').selectOption(role);
  await page.getByTestId("invite-send").click();
};
const kodPriglasheniya = async (osm: Osm, page: Page) => {
  await expect(page.getByTestId("dev-invite-code")).toBeVisible();
  const c = ((await page.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
  osm.secret(c);
  return c;
};
const prinyat = async (p: Page, code: string) => {
  await p.goto("/account/invite");
  await p.getByTestId("invite-code").fill(code);
  await p.getByTestId("invite-accept").click();
};
/** Заказ «живыми деньгами»: у показной оплаты нет возврата и чека. */
const zakaz = (id: string, o: Record<string, unknown> = {}) =>
  must(
    "заказ",
    db().from("orders").insert({
      family_id: id,
      mode: "live",
      status: "paid",
      items: [{ sku: "book.digital.standard", title: "Книга «Стандарт»", qty: 1, unitKzt: 14900, totalKzt: 14900 }],
      amount_kzt: 14900,
      price_version: "e2e",
      provider: "halyk",
      idempotency_key: `osm-b32-${randomUUID()}`,
      paid_at: new Date().toISOString(),
      ...o,
    }),
  );
/** Подтвердить «это вы» кодом из письма прямо в кабинете книги. */
const podtverdit = async (osm: Osm, page: Page, email: string) => {
  await expect(page.getByTestId("cabinet-reauth")).toBeVisible();
  await page.getByTestId("cabinet-reauth").getByTestId("auth-email").fill(email); // почту просят ввести заново
  await page.getByTestId("cabinet-reauth").getByTestId("auth-send").click();
  await osm.code(page);
  await expect(page.getByTestId("cabinet-reauth")).toHaveCount(0);
};


// Проверка находки: приняли приглашение / вышли из книги — что показывает кабинет сразу, после перехода и после обновления.
osmotr("Принял приглашение и вышел: что в «Моих книгах»", { role: "соавтор", timeoutMin: 8 }, async ({ page, osm }) => {
  const vl = await osm.person();
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "принял", narrator: "Анна", page: vl }), { shot: false });
  const m = osm.email("soavtor");
  await kabinet(vl, b.id);
  await pozvat(vl, m, "editor");
  await expect(vl.getByTestId("invite-ok")).toBeVisible();
  const k = await kodPriglasheniya(osm, vl);
  await osm.login(m, page);
  const chleny = async () => (await rows<{ role: string }>("участники", db().from("family_members").select("role").eq("family_id", b.id))).map((x) => x.role).join(",");
  const vid = async (what: string) => {
    await page.waitForTimeout(1500);
    osm.note(`${what}: книг ${await page.getByTestId("account-book").count()}, сообщение «вы в книге» ${await page.getByTestId("account-joined").count()}, в базе ${await chleny()}`);
  };
  await osm.step("9-25 Принял приглашение: экран сразу", async () => {
    await prinyat(page, k);
    await expect(page).toHaveURL(/\/account\?joined=/);
    await vid("сразу");
  });
  await osm.step("9-25 «Мои книги» новым заходом", async () => {
    const r = await page.goto("/account");
    osm.note(`ответ ${r?.status()}, cache-control ${r?.headers()["cache-control"]}, книга в HTML: ${(await r!.text()).includes(b.id)}`);
    await vid("новый заход");
  });
  await osm.step("9-25 «Мои книги» после обновления", async () => {
    await page.reload();
    await vid("обновили");
    await expect(page.getByTestId("account-book")).toHaveCount(1);
  });
  await osm.step("9-28 «Выйти из книги»: экран сразу", async () => {
    await page.getByTestId("account-book-settings").click();
    await page.getByTestId("member-remove").click();
    await expect(page).toHaveURL(/\/account$/);
    await vid("сразу");
  });
  await osm.step("9-28 Нажал «Открыть книгу», которой уже нет", async () => {
    const o = page.getByTestId("account-book-open");
    osm.note(`кнопок «Открыть книгу»: ${await o.count()}`);
    if (await o.count()) await o.first().click();
    await page.waitForTimeout(1500);
  });
  await osm.step("9-28 «Мои книги» после обновления", async () => {
    await page.goto("/account");
    await vid("обновили");
    await expect(page.getByTestId("account-book")).toHaveCount(0);
  });
});
