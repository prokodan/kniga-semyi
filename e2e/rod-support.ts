// Р5в, Р5г (флаг rod_v1): общее для e2e «Рода» — вымышленные семьи, каждая со своим аккаунтом, и приглашение от книги к книге.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { TreeSource } from "@/lib/tree/build";
import { familyIdByToken, skipWelcome } from "./support";

export const VIEW = { width: 390, height: 844 };

export function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}
export const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
};

/** Снимок целиком; без горизонтальной прокрутки, кнопки и ссылки экрана — не ниже 48 px. */
export const shots = (dir: string) => async (page: Page, name: string) => {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `e2e-screens/${dir}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button, main a, main select, main label:has(input[type=checkbox])")]
      .map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 30), r: b.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 47.5)
      .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
  );
  expect.soft(small, `${name}: кнопки и ссылки ниже 48 px`).toEqual([]);
};

/** Люди готовой вымышленной книги — в базу, со своими id: у телефонов iPhone и Android база одна. mark — метка в полях, которых родне не отдаём. */
export async function fill(family: string, src: TreeSource, mark: string | null = null): Promise<(name: string) => string> {
  const d = db();
  const own = new Map(src.entities.map((e) => [e.id, crypto.randomUUID() as string]));
  const st = src.storytellers[0]!;
  await must("прежние люди", d.from("family_entities").delete().eq("family_id", family));
  await must(
    "люди",
    d.from("family_entities").insert(
      src.entities.map((e) => ({ id: own.get(e.id), family_id: family, kind: "person", name_ru: e.name_ru, story_ids: [], source: "family", birth_year: e.birth_year, death_year: e.death_year, gender: e.gender, description: mark, birth_place: mark })),
    ),
  );
  await must("связи", d.from("family_relations").insert(src.relations.map((r) => ({ family_id: family, from_entity_id: own.get(r.from_entity_id), to_entity_id: own.get(r.to_entity_id), kind: r.kind, source: "family" }))));
  await must("рассказчик на древе", d.from("storytellers").update({ entity_id: own.get(st.entity_id!), birth_year: st.birth_year, gender: st.gender }).eq("family_id", family));
  return (name) => own.get(src.entities.find((e) => e.name_ru === name)!.id)!;
}

export const code = async (page: Page) => {
  await expect(page.getByTestId("dev-code")).toBeVisible();
  const c = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(c);
  await page.getByTestId("auth-verify").click();
};
export const newEmail = () => `rod-${crypto.randomUUID().slice(0, 12)}@e2e.test`;

/** Форма старта: книга с почтой и код с экрана (адаптер dev). Куда вести дальше, решает /start. */
export async function createBook(page: Page, title: string, narrator: string, email: string) {
  await page.getByLabel("Имя, как зовут в семье").fill(narrator);
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(email);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  await code(page);
}

export interface Host {
  email: string;
  id: string;
  token: string;
  person: (name: string) => string;
}
/** Семья заводит книгу и вписывает в неё готовых людей. */
export async function family(page: Page, title: string, src: TreeSource, mark: string | null = null): Promise<Host> {
  const email = newEmail();
  await page.goto("/start?country=KZ");
  await createBook(page, title, src.storytellers[0]!.name, email);
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  const token = new URL(page.url()).pathname.split("/").pop()!;
  await skipWelcome(page, token);
  const id = await familyIdByToken(token);
  return { email, id, token, person: await fill(id, src, mark) };
}

/** Другая семья — другой браузер: ничего общего с первой. */
export async function other(browser: Browser, ip: string): Promise<Page> {
  const ctx = await browser.newContext({ viewport: VIEW, locale: "ru-RU", baseURL: test.info().project.use.baseURL, extraHTTPHeaders: { "x-forwarded-for": ip } });
  return ctx.newPage();
}

/** Три шага приглашения. Возвращает адрес ссылки. */
export async function invite(page: Page, h: Host, through: string, shot?: (page: Page, name: string) => Promise<void>): Promise<string> {
  await page.goto("/account/rod");
  await page.getByTestId("rod-new").click();
  await expect(page.getByTestId("rod-step-1")).toBeVisible();
  await page.getByTestId("rod-person").selectOption(h.person(through));
  await shot?.(page, "02-step-1");
  await page.getByTestId("rod-next").click();
  await expect(page.getByTestId("rod-step-2")).toBeVisible();
  await expect(page.getByTestId("rod-warning")).toBeVisible();
  if (shot) {
    // без «Понимаю» дальше не пускает
    await page.getByTestId("rod-get").click();
    await expect(page.getByTestId("rod-step-2")).toBeVisible();
    await shot(page, "03-step-2");
  }
  await page.getByTestId("rod-ok").check();
  await page.getByTestId("rod-get").click();
  await expect(page.getByTestId("rod-step-3")).toBeVisible();
  await shot?.(page, "04-step-3");
  expect(page.url(), "токена ссылки в адресе кабинета нет").not.toMatch(/[0-9a-f]{64}/);
  return page.getByTestId("rod-link").inputValue();
}
