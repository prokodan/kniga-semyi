// #1064: /admin/families на слабом телефоне — замер при CPU ×4 (CDP Emulation.setCPUThrottlingRate, только Chromium: проект admin-perf,
// Pixel 7). В #871 флаги семьи спрятали в закрытый блок (кнопок на раскладке 603 → 0; app/admin/families/_ui/perf.test.ts меряет
// размер разметки без браузера). Здесь — то, что видит человек: открытие страницы на 65+ семьях и нажатие флага (серверное действие
// перерисовывает всю страницу). Порог из issue: нажатие флага при ×4 > 3 с — повод для пагинации / ленивой подгрузки блока флагов.
// Результат первого замера в CI (до правки): 13 700 узлов DOM, медиана нажатия 9,7 с при ×4 → по пути из issue на странице теперь
// первые 30 карточек + закреплённые (демо, открытые, семья из ?lab=), остальные — «Показать ещё / все» (app/admin/families/page.tsx).
// Нажатие меряем 6 раз (включить / выключить × 3) и сравниваем МЕДИАНУ с порогом: один случайный провал раннера не краснит прогон,
// а систематическая медлительность — краснит. Открытие страницы — в отчёт и в потолок «не зависла» (30 с), не в порог.
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { adminLogin } from "./support";

const FAMILIES = 66; // + демо-фикстуры и семьи других спеков в базе: 65+ карточек, как у чата Q
const PAGE = 30; // FAMILIES_PAGE в app/admin/families/_lib/families.ts
const PINNED_SLACK = 8; // демо и открытые семьи показываются сверх страницы
const CPU_RATE = 4;
/** Порог из issue #1064, мс. Выше — пагинация / фильтр карточек / подгрузка блока флагов по запросу. */
const FLAG_CLICK_BUDGET_MS = 3_000;
const OPEN_CEILING_MS = 30_000;
const NAME = "Perf1064";

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;

test.skip(({ browserName }) => browserName !== "chromium", "CDP-замедление CPU есть только в Chromium");

test(`#1064: /admin/families на ${FAMILIES}+ семьях при CPU ×${CPU_RATE} — нажатие флага не дольше ${FLAG_CLICK_BUDGET_MS / 1000} с (медиана)`, async ({ page }) => {
  test.setTimeout(240_000);
  const ids: string[] = [];
  // семьи — через API, как их создаёт человек (токены и шифрование — как в проде); пачками, чтобы не ждать по одной
  for (let i = 0; i < FAMILIES; i += 11) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(11, FAMILIES - i) }, async (_, k) => {
        const res = await page.request.post("/api/families", { multipart: { name: `${NAME} ${i + k}`, storytellerName: "Рассказчик Замера" } });
        expect(res.status()).toBe(201);
        return ((await res.json()) as { familyId: string }).familyId;
      }),
    );
    ids.push(...batch);
  }

  try {
    await adminLogin(page, "/admin");
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_RATE });

    const t0 = Date.now();
    await page.goto("/admin/families?source=family", { waitUntil: "load" });
    await expect(page.locator("[data-family]").first()).toBeAttached({ timeout: OPEN_CEILING_MS });
    const openMs = Date.now() - t0;

    // страница не разрастается: первые карточки + закреплённые; остальные — за «Показать ещё» (#1064)
    const shown = await page.locator("[data-family]").count();
    expect(shown, "карточек сразу на странице").toBeLessThanOrEqual(PAGE + PINNED_SLACK);
    await expect(page.locator("[data-more]")).toContainText("Показано");

    const target = (await page.locator("[data-family]").first().getAttribute("data-family"))!; // новейшая семья — одна из созданных тестом
    expect(ids).toContain(target);
    const card = page.locator(`[data-family="${target}"]`);
    await card.locator("[data-labs] > summary").click();
    const short = target.slice(0, 8);
    const times: number[] = [];
    for (let round = 0; round < 3; round++) {
      for (const [button, done] of [
        ["third_lang — включить семье", `third_lang: включён семье ${short}`],
        ["✓ third_lang — выключить семье", `third_lang: выключен семье ${short}`],
      ] as const) {
        const started = Date.now();
        await card.getByRole("button", { name: button }).click();
        await expect(page.getByText(done)).toBeVisible({ timeout: 60_000 });
        times.push(Date.now() - started);
      }
    }

    const med = median(times);
    const nodes = await page.evaluate(() => document.getElementsByTagName("*").length);
    test.info().annotations.push({ type: "perf", description: `CPU ×${CPU_RATE}: открытие ${openMs} мс, нажатие флага — медиана ${med} мс (${times.join(", ")}), узлов DOM ${nodes}, карточек на странице ${shown}` });
    console.log(`[#1064] CPU ×${CPU_RATE}: открытие ${openMs} мс; нажатие флага: медиана ${med} мс из [${times.join(", ")}]; узлов DOM ${nodes}`);

    expect(openMs, "страница открывается").toBeLessThan(OPEN_CEILING_MS);
    expect(med, `нажатие флага при CPU ×${CPU_RATE} (мс): ${times.join(", ")} — выше порога нужна пагинация / ленивые флаги (#1064)`).toBeLessThanOrEqual(FLAG_CLICK_BUDGET_MS);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  } finally {
    // убрать за собой (лучшее усилие: связанные строки могут держать семью — тогда остаётся, как у других спеков)
    try {
      const d = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
      await d.from("families").delete().in("id", ids);
    } catch {
      /* ничего */
    }
  }
});
