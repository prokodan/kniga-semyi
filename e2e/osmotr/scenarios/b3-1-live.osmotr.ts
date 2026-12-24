// Б3-1, самый последний прогон: одна вымышленная книга целиком на staging с настоящим ИИ. Тратит деньги (≈ $1), на моках
// идёт как репетиция за 0 $. Рассказы — e2e/osmotr/golos/*.txt, всё в них придумано. Закрывает живую часть строк 1-37, 1-38, 1-40, 1-50,
// 2-08 и даёт два числа: сколько ждать главу после «Отправить рассказ» и сколько стоит книга (номер книги — в отчёте).
import type { Page } from "@playwright/test";
import { continueAfterChapter, SAVED_ANY, SAVED_WAIT, startFirstStory } from "../../support";
import { expect, osmotr } from "../stand";

/** Раздел на экране записи → рассказы по порядку */
const RAZDELY: [RegExp, string, string[]][] = [
  [/Корни/, "roots", ["roots-1", "roots-2", "roots-3"]],
  [/Детство/, "childhood", ["childhood-1", "childhood-2", "childhood-3"]],
  [/Юность/, "youth", ["youth-1", "youth-2", "youth-3"]],
  [/Работа/, "work", ["work-1"]],
  [/Любовь/, "love", ["love-1", "love-2"]],
  [/Трудные/, "hardship", ["hardship-1", "hardship-2"]],
  [/Традиции/, "traditions", ["traditions-1", "traditions-2", "traditions-3"]],
  [/Слова/, "legacy", ["legacy-1", "legacy-2"]],
];
/** Эти рассказы засекаем: от «Отправить рассказ» до «читать →» на странице раздела */
const ZASECH = new Set(["roots-2", "childhood-1", "legacy-1"]);

