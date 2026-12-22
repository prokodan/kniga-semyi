// #1064: /admin/families на слабом телефоне — замер при CPU ×4 (CDP Emulation.setCPUThrottlingRate, только Chromium: проект admin-perf,
// Pixel 7). В #871 флаги семьи спрятали в закрытый блок (кнопок на раскладке 603 → 0; app/admin/families/_ui/perf.test.ts меряет
// размер разметки без браузера). Здесь — то, что видит человек: открытие страницы на 65+ семьях и нажатие флага (серверное действие
// перерисовывает всю страницу). Порог из issue: нажатие флага при ×4 > 3 с — повод для пагинации / ленивой подгрузки блока флагов.
// Результат первого замера в CI (до правки): 13 700 узлов DOM, медиана нажатия 9,7 с при ×4 → по пути из issue на странице теперь
// первые 30 карточек + закреплённые (демо, открытые, семья из ?lab=), остальные — «Показать ещё / все» (app/admin/families/page.tsx).
// Нажатие меряем 6 раз (включить / выключить × 3) и сравниваем МЕДИАНУ с порогом: один случайный провал раннера не краснит прогон,
// а систематическая медлительность — краснит. Открытие страницы — в отчёт и в потолок «не зависла» (30 с), не в порог.
// Л9b (#1414): тест флакал на CI (медиана 3,6–4,9 с при пороге 3 с; повтор job — зелёный). Причина — в замер входило время
// сервера на общей ВМ раннера (серверное действие + база), а CPU ×4 замедляет только браузер: «слабый телефон» сервер не
// замедляет. Теперь: (1) прогрев — один круг (вкл / выкл) без замера: первое серверное действие собирается и греет кэши;
// (2) 8 замеров вместо 6 (медиана устойчивее); (3) порог 3 с — на ЧАСТЬ ТЕЛЕФОНА: от ответа серверного действия (тело
// пришло целиком) до сообщения на экране. Время сервера меряется на том же раннере в том же нажатии и из порога
// вычитается — это и есть «порог от базового замера на том же раннере», только база — у каждого нажатия своя. Смысл #1064
// сохранён: регрессия была в перерисовке 13 700 узлов DOM (9,7 с при ×4) — это клиентская часть, её порог ловит, как раньше.
// Полное время и время сервера — в отчёт; полное — ещё и в потолок «не зависло» (FLAG_CLICK_CEILING_MS).
// Второй прогон CI показал, что и часть телефона зависит от раннера (медиана 2,2 с и 2,9 с на одном коде): CPU ×4 — это ×4 от
// процессора ВМ, а он бывает разным. Поэтому (4) скорость раннера меряется в той же вкладке тем же ×4 — фиксированная работа JS
// (RUNNER_BENCH): раннер медленнее опорного — порог растёт пропорционально, но не больше чем вдвое (RUNNER_SLACK_MAX: регрессия
// #1064 — 9,7 с — ловится и на самом медленном раннере); быстрее — порог 3 с, не меньше. (5) Причина #1064 — размер страницы, и он
// от раннера не зависит: узлов DOM не больше DOM_NODES_MAX (сейчас ≈ 3 300, до правки — 13 700) — детерминированно.
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { adminLogin } from "./support";

const FAMILIES = 66; // + демо-фикстуры и семьи других спеков в базе: 65+ карточек, как у чата Q
const PAGE = 30; // FAMILIES_PAGE в app/admin/families/_lib/families.ts
const PINNED_SLACK = 8; // демо и открытые семьи показываются сверх страницы
const CPU_RATE = 4;
/** Порог из issue #1064, мс. Выше — пагинация / фильтр карточек / подгрузка блока флагов по запросу. */
const FLAG_CLICK_BUDGET_MS = 3_000;
/** Л9b (#1414): полное нажатие (с сервером) — только «не зависло»: сервер на общей ВМ раннера в порог телефона не входит. */
const FLAG_CLICK_CEILING_MS = 15_000;
/** Л9b (#1414): прогрев (круги вкл / выкл без замера) и замеры (круги × 2 нажатия) */
const WARMUP_ROUNDS = 1;
const ROUNDS = 4;
const OPEN_CEILING_MS = 30_000;
/** #1414: узлов DOM на странице — детерминированная часть #1064 (до правки 13 700, после ≈ 3 300) */
const DOM_NODES_MAX = 5_000;
/**
 * #1414: опорное время RUNNER_BENCH при CPU ×4, мс — замер CI 18.12 (PR #1442): бенч 77 мс, телефон — медиана 2,5 с при пороге 3 с.
 * На раннере медленнее опорного порог растёт пропорционально бенчу (не больше RUNNER_SLACK_MAX), быстрее — остаётся 3 с.
 */
