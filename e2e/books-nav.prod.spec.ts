// Р2б: сайт «как в проде» (FLAGS_ON=none, флаг books_nav выключен) — книги открываются как раньше: ни полоски
// «Книга: …», ни вопроса «Сейчас записываем: …» даже после другой книги в той же вкладке.
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { spineFor } from "@/content/questions/spine";
import { DEFAULT_CULTURE_PACKS } from "@/lib/types";
import { alwaysOnFlags } from "./env";
import { familyIdByToken, skipWelcome } from "./support";

test("books_nav выключен: экраны книги и запись — как сейчас", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());

  const tokens: string[] = [];
  for (const who of ["Анна", "Борис"]) {
    const res = await page.request.post("/api/families", { multipart: { name: `Книга E2E Р2б прод ${who} ${Date.now().toString(36)}`, storytellerName: who, consent: "1" } }); // без согласия открывается /consent, а не книга
    expect(res.status()).toBe(201);
    const { token } = (await res.json()) as { token: string };
    await skipWelcome(page, token);
    tokens.push(token);
  }
  for (const token of tokens) {
    await page.goto(`/f/${token}`);
    await expect(page).toHaveURL(new RegExp(`/f/${token}$`)); // это страница книги, а не согласие
    await expect(page.getByRole("heading").first()).toBeVisible();
    await expect(page.getByTestId("book-bar")).toHaveCount(0);
  }
  await page.goto(`/record/${tokens[1]}`);
  await expect(page).toHaveURL(new RegExp(`/record/${tokens[1]}$`));
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.getByTestId("book-bar")).toHaveCount(0);
  await expect(page.getByTestId("record-ask")).toHaveCount(0);
});

test("#1709 books_nav выключен: на странице готовой книги «Кого запишем следующим?» не появляется", async ({ page }) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const res = await page.request.post("/api/families", { multipart: { name: `Книга E2E И6 прод ${Date.now().toString(36)}`, storytellerName: "Анна", consent: "1" } }); // без согласия /f ведёт на /consent
  expect(res.status()).toBe(201);
  const { token } = (await res.json()) as { token: string };
  await skipWelcome(page, token);
  const family_id = await familyIdByToken(token);
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const { data: teller, error } = await db.from("storytellers").select("id").eq("family_id", family_id).single();
  const { data: family, error: e2 } = await db.from("families").select("culture_packs").eq("id", family_id).single();
  expect(error ?? e2).toBeNull();
  const who = teller as { id: string };
  const text = "Родился я в Уштобе.";
  const story = await db.from("stories").insert({ family_id, storyteller_id: who.id, block: "roots", question_id: "roots-01", transcript: text, text_ru: text, title: "Уштобе", status: "ready", duration_sec: 30 });
  expect(story.error).toBeNull();
  const packs = (family as { culture_packs: string[] | null }).culture_packs;
  const ids = spineFor(packs?.length ? packs : DEFAULT_CULTURE_PACKS).filter((i) => i.level === "must" && !i.newQuestion).map((i) => i.questions[0]!);
  const session = await db.from("sessions").insert({ family_id, storyteller_id: who.id, state: { skipped_question_ids: ids } });
  expect(session.error).toBeNull();
  await page.goto(`/f/${token}`);
  await expect(page).toHaveURL(new RegExp(`/f/${token}$`));
  await expect(page.getByTestId("book-milestone")).toContainText("Книга записана"); // веха пройдена — и всё, как сейчас
  await page.waitForTimeout(500); // карточка появляется после загрузки скриптов
  await expect(page.getByTestId("next-book")).toHaveCount(0);
});