osmotr("Живая книга целиком: 19 рассказов, уточнение, отказ, оплата, PDF", { role: "рассказчик", places: ["mock", "staging-live"], timeoutMin: 95 }, async ({ page, osm }) => {
  // первая строка семейной связи — в анкете нет, поэтому родных называет сам рассказ (roots-1, roots-3)
  const f = await osm.step("Создать книгу", () => osm.start({ what: "живая книга", query: "country=KZ&pack=koryo", narrator: "Б3-1 Вымышленная Вера" }));
  await osm.step("Первый вопрос", async () => {
    await startFirstStory(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 60_000 });
  });

  page.setDefaultTimeout(60_000); // ни одно нажатие не ждёт вечно
  const ZHDEM = osm.live ? 8 * 60_000 : 60_000;
  const h1 = page.getByRole("heading", { level: 1 });
  const paywall = page.getByRole("heading", { name: "Глава «Корни» записана", exact: true });
  const finished = page.getByText(/^Спасибо, .+!$/);
  const skip = page.getByRole("button", { name: "Пропустить", exact: true });
  const other: Page = await osm.person(); // второе окно семьи: смотрит, когда глава готова
  const gotovo: Promise<void>[] = [];
  const itogi: string[] = [];
  const used = new Set<string>();
  let vidno = ""; // что второе окно видело последним
  let short = false;
  let refused = false;
  let paid = false;
  let sent = 0;

  /** Сколько глав раздела уже можно читать */
  const ready = async (block: string) => {
    await other.goto(`/f/${f.token}/chapter/${block}`);
    const list = other.locator('main a[href^="/chapter/"]');
    await list.first().waitFor({ timeout: 3000 }).catch(() => {});
    const all = await list.allInnerTexts();
    vidno = `${all.length} рассказов: ${all.map((x) => x.replace(/\s+/g, " ")).join(" | ")}`.slice(0, 300);
    return all.filter((x) => x.includes("читать")).length;
  };

  const send = async (name: string) => {
    await page.locator('input[type="file"]').setInputFiles(osm.voice(name === "korotko" ? 2 : 8, name));
    const t0 = Date.now();
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    osm.note(`${name}: сохранён через ${((Date.now() - t0) / 1000).toFixed(1)} с`);
    return t0;
  };

  for (let n = 1; n <= 80; n++) {
    await expect(h1.or(paywall).or(finished).first()).toBeVisible({ timeout: 120_000 });
    if (await finished.isVisible()) break;
    if (await paywall.isVisible()) {
      expect(paid, "оплату просят второй раз").toBe(false);
      await osm.step("Оплата после «Корней» (демо)", async () => {
        const karta = page.getByTestId("edition-choose-standard");
        if (await karta.isVisible()) await karta.click();
        else await page.getByRole("link", { name: "Выбрать книгу" }).click();
        await page.waitForURL(/\/checkout\//);
        await page.getByTestId("checkout-pay").click();
        // после оплаты — «Спасибо!» или «Дополнения»; есть ли оттуда путь обратно к записи, пишем в отчёт
        await expect(page.getByText(/Спасибо! Книга заказана/).or(page.getByRole("heading", { level: 1, name: "Дополнения" })).first()).toBeVisible();
        const dalshe = page.getByRole("link", { name: "Продолжить запись" });
        const est = await dalshe.first().isVisible();
        osm.note(`После оплаты: ${new URL(page.url()).pathname.split("/")[1]}, «Продолжить запись» ${est ? "есть" : "нет"}`);
        if (est) await dalshe.first().click();
        else await page.goto(`/record/${f.token}`);
        await page.waitForURL(/\/record\//);
        await expect(h1).toBeVisible({ timeout: 60_000 });
      });
      paid = true;
      continue;
    }

    const text = ((await h1.textContent()) ?? "").trim();
    const main = await page.locator("main").innerText();
    const followup = /· уточнение/.test(main);
    const razdel = ((await page.locator("section:has(h1) > p.text-sm, section:has(h1) > p[data-block-title]").first().textContent().catch(() => "")) ?? "").trim();
    const r = RAZDELY.find(([re]) => re.test(razdel));
    const story = r?.[2].find((x) => !used.has(x));

    // уточнение: на первое отвечаем, остальные пропускаем (1-37)
    if (followup) {
      const first = !used.has("utochnenie");
      await osm.check(`${n}. Уточнение: ${first ? "ответить" : "пропустить"}`, async () => {
        osm.note(`Уточнение: «${text}»`);
        if (first) {
          used.add("utochnenie");
          await send("utochnenie");
        } else await skip.click();
      });
    } else if (r?.[1] === "roots" && !short) {
      short = true;
      await osm.step(`${n}. Короткий ответ: должен прийти уточняющий вопрос`, async () => {
        osm.note(`Вопрос: «${text}»`);
        await send("korotko");
      });
      sent++;
    } else if (r?.[1] === "childhood" && used.has("childhood-1") && !refused) {
      refused = true;
      await osm.step(`${n}. Отказ голосом: «не хочу об этом»`, async () => {
        osm.note(`Вопрос: «${text}»`);
        await page.locator('input[type="file"]').setInputFiles(osm.voice(4, "otkaz"));
        await page.getByRole("button", { name: "Отправить рассказ" }).click();
        await expect(h1.filter({ hasNotText: text }).or(finished).or(page.getByText(SAVED_ANY)).first()).toBeVisible({ timeout: 90_000 });
        await page.waitForTimeout(1500);
        osm.note(`После отказа на экране: ${(await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 400)}`);
      });
    } else if (story && r) {
      used.add(story);
      await osm.step(`${n}. ${razdel}: ${story}`, async () => {
        osm.note(`Вопрос: «${text}»`);
        if (!ZASECH.has(story)) return void (await send(story));
        await Promise.all(gotovo); // второе окно одно: ждём, пока освободится
        const before = await ready(r[1]);
        const t0 = await send(story);
        gotovo.push(
          (async () => {
            while (Date.now() - t0 < ZHDEM) {
              if ((await ready(r[1]).catch(() => before)) > before) return void itogi.push(`${story}: глава готова через ${Math.round((Date.now() - t0) / 1000)} с`);
              await other.waitForTimeout(3000);
            }
            itogi.push(`${story}: за ${ZHDEM / 60_000} мин глава не появилась (${vidno})`);
          })(),
        );
      });
      sent++;
    } else {
      await osm.step(`${n}. Пропустить: ${text.slice(0, 60)}`, async () => {
        osm.note(`${razdel} · «${text}»`);
        await skip.click();
      }, { shot: false });
    }

    // следующий вопрос, экран главы, оплата или конец
    const next = page.getByRole("button", { name: /^(Следующий вопрос|Дальше)$/ });
    await expect(finished.or(paywall).or(next).or(h1.filter({ hasNotText: text })).first()).toBeVisible({ timeout: 120_000 });
    if (!(await finished.isVisible()) && !(await paywall.isVisible())) await continueAfterChapter(page, { not: text, timeout: 120_000 });
  }

  await osm.step("Последний экран интервью", async () => {
    await expect(finished).toBeVisible();
    osm.note(`Отправлено рассказов: ${sent}`);
  });

  await osm.check("Сколько ждали главу", async () => {
    await Promise.all(gotovo);
    for (const x of itogi) osm.note(x);
    expect(itogi.filter((x) => x.includes("готова")).length).toBe(ZASECH.size);
  }, { page: other });

  const stories: string[] = [];
  const razdely = await osm.step("Оглавление книги", async () => {
    await page.goto(`/f/${f.token}`);
    const links = page.getByTestId("toc").locator('li:not([data-status="none"]) a');
    await expect(links.first()).toBeVisible({ timeout: 60_000 });
    return [...new Set(await links.evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? "")))];
  });
  for (const [i, href] of razdely.entries()) {
    await osm.check(`Раздел ${i + 1}: глава собрана, рассказы готовы`, async () => {
      await expect(async () => {
        await page.goto(href);
        await expect(page.getByTestId("section-page")).toBeVisible();
        expect(await page.locator("main").innerText()).not.toMatch(/готовится…|Глава собирается|Собираем главу/i);
        expect(await page.locator('main a[href^="/chapter/"]').count()).toBeGreaterThan(0);
      }).toPass({ timeout: osm.live ? 300_000 : 60_000, intervals: [5000] });
      stories.push(...(await page.locator('main a[href^="/chapter/"]').evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? ""))));
      const t = (await page.locator("main").innerText()).replace(/[ \t]+/g, " ");
      for (let k = 0; k < Math.min(t.length, 8400); k += 1400) osm.note(t.slice(k, k + 1400));
    });
  }

  // главы — целиком в отчёт: сверяем с golos/*.txt, рассказы придуманы (1-50, 2-08)
  for (const [i, href] of [...new Set(stories)].entries()) {
    await osm.check(`Глава ${i + 1}`, async () => {
      await page.goto(href);
      await expect(page.locator("main").getByRole("heading").first()).toBeVisible({ timeout: 30_000 });
      const t = (await page.locator("main").innerText()).replace(/[ \t]+/g, " ");
      for (let k = 0; k < Math.min(t.length, 4200); k += 1400) osm.note(t.slice(k, k + 1400));
    });
  }

  await osm.check("Хаб книги после интервью", async () => {
    await page.goto(`/f/${f.token}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
  await osm.check("Имена и даты, которые нашёл ИИ", async () => {
    await page.goto(`/f/${f.token}/names`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 1500));
  });
  await osm.check("Собрать и открыть PDF", async () => {
    await page.goto(`/book/${f.token}`);
    const open = page.getByRole("link", { name: "Открыть книгу (PDF)" });
    await expect(async () => {
      const build = page.getByRole("button", { name: /^Собрать/ });
      if (!(await open.isVisible()) && (await build.isEnabled({ timeout: 1000 }).catch(() => false))) await build.click();
      await expect(open).toBeVisible({ timeout: 30_000 });
    }).toPass({ timeout: 240_000 });
    await osm.pdf((await open.getAttribute("href"))!);
  });

  // 2-17, 2-19: третий язык на настоящих главах (демо-оплата)
  await osm.check("Купить третий язык: казахский", async () => {
    await page.goto(`/checkout/${f.token}/lang?add=kk`);
    await page.getByRole("checkbox", { name: "Согласен" }).check();
    await page.getByTestId("lang-pay").click();
    await expect(page.getByText("Оплачено (демо) ✓")).toBeVisible({ timeout: 30_000 });
  });
  await osm.check("Казахская вкладка в главе «Корни»", async () => {
    const t0 = Date.now();
    await expect(async () => {
      await page.goto(`/f/${f.token}/chapter/roots`);
      await page.getByTestId("chapter-langs").first().getByRole("tab").filter({ hasText: "Қазақша" }).click({ timeout: 3000 });
      await expect(page.getByTestId("chapter-text-kk")).toBeVisible({ timeout: 3000 });
    }).toPass({ timeout: osm.live ? 420_000 : 90_000, intervals: [10_000] });
    osm.note(`казахская глава через ${Math.round((Date.now() - t0) / 1000)} с`);
    osm.note((await page.getByTestId("chapter-text-kk").innerText()).replace(/\s+/g, " ").slice(0, 1400));
  });

  // 6-03: Сказка по этой же книге, последней — она дороже всего
  // на моках все рассказы одинаковы, повторы в книгу не идут (lib/pipeline/sources.ts) — 12 рассказов для сказки не набрать
  if (!osm.live) return;
  const skazka = await osm.check("Сказка: оформил и написал", async () => {
    await page.goto(`/checkout/${f.token}/plan#tale`);
    await page.locator("#tale").getByRole("button", { name: /Оформить сказку/ }).click();
    await page.waitForURL(/\/extras\//, { timeout: 30_000 });
    await page.goto(`/extras/${f.token}/tale2`);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 700));
    const t0 = Date.now();
    await page.getByRole("button", { name: "Написать сказку", exact: true }).click();
    await expect(page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: osm.live ? 480_000 : 120_000 });
    osm.note(`сказка открылась через ${Math.round((Date.now() - t0) / 1000)} с`);
  });
  if (!skazka) return;
  await osm.check("Сказка: ждём все картинки", async () => {
    await page.waitForTimeout(osm.live ? 150_000 : 5_000);
    await page.reload();
    await expect(page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 60_000 });
  });
  for (let k = 1; k <= 10; k++) {
    await osm.check(`Сказка, страница ${k}`, async () => {
      await page.getByRole("button", { name: "Следующая страница" }).click({ timeout: 10_000 });
      await page.waitForTimeout(1500);
      osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 1200));
    });
  }
});