const RUNNER_BENCH_REF_MS: number | null = 77;
/** #1414: поправка порога на медленный раннер — не больше чем вдвое */
const RUNNER_SLACK_MAX = 2;

/** #1414: фиксированная работа JS в странице (без DOM и сети) — сколько мс она идёт при текущем замедлении CPU; медиана 5 */
const RUNNER_BENCH = () => {
  const out: number[] = [];
  let x = 0;
  for (let k = 0; k < 5; k++) {
    const t = performance.now();
    for (let i = 1; i < 2_000_000; i++) x += Math.sqrt(i) % 7;
    out.push(performance.now() - t);
  }
  return x < 0 ? -1 : out.sort((a, b) => a - b)[2]!; // x — чтобы движок не выбросил цикл
};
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
        const res = await page.request.post("/api/families", { multipart: { region: "KZ", name: `${NAME} ${i + k}`, storytellerName: "Рассказчик Замера" } });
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
    const bench = Math.round(await page.evaluate(RUNNER_BENCH));
    const slack = RUNNER_BENCH_REF_MS ? Math.min(RUNNER_SLACK_MAX, Math.max(1, bench / RUNNER_BENCH_REF_MS)) : 1;
    const budget = Math.round(FLAG_CLICK_BUDGET_MS * slack);
    /**
     * Одно нажатие: полное время, время сервера (от нажатия до последнего байта ответа серверного действия — запрос POST с
     * заголовком Next-Action) и часть телефона (остальное: разбор ответа и перерисовка). Ответ не поймали — вся задержка
     * считается телефонной (строже, как до #1414).
     */
    const click = async (button: string, done: string) => {
      const started = Date.now();
      let serverEnd = 0;
      const answered = page
        .waitForResponse((r) => r.request().method() === "POST" && "next-action" in r.request().headers(), { timeout: 60_000 })
        .then(async (r) => {
          await r.finished();
          serverEnd = Date.now();
        })
        .catch(() => undefined);
      await card.getByRole("button", { name: button }).click();
      await expect(page.getByText(done)).toBeVisible({ timeout: 60_000 });
      const end = Date.now();
      await Promise.race([answered, new Promise((r) => setTimeout(r, 1_000))]);
      const server = serverEnd ? Math.min(serverEnd, end) - started : 0;
      return { total: end - started, server, phone: end - started - server };
    };
    const ROUND = [
      ["third_lang — включить семье", `third_lang: включён семье ${short}`],
      ["✓ third_lang — выключить семье", `third_lang: выключен семье ${short}`],
    ] as const;
    for (let round = 0; round < WARMUP_ROUNDS; round++) for (const [button, done] of ROUND) await click(button, done);
    const runs: { total: number; server: number; phone: number }[] = [];
    for (let round = 0; round < ROUNDS; round++) for (const [button, done] of ROUND) runs.push(await click(button, done));

    const phone = runs.map((r) => r.phone);
    const total = runs.map((r) => r.total);
    const server = runs.map((r) => r.server);
    const med = median(phone);
    const caught = runs.filter((r) => r.server > 0).length;
    const nodes = await page.evaluate(() => document.getElementsByTagName("*").length);
    const report = `CPU ×${CPU_RATE}: бенч раннера ${bench} мс (опора ${RUNNER_BENCH_REF_MS ?? "—"}, порог телефона ${budget} мс); открытие ${openMs} мс; нажатие флага (${runs.length} замеров после прогрева ${WARMUP_ROUNDS * 2}): телефон — медиана ${med} мс [${phone.join(", ")}], сервер — медиана ${median(server)} мс (пойман в ${caught} из ${runs.length}), полное — медиана ${median(total)} мс [${total.join(", ")}]; узлов DOM ${nodes}, карточек на странице ${shown}`;
    test.info().annotations.push({ type: "perf", description: report });
    console.log(`[#1064] ${report}`);

    expect(openMs, "страница открывается").toBeLessThan(OPEN_CEILING_MS);
    expect(nodes, "узлов DOM на /admin/families (#1064: до правки 13 700)").toBeLessThanOrEqual(DOM_NODES_MAX);
    expect(median(total), `нажатие флага целиком (мс): ${total.join(", ")} — зависло`).toBeLessThanOrEqual(FLAG_CLICK_CEILING_MS);
    expect(med, `нажатие флага при CPU ×${CPU_RATE}, часть телефона (мс): ${phone.join(", ")} — выше порога нужна пагинация / ленивые флаги (#1064)`).toBeLessThanOrEqual(budget);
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
