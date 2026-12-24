// Ц2 (флаг centers_v1): общее для сценариев центров. Центры, почты и названия — выдуманные, свои на каждый прогон и проект.
// Центр и первый сотрудник заводятся прямо в локальной базе e2e: заявка центра (Ц3) и приглашение (этот же спек) — отдельные пути.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { emailHmac } from "../lib/auth/core";
import { E2E_ENV } from "./support";

export const CENTERS_ON = E2E_ENV.FLAGS_ON.split(",").includes("centers_v1");

export function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

export async function must<T>(what: string, p: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(`e2e: ${what}: ${error.message}`);
  return data as T;
}

/** Работающий центр с выдуманным именем; id — свой на прогон. */
export async function newCenter(name: string): Promise<string> {
  const id = `e${test.info().project.name.replace(/[^a-z]/g, "")}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await must("центр", db().from("orgs").insert({ id, name, country: "KZ", city: "Алматы", status: "active", active_at: new Date().toISOString() }));
  return id;
}

/** Сделать почту сотрудником центра. Аккаунт уже есть: человек хотя бы раз вошёл. */
export async function addMember(org: string, email: string, role: "manager" | "staff") {
  const [me] = await must<{ id: string }[]>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, email)));
  await must("сотрудник", db().from("org_members").insert({ org_id: org, account_id: me!.id, role }));
}

/** Почта и код из подсказки тестового сайта; форма уже на экране. */
export async function enterByEmail(page: Page, email: string) {
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-send").click();
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  await page.getByTestId("auth-code").fill(((await hint.locator("strong").textContent()) ?? "").trim());
  await page.getByTestId("auth-verify").click();
}

/** Телефон и планшет: ничего не вылезает вбок, кнопки не ниже 48 px; снимки — в e2e-screens/centers/. */
export async function tidy(page: Page, name: string) {
  const phone = page.viewportSize()!;
  for (const size of [{ width: 820, height: 1180 }, phone]) {
    await page.setViewportSize(size);
    await check(page, name, size.width);
  }
}

async function check(page: Page, name: string, width: number) {
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.screenshot({ path: `e2e-screens/centers/${width}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  const issues = await page.evaluate(() => {
    const out: string[] = [];
    const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    if (sw > window.innerWidth + 0.5) out.push(`прокрутка вбок: ${sw} > ${window.innerWidth}`);
    for (const el of document.querySelectorAll<HTMLElement>("main button, main a[class*=rounded-button], nav a, summary")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.height < 47.5) out.push(`ниже 48 px: «${el.innerText.trim().slice(0, 30)}» — ${Math.round(r.height)} px`);
    }
    return out;
  });
  expect.soft(issues, `${width} · ${name}`).toEqual([]);
}
