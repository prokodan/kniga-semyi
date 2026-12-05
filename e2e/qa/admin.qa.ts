// ВРЕМЕННО (чат Q, финальная проверка 05.12) — ветка qa/final-shots, в main не сливается.
// П. 3: /admin/families на телефоне при 60+ семьях (#868 / #869): нажатие режима → вопрос «Режим меняется посреди
// интервью» → «Да, сменить» — замер, обычный CPU и CPU ×4 (Pixel, CDP); переключатели «Режим семьи по приглашению» и
// «Режим новых семей киоска» (возвращаем как было); киоск /kiosk и центр /center — вид, кнопки; своя 404.
import { randomBytes, randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { adminLogin } from "../support";
import { E2E_ENV } from "../env";
import { db, dump, newFacts, shot, smallTargets, step, timed, type Facts } from "./qa-lib";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Семья с одним рассказом (чтобы смена режима спрашивала подтверждение) + «шум» до 65 семей в базе. */
async function seedFamilies(project: string): Promise<{ book: string; total: number }> {
  const d = db();
  const book = `QA админка ${project} ${Date.now().toString(36)}`;
  const id = randomUUID();
  const teller = randomUUID();
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  await must("семья", d.from("families").insert({ id, name: book, access_token: randomBytes(32).toString("hex"), book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"] }));
  await must("рассказчик", d.from("storytellers").insert({ id: teller, family_id: id, name: "Ким Вера", gender: "f", birth_year: 1945, birth_place: "Уштобе", consent_at: new Date().toISOString() }));
  await must("рассказ", d.from("stories").insert({ family_id: id, storyteller_id: teller, block: "roots", question_id: "roots-01", transcript: "Я родилась в Уштобе.", text_ru: "Я родилась в Уштобе.", title: "Уштобе", quote: null, facts: [], status: "ready", duration_sec: 30 }));
  const { count } = await d.from("families").select("id", { count: "exact", head: true });
  const need = Math.max(0, 65 - (count ?? 0));
  if (need) await must("шум", d.from("families").insert(Array.from({ length: need }, (_, i) => ({ name: `QA шум ${project} ${i + 1}`, access_token: randomBytes(32).toString("hex") }))));
  const { count: total } = await d.from("families").select("id", { count: "exact", head: true });
  return { book, total: total ?? 0 };
}

let cdp: import("@playwright/test").CDPSession | null = null;
async function cpu(page: Page, rate: number) {
  if (test.info().project.name !== "pixel") return false;
  cdp ??= await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  return true;
}

test("админка на телефоне при 60+ семьях, киоск, центр, 404", async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const facts: Facts = newFacts(test.info(), { mode: "admin" });
  try {
    let book = "";
    await step(
      page,
      facts,
      "база: 65+ семей",
      async () => {
        const r = await seedFamilies(test.info().project.name);
        book = r.book;
        facts.families = r.total;
      },
      true,
    );

    const measures: Record<string, unknown>[] = [];
    for (const rate of [1, 4]) {
      await step(page, facts, `карточка семьи: режим → вопрос → «Да, сменить» (CPU ×${rate})`, async () => {
        if (rate > 1 && !(await cpu(page, rate))) return; // CPU ×4 — только Chromium
        await adminLogin(page, "/admin");
        const load = await timed(async () => {
          await page.goto("/admin/families?source=family", { timeout: 120_000 });
          await expect(page.locator("li[data-family]").first()).toBeVisible({ timeout: 60_000 });
        });
        const html = await page.evaluate(() => ({ bytes: document.documentElement.outerHTML.length, forms: document.forms.length, cards: document.querySelectorAll("li[data-family]").length }));
        const row = page.locator("li[data-family]").filter({ hasText: book });
        // ×1: v2 → новая v2+ ; ×4: новая v2+ → новая v2
        const [from, to] = rate === 1 ? ["v2", "новая v2+"] : ["новая v2+", "новая v2"];
        const btn = (l: string) => row.getByRole("group", { name: "Режим семьи" }).getByRole("button", { name: new RegExp(`^(✓ )?${esc(l)}$`) });
        if (rate === 1) {
          // у семьи есть рассказ — вопрос будет и для первого режима; подтверждаем, не меряем
          await btn(from).click();
          await row.getByRole("button", { name: `Да, сменить на «${from}»` }).click();
          await expect(page.getByText(new RegExp(`^Режим «${esc(from)}» — семье `))).toBeVisible({ timeout: 60_000 });
        }
        await row.scrollIntoViewIfNeeded();
        await shot(page, facts, `admin-card-x${rate}`);
        const ask = await timed(async () => {
          await btn(to).click();
          await expect(row.locator("[data-mode-confirm]")).toContainText("Режим меняется посреди интервью", { timeout: 30_000 });
        });
        await shot(page, facts, `admin-confirm-x${rate}`);
        const yes = await timed(async () => {
          await row.getByRole("button", { name: `Да, сменить на «${to}»` }).click();
          await expect(page.getByText(new RegExp(`^Режим «${esc(to)}» — семье `))).toBeVisible({ timeout: 30_000 });
        });
        await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", to === "новая v2" ? "v2new" : "v2plus");
        const flag = await timed(async () => {
          await row.getByRole("button", { name: /demo_flag/ }).first().click();
          await page.waitForURL(/[?&](ok|err)=/, { timeout: 30_000 });
        });
        measures.push({ cpu: rate, loadMs: load, ...html, askMs: ask, yesMs: yes, flagMs: flag, ok3s: ask <= 3000 && yes <= 3000 });
        if (ask > 3000 || yes > 3000) facts.problems.push(`CPU ×${rate}: режим ${ask} мс / «Да, сменить» ${yes} мс (> 3 с)`);
        if (rate > 1) await cpu(page, 1);
      });
    }
    facts.familyMode = measures;

    await step(page, facts, "«Режим семьи по приглашению» и «Режим новых семей киоска» на телефоне (и вернуть)", async () => {
      await cpu(page, 1); // замер переключателей — без замедления CPU
      await adminLogin(page, "/admin");
      await page.goto("/admin/families?source=family", { timeout: 120_000 });
      const inv = page.getByRole("region", { name: "Режим семьи по приглашению" });
      const before = await inv.getAttribute("data-invite-mode");
      const t: Record<string, number | string | null> = { inviteBefore: before };
      t.inviteSetMs = await timed(async () => {
        await inv.getByRole("button", { name: /^(✓ )?новая v2\+$/ }).click();
        await expect(page.getByText("Режим семьи по приглашению: «новая v2+»")).toBeVisible({ timeout: 30_000 });
      });
      await expect(page.getByRole("region", { name: "Режим семьи по приглашению" })).toHaveAttribute("data-invite-mode", "v2plus");
      await shot(page, facts, "admin-invite-mode");
      t.inviteResetMs = await timed(async () => {
        await page.getByRole("region", { name: "Режим семьи по приглашению" }).getByRole("button", { name: /Не выбран — как раньше/ }).click();
        await expect(page.getByText("Режим семьи по приглашению: не выбран")).toBeVisible({ timeout: 30_000 });
      });
      const kiosk = page.getByRole("group", { name: "Режим новых семей киоска" });
      t.kioskBefore = await kiosk.getAttribute("data-kiosk-mode");
      t.kioskSetMs = await timed(async () => {
        await kiosk.getByRole("button", { name: /^(✓ )?новая v2\+$/ }).click();
        await expect(page.getByText("Режим новых семей киоска: «новая v2+»")).toBeVisible({ timeout: 30_000 });
      });
      await page.getByRole("group", { name: "Режим новых семей киоска" }).scrollIntoViewIfNeeded();
      await shot(page, facts, "admin-kiosk-mode");
      t.kioskResetMs = await timed(async () => {
        await page.getByRole("group", { name: "Режим новых семей киоска" }).getByRole("button", { name: /^(✓ )?Не выбирать/ }).click();
        await expect(page.getByText("Режим новых семей киоска: как в окружении")).toBeVisible({ timeout: 30_000 });
      });
      facts.switches = t;
      for (const k of ["inviteSetMs", "kioskSetMs"]) if ((t[k] as number) > 3000) facts.problems.push(`${k} = ${t[k]} мс (> 3 с)`);
      facts.adminSmall = (await smallTargets(page, 48, "body")).slice(0, 15);
    });

    for (const size of [null, { width: 1024, height: 768 }] as const) {
      const tag = size ? "tablet" : "phone";
      await step(page, facts, `киоск /kiosk (${tag})`, async () => {
        if (size) await page.setViewportSize(size);
        await page.context().clearCookies(); // вход киоска с прошлого шага — снова экран PIN
        await page.goto("/kiosk", { timeout: 120_000 });
        await shot(page, facts, `kiosk-pin-${tag}`);
        facts[`kioskPinSmall_${tag}`] = await smallTargets(page, 64, "body");
        await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN, { timeout: 30_000 });
        await page.getByRole("button", { name: "Войти" }).click();
        await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible({ timeout: 60_000 });
        await shot(page, facts, `kiosk-queue-${tag}`);
        facts[`kioskQueueSmall_${tag}`] = await smallTargets(page, 64, "body");
        await page.getByRole("link", { name: "+ Новый старейшина" }).click();
        await expect(page.getByRole("heading", { name: "Новый старейшина" })).toBeVisible();
        await shot(page, facts, `kiosk-new-${tag}`, true);
        facts[`kioskNewSmall_${tag}`] = await smallTargets(page, 64, "body");
      });
      await step(page, facts, `центр /center (${tag})`, async () => {
        await adminLogin(page, "/center");
        await expect(page.getByText("Семей через киоск", { exact: true })).toBeVisible({ timeout: 60_000 });
        await shot(page, facts, `center-${tag}`, true);
        facts[`centerSmall_${tag}`] = await smallTargets(page, 48, "body");
        await page.goto("/center/families", { timeout: 120_000 });
        await shot(page, facts, `center-families-${tag}`);
      });
      if (size) await page.setViewportSize(test.info().project.use.viewport ?? { width: 390, height: 844 });
    }

    await step(page, facts, "404: глава семьи и чужой адрес", async () => {
      const { data } = await db().from("families").select("access_token").eq("name", book).single();
      const res = await page.goto(`/f/${data!.access_token}/chapter/nonexistent`);
      facts.notFoundStatus = res?.status();
      await expect(page.getByRole("heading", { name: "Такой страницы нет" })).toBeVisible();
      await expect(page.getByRole("link", { name: "К книге" })).toHaveAttribute("href", `/f/${data!.access_token}`);
      await shot(page, facts, "404-family");
      const res2 = await page.goto("/net-takoy-stranicy");
      facts.notFoundStatus2 = res2?.status();
      await expect(page.getByRole("heading", { name: "Такой страницы нет" })).toBeVisible();
      await expect(page.getByRole("link", { name: "К книге" })).toHaveCount(0);
      await shot(page, facts, "404-plain");
      facts.notFoundSmall = await smallTargets(page, 48, "body");
    });
  } finally {
    dump(facts);
  }
});
