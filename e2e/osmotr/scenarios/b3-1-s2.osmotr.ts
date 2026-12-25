// Б3-1, область 2 «Книга семьи»: языки, правки, словарь имён, решения, рецепты; плюс 5-34 и 5-53 (флаги всего сайта).
// Номера строк docs/qa/COVERAGE.md — в названиях. Сценарии «Без флага …» говорят по делу только в прогоне «как в проде».
import type { Page } from "@playwright/test";
import { audioFile, openStartCard, reloadUntil } from "../../support";
import { chapters, db, labs, member, must, narrator, newBook, orders, pay, promoCode, readyStories, refund, seen, signedIn, type Family } from "../b31";
import { expect, osmotr, type Osm } from "../stand";

const ALL_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"];
const TEXTS: Record<string, { title: string; text: string }> = {
  ru: { title: "Дом у реки", text: "Мы жили в доме у реки.\n\nУтром пахло хлебом.\n\nПапа чинил лодку." },
  kk: { title: "Өзен бойындағы үй", text: "Біз өзен бойындағы үйде тұрдық.\n\nТаңертең нанның иісі шығатын.\n\nӘкем қайық жөндейтін, ғажап еді." },
  ko: { title: "강가의 집", text: "우리는 강가의 집에서 살았습니다.\n\n아침마다 빵 냄새가 났습니다.\n\n아버지는 배를 고치셨습니다." },
  en: { title: "The house by the river", text: "We lived in a house by the river.\n\nMornings smelled of bread.\n\nFather mended the boat." },
  uk: { title: "Дім біля річки", text: "Ми жили в домі біля річки.\n\nЗранку пахло хлібом, їжею й ґанком.\n\nТато лагодив човен." },
  tr: { title: "Irmak kıyısındaki ev", text: "Irmak kıyısındaki evde yaşardık.\n\nSabahları ekmek kokardı, güneş ışığı girerdi.\n\nBabam kayığı onarırdı, çok özenliydi." },
};

/** Флаг включён всему сайту? Тогда «выключено» здесь не проверить — только в прогоне «как в проде». */
async function siteOn(osm: Osm, page: Page, flags: string[]): Promise<string[]> {
  const h = (await (await page.request.get("/api/health")).json()) as { flags_on?: string[] };
  const on = flags.filter((f) => h.flags_on?.includes(f));
  if (on.length) osm.note(`включено всему сайту: ${on.join(", ")} — «выключено» проверяет прогон «как в проде»`);
  return on;
}

/** Глава «Корни» на языках книги, привязанная к рассказу. */
async function roots(f: Family, langs: string[], storyIds: string[]) {
  await chapters(f, langs.map((lang, i) => ({ lang, ...TEXTS[lang]!, story_order: storyIds, scores: i ? { from: langs[0] } : { origin: langs[0] } })));
}

const squeeze = (s: string) => s.replace(/[\s\u00ad-]+/g, "");
async function pdfText(pdf: Buffer): Promise<string> {
  const mupdf = await import("mupdf");
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  return Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText()).join("\n");
}
/** Собрать и открыть PDF. Возвращает текст без пробелов и переносов; не собрался — null, шаг красный. */
async function pdf(osm: Osm, page: Page, f: Family, title: string): Promise<string | null> {
  let text: string | null = null;
  await osm.check(title, async () => {
    const res = await page.request.post(`/api/books/${f.familyId}/build?token=${f.token}`, { data: {}, timeout: 90_000 });
    const made = (await res.json().catch(() => ({}))) as { page_count?: number; chapters?: number; error?: string };
    osm.note(`сборка: ответ ${res.status()}, страниц ${made.page_count ?? "?"}, глав ${made.chapters ?? "?"}${made.error ? `, ошибка: ${made.error}` : ""}`);
    expect(res.status(), "сборка PDF").toBe(200);
    text = squeeze(await pdfText(await osm.pdf(`/api/books/${f.familyId}/pdf?token=${f.token}`, page)));
  }, { page });
  return text;
}
const has = (text: string, what: string) => text.includes(squeeze(what));

const langsOf = async (f: Family) => (await must<{ book_langs: string[] }>("языки книги", db().from("families").select("book_langs").eq("id", f.familyId).single())).book_langs;
const langsBox = (page: Page) => page.locator('section:has(h2:text-is("Языки книги"))').first();

// ── /start: языки и традиции ──

// ── смена и добавление языков ──

osmotr("2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться", { role: "ссылка", timeoutMin: 4 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "kk и en", spoken: "kk", book: "kk,en" });
  expect(await langsOf(f)).toEqual(["kk", "en"]);
  const list = async () => (await page.getByRole("radiogroup").getByRole("radio").allInnerTexts()).map((n) => n.replace(/\s+/g, " "));
  await osm.check("До главы: нынешняя пара отмечена в списке", async () => {
    await page.goto(`/f/${f.token}`);
    await expect(page.getByRole("heading", { name: "Языки книги", exact: true })).toBeVisible();
    osm.note(`варианты: ${(await list()).join(" | ")}`);
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(1);
    await expect(page.getByRole("radio", { checked: true })).toContainText(/English|английск/i);
  });
  await osm.step("Выбрал другой вариант с согласием", async () => {
    await page.goto(`/f/${f.token}`);
    await page.getByRole("radio", { name: /^Русский и казахский/ }).click();
    await page.waitForURL(/\/langs/);
    await page.getByRole("checkbox", { name: "Согласен" }).check();
    await page.getByRole("button", { name: "Сменить языки книги" }).click();
    await page.waitForURL(new RegExp(`/f/${f.token}`));
    await expect.poll(() => langsOf(f)).toEqual(["ru", "kk"]);
  });
  await osm.check("К паре «казахский и английский» можно вернуться", async () => {
    const all = await list();
    osm.note(`варианты после смены: ${all.join(" | ")}`);
    expect(all.some((n) => /English|английск/i.test(n))).toBe(true);
  });
});

osmotr("2-16 Смена языков без согласия, когда lang_change выключен", { role: "ссылка", timeoutMin: 4 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без согласия" });
  await labs(f, ["!lang_change"]);
  await osm.check("Адрес согласия возвращает на книгу", async () => {
    await page.goto(`/consent/${f.token}/langs?to=ru%2Ckk`);
    await expect(page).toHaveURL(new RegExp(`/f/${f.token}`));
  });
  await osm.check("Языки меняются сразу", async () => {
    await page.goto(`/f/${f.token}`);
    await page.getByRole("radio", { name: /Русский и казахский/ }).click();
    await expect.poll(() => langsOf(f), { timeout: 15_000 }).toEqual(["ru", "kk"]);
    await expect(page).toHaveURL(new RegExp(`/f/${f.token}`));
    osm.note(`«Языки книги»: ${(await langsBox(page).innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
  });
});

osmotr("2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF", { role: "владелец", timeoutMin: 9 }, async ({ page, osm }) => {
  const code = await promoCode(osm, 20);
  osm.secret(code);
  const f = await newBook(osm, page, { what: "третий язык", packs: "koryo", book: "ru,ko" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru", "ko"], [story!.id]);
  await osm.step("«+ Добавить язык» → казахский → экран оплаты", async () => {
    await page.goto(`/f/${f.token}`);
    await page.getByTestId("lang-add-open").click();
    await expect(page.getByTestId("sheet-lang-add")).toHaveAttribute("data-open", "true");
    await page.getByTestId("lang-add-kk").click();
    await page.waitForURL(/\/lang\?add=kk/);
    await expect(page.getByTestId("lang-pay")).toContainText(/4\s900/);
    await expect(page.getByTestId("lang-pay")).toBeDisabled();
  });
  await osm.check("Промокод −20 %: 3 920 ₸", async () => {
    const input = page.getByTestId("promo-row").locator("input");
    if (!(await input.isVisible())) await page.getByText("Есть промокод?").click();
    await input.fill(code);
    await page.getByTestId("promo-apply").click();
    await expect(page.getByTestId("promo-line")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("lang-pay")).toContainText(/3\s920/);
  });
  await osm.step("Согласен, оплатил (демо)", async () => {
    await page.getByRole("checkbox", { name: "Согласен" }).check();
    await page.getByTestId("lang-pay").click();
    await expect(page.getByText("Оплачено (демо) ✓")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Язык добавлен: казахский")).toBeVisible();
  });
  await osm.check("Заказ на 3 920 ₸, языков три", async () => {
    const [o] = await orders(f);
    osm.note(`заказ: ${o?.amount_kzt} ₸, скидка ${o?.discount_kzt} ₸; языки книги: ${(await langsOf(f)).join(", ")}`);
    expect(o?.amount_kzt).toBe(3_920);
    expect(await langsOf(f)).toEqual(["ru", "ko", "kk"]);
  }, { shot: false });
  await osm.check("Рассказ: казахский отдельной страницей", async () => {
    await page.goto(`/chapter/${story!.id}?token=${f.token}`);
    await reloadUntil(page, async () => expect(page.getByTestId("chapter-extra-kk")).toBeVisible({ timeout: 2_000 }), 90_000);
    await page.getByTestId("chapter-extra-kk").scrollIntoViewIfNeeded();
  });
  await chapters(f, [{ lang: "kk", ...TEXTS.kk!, story_order: [story!.id], scores: { from: "ru" } }]).catch((e: Error) => osm.note(`глава на казахском уже есть: ${e.message}`));
  await osm.check("Глава: третья вкладка «Қазақша»", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    const tabs = page.getByTestId("chapter-langs").first().getByRole("tab");
    const kk = tabs.filter({ hasText: "Қазақша" });
    await reloadUntil(page, () => expect(kk).toBeVisible({ timeout: 5_000 }), 60_000).catch(() => undefined);
    osm.note(`вкладки: ${(await tabs.allInnerTexts()).join(" | ") || "нет"}; на экране: ${(await seen(page)).slice(0, 300)}`);
    await kk.click({ timeout: 5_000 });
    await expect(page.getByTestId("chapter-text-kk")).toBeVisible();
  });
  const text = await pdf(osm, page, f, "PDF на трёх языках");
  await osm.check("В PDF есть русский, корейский и казахский текст", async () => {
    expect(text, "PDF не собрался").not.toBeNull();
    const seenLangs = { русский: has(text!, "чинил лодку") || /[а-яё]{8}/i.test(text!), корейский: /[가-힣]{3}/.test(text!), казахский: /[әғқңөұүһі]/i.test(text!) };
    osm.note(Object.entries(seenLangs).map(([k, v]) => `${k}: ${v ? "есть" : "нет"}`).join(", "));
    expect(Object.values(seenLangs)).toEqual([true, true, true]);
  }, { shot: false });
});

osmotr("2-18 Соавтор и рассказчик не могут докупить язык", { role: "соавтор", timeoutMin: 8 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "язык не владельцем" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru"], [story!.id]);
  for (const title of ["Соавтор", "Рассказчик"]) {
    const { page: p, token } = title === "Соавтор" ? await member(osm, f, "editor") : await narrator(osm, f);
    await osm.check(`${title}: экран говорит, что платит владелец`, async () => {
      await p.goto(`/checkout/${token}/lang?add=kk`);
      osm.note((await seen(p)).slice(0, 400));
      await expect(p.getByTestId("lang-pay")).toHaveCount(0);
      await expect(p.locator("body")).toContainText(/владел/i);
    }, { page: p });
    await osm.check(`${title}: на странице книги «Добавить язык» нет`, async () => {
      await p.goto(`/f/${token}`);
      const offers = p.locator('[data-testid="lang-add-open"], a[href*="/lang?add="]');
      osm.note(`предложений добавить язык: ${await offers.count()}: ${(await offers.allInnerTexts()).join(" | ").replace(/\s+/g, " ")}`);
      if (await offers.count()) await offers.first().scrollIntoViewIfNeeded();
      await expect(offers).toHaveCount(0);
    }, { page: p });
    await osm.check(`${title}: прямой запрос на оплату — отказ`, async () => {
      const res = await p.request.post(`/api/families/${token}/langs/add`, { data: { lang: "kk", agree: true } });
      osm.note(`ответ ${res.status()}`);
      expect([401, 403]).toContain(res.status());
    }, { page: p, shot: false });
  }
  expect(await orders(f)).toEqual([]);
});

osmotr("2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  for (const langs of [["ru"], ["ru", "ko"], ["ru", "kk"], ["en"], ["uk"], ["tr"]]) {
    const what = langs.join(" + ");
    const f = await newBook(osm, page, { what: `PDF ${what}`, packs: langs.includes("ko") ? "koryo" : "general", book: langs.join(",") });
    const [story] = await readyStories(f, 1, { block: "roots" });
    await roots(f, langs, [story!.id]);
    const text = await pdf(osm, page, f, `PDF ${what}`);
    await osm.check(`${what}: все буквы на месте`, async () => {
      expect(text, "PDF не собрался").not.toBeNull();
      const lost = langs.flatMap((l) => [TEXTS[l]!.title, ...TEXTS[l]!.text.split("\n\n")].filter((p) => !has(text!, p)).map((p) => `${l}: «${p}»`));
      osm.note(lost.length ? `не нашлось в PDF: ${lost.join("; ")}` : "заголовок и абзацы главы нашлись все");
      expect(text!, "значок вместо буквы").not.toMatch(/\ufffd/);
      expect(lost).toEqual([]);
    }, { shot: false });
  }
});

// ── правки ──

osmotr("2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив", { role: "соавтор", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "две правки" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  const url = `/draft/${story!.id}?token=${f.token}`;
  const second = await osm.person();
  const save = async (p: Page) => {
    await p.getByRole("button", { name: "Сохранить", exact: true }).click();
    await p.getByRole("button", { name: "Да, сохранить" }).click();
  };
  const title = async () => (await must<{ title: string }>("рассказ", db().from("stories").select("title").eq("id", story!.id).single())).title;
  await osm.step("Открыли на двух устройствах, первое сохранило", async () => {
    await Promise.all([page.goto(url), second.goto(url)]);
    await expect(second.locator('[name="title"]')).toBeVisible();
    await page.locator('[name="title"]').fill("Правка первого");
    await save(page);
    await page.waitForURL(/\/chapter\//, { timeout: 30_000 });
    expect(await title()).toBe("Правка первого");
  });
  await osm.check("Второе сохраняет поверх: экран говорит, что текст изменился", async () => {
    await second.locator('[name="title"]').fill("Правка второго");
    await save(second);
    await Promise.race([second.waitForURL(/\/chapter\//, { timeout: 20_000 }), second.locator("main").getByRole("alert").waitFor({ timeout: 20_000 })]).catch(() => undefined);
    const now = await title();
    osm.note(`в книге теперь «${now}»; экран второго: ${/\/chapter\//.test(second.url()) ? "ушёл в рассказ без предупреждения" : (await second.locator("main").getByRole("alert").first().innerText().catch(() => "остался на правке")).trim()}`);
    expect(now, "правка первого не стёрта молча").toBe("Правка первого");
  }, { page: second });
  await osm.check("Без сети: понятная ошибка, правка на экране, потом сохраняется", async () => {
    await page.goto(url);
    await page.locator('[name="title"]').fill("Правка без сети");
    await page.context().setOffline(true);
    try {
      await save(page);
      const alert = page.locator("main").getByRole("alert").first();
      await expect(alert).toBeVisible({ timeout: 15_000 });
      osm.note(`сообщение: «${(await alert.innerText()).trim()}»`);
      await expect(alert).toContainText(/Нет связи/);
      await expect(page.locator('[name="title"]')).toHaveValue("Правка без сети");
    } finally {
      await page.context().setOffline(false);
    }
  });
  await osm.check("Сеть вернулась: сохранилось", async () => {
    await save(page);
    await expect.poll(title, { timeout: 30_000 }).toBe("Правка без сети");
  });
  await osm.check("Ушёл с несохранённой правкой: спросили или правка сохранилась", async () => {
    let asked = 0;
    page.on("dialog", (d) => { asked++; void d.accept().catch(() => undefined); });
    await page.goto(url);
    await page.locator('[name="title"]').click();
    await page.locator('[name="title"]').fill("Не сохранил");
    await page.getByRole("link", { name: /К главе/ }).first().click();
    await page.waitForURL(/\/chapter\//, { timeout: 20_000 }).catch(() => undefined);
    const left = /\/chapter\//.test(page.url());
    await page.goto(url);
    const back = await page.locator('[name="title"]').inputValue();
    osm.note(`вопрос перед уходом: ${asked ? "был" : left ? "не было, экран просто ушёл" : "экран не ушёл"}; после возврата в поле «${back}»`);
    expect(asked > 0 || !left || back === "Не сохранил").toBe(true);
  });
});

osmotr("2-25 Поправить абзац главы: отмена и правка", { role: "соавтор", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "абзац" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru"], [story!.id]);
  const box = page.getByTestId("chapter-edit");
  const para = page.getByTestId("chapter-para-ru-1");
  const open = async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await box.locator("summary").click();
    await page.getByTestId("chapter-para-edit-1").click();
    await expect(page.getByTestId("chapter-edit-text")).toBeVisible();
  };
  const result = async () => (await page.getByTestId("chapter-edit-result").innerText().catch(() => "сообщения нет")).trim();
  await osm.check("«Отмена»: текст прежний", async () => {
    await open();
    await page.getByTestId("chapter-edit-text").fill("Передумал.");
    await box.getByRole("button", { name: "Отмена" }).click();
    await expect(para).toContainText("Утром пахло хлебом.");
  });
  await osm.check("Поправил: «ваша правка», видно после перезагрузки", async () => {
    await open();
    await page.getByTestId("chapter-edit-text").fill("Утром пахло пирогами.");
    await page.getByTestId("chapter-edit-save").click();
    await expect(page.getByTestId("chapter-edit-result")).toBeVisible({ timeout: 15_000 });
    osm.note(`сообщение: «${await result()}»`);
    await page.reload();
    await expect(page.getByTestId("chapter-text-ru").or(page.getByTestId("section-page")).first()).toContainText("Утром пахло пирогами.");
    await box.locator("summary").click();
    await expect(para.getByTestId("para-manual").or(para.getByTestId("para-check"))).toBeVisible();
  });
});

osmotr("2-27 Читатель: глава и имена — читает, но не правит", { role: "читатель", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "читатель правки" });
  const list = await readyStories(f, 1, { block: "roots", extra: { title: "Уштобе, сорок первый", facts: [{ type: "date", year: 1941, value: "сорок первый" }] } });
  await must("анкета", db().from("storytellers").update({ birth_year: 1940 }).eq("id", f.storytellerId));
  await roots(f, ["ru"], [list[0]!.id]);
  await must("имя", db().from("family_entities").insert({ family_id: f.familyId, kind: "person", name_ru: "Анна Петровна", story_ids: [list[0]!.id], source: "auto" }));
  const { page: p, token } = await member(osm, f, "viewer");
  const EDIT = /^(✎ Исправить|✓ (Имя|Место|Слово) верное|Это тот же…|Добавить|Как в рассказе|Как в анкете|Оставить как есть|Главой|Рассказами|Поправить|Не печатать этот рецепт|Записать.*рецепт)$/;
  for (const [title, path, sign] of [["Глава", "chapter/roots", "Утром пахло хлебом."], ["Словарь имён", "names", "Анна Петровна"]] as const)
    await osm.check(`${title}: читается, кнопок правки нет`, async () => {
      const res = await p.goto(`/f/${token}/${path}`);
      osm.note(`ответ ${res?.status()}`);
      if (sign) await expect(p.locator("main").first()).toContainText(sign);
      for (const d of await p.locator("main details:not([open]) > summary").all()) await d.click().catch(() => undefined);
      const found = [...(await p.locator("main").getByRole("button", { name: EDIT }).allInnerTexts()), ...(await p.locator("main").getByRole("link", { name: /Исправить|Записать.*рецепт/ }).allInnerTexts())];
      osm.note(`кнопки правки: ${found.join(", ") || "нет"}`);
      expect(found).toEqual([]);
    }, { page: p });
});

// ── словарь имён ──

type Ent = { id: string; name_ru: string; name_ko: string | null; source: string };
const ents = (f: Family) => must<Ent[]>("словарь", db().from("family_entities").select("id,name_ru,name_ko,source").eq("family_id", f.familyId));
const nameCard = (page: Page, name: string) => page.locator("main li").filter({ has: page.locator("p", { hasText: name }) }).first();

osmotr("2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил", { role: "соавтор", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "имена", packs: "koryo", book: "ru,ko" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  const text = "Анна Петровна жила рядом с нами.\n\nПосёлок назывался Уштобе.\n\nПо праздникам варили кукси.\n\nМой друг Лоскутов Савва пел.";
  await chapters(f, [{ lang: "ru", title: "Соседи", text, story_order: [story!.id] }, { lang: "ko", ...TEXTS.ko!, story_order: [story!.id], scores: { from: "ru" } }]);
  const row = { family_id: f.familyId, story_ids: [story!.id], source: "auto" };
  await must("имена", db().from("family_entities").insert([
    { ...row, kind: "person", name_ru: "Анна Петровна" },
    { ...row, kind: "person", name_ru: "Лоскутов Савва" },
    { ...row, kind: "place", name_ru: "Уштобе" },
    { ...row, kind: "word", name_ru: "кукси" },
  ]));
  for (const [what, from, to] of [["человека", "Анна Петровна", "Анна Павловна"], ["место", "Уштобе", "Уш-Тобе"], ["слово", "кукси", "куксу"]] as const)
    await osm.check(`Исправил ${what}: «${from}» → «${to}»`, async () => {
      await page.goto(`/f/${f.token}/names`);
      await nameCard(page, from).getByRole("button", { name: "✎ Исправить" }).click();
      await page.getByLabel("По-русски", { exact: true }).fill(to);
      await page.getByRole("button", { name: "Сохранить", exact: true }).click();
      await expect(nameCard(page, to)).toBeVisible({ timeout: 20_000 });
      osm.note(`сообщение: «${(await page.locator('main [role="status"]').first().innerText().catch(() => "нет")).trim()}»`);
      await expect(nameCard(page, to)).toContainText("✓ проверено семьёй");
    });
  await osm.check("«Имя верное»: появилось «✓ проверено семьёй»", async () => {
    await page.goto(`/f/${f.token}/names`);
    await nameCard(page, "Лоскутов Савва").getByRole("button", { name: /Имя верное/ }).click();
    await expect(nameCard(page, "Лоскутов Савва")).toContainText("✓ проверено семьёй", { timeout: 20_000 });
  });
  await osm.check("В главе новые написания", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    const body = page.getByTestId("section-page");
    for (const n of ["Анна Павловна", "Уш-Тобе", "куксу"]) await expect.soft(body).toContainText(n);
    await expect(body).not.toContainText("Анна Петровна");
  });
  const made = await pdf(osm, page, f, "PDF после правок имён");
  await osm.check("В PDF новые написания", async () => {
    expect(made, "PDF не собрался").not.toBeNull();
    const miss = ["Анна Павловна", "Уш-Тобе", "куксу"].filter((n) => !has(made!, n));
    osm.note(`не нашлось: ${miss.join(", ") || "всё на месте"}; старое «Анна Петровна»: ${has(made!, "Анна Петровна") ? "осталось" : "нет"}`);
    expect(miss).toEqual([]);
    expect(has(made!, "Анна Петровна")).toBe(false);
  }, { shot: false });
  await osm.check("«Добавить в словарь»: новое слово в списке", async () => {
    await page.goto(`/f/${f.token}/names`);
    await page.getByRole("radio", { name: "Слово", exact: true }).click();
    await page.locator('input[name="name_ru"]').fill("пянсе");
    await page.locator('input[name="description"]').fill("пирожок на пару");
    await page.getByRole("button", { name: "Добавить", exact: true }).click();
    await expect(nameCard(page, "пянсе")).toBeVisible({ timeout: 20_000 });
  });
  await osm.check("Новое имя без корейского: через полминуты есть перевод или поле для руки", async () => {
    await page.getByRole("radio", { name: "Человек", exact: true }).click();
    await page.locator('input[name="name_ru"]').fill("Белова Нина");
    await page.getByRole("button", { name: "Добавить", exact: true }).click();
    await expect(nameCard(page, "Белова Нина")).toBeVisible({ timeout: 20_000 });
    let ko: string | null = null;
    for (let i = 0; i < 10 && !ko; i++) { await page.waitForTimeout(3_000); ko = (await ents(f)).find((e) => e.name_ru === "Белова Нина")?.name_ko ?? null; }
    osm.note(ko ? `второй язык появился сам: «${ko}» (перевод — заглушка стенда)` : "второй язык за 30 с не появился (на стенде живого ИИ нет)");
    await page.reload();
    await nameCard(page, "Белова Нина").getByRole("button", { name: "✎ Исправить" }).click();
    await page.getByLabel("По-корейски", { exact: true }).fill("벨로바 니나");
    await page.getByRole("button", { name: "Сохранить", exact: true }).click();
    await expect(nameCard(page, "Белова Нина")).toContainText("벨로바 니나", { timeout: 20_000 });
  });
});

// ── решения ──

osmotr("2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть", { role: "соавтор", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "факты" });
  await must("анкета", db().from("storytellers").update({ birth_year: 1940 }).eq("id", f.storytellerId));
  const move = (year: number) => ({ type: "event", value: "переселение в Казахстан", year });
  const [a] = await readyStories(f, 1, { block: "roots", extra: { title: "Уштобе, сорок первый", facts: [{ type: "date", year: 1941, value: "сорок первый" }, move(1937)] } });
  await readyStories(f, 1, { extra: { block: "hardship", question_id: "hardship-01", title: "Вагоны", facts: [move(1938)] } });
  await roots(f, ["ru"], [a!.id]);
  const profile = page.getByTestId("facts").getByTestId("fact-profile");
  const conflict = page.getByTestId("facts").getByTestId("fact-conflict");
  const done = page.getByTestId("decisions-page").locator("details").filter({ has: page.locator("summary", { hasText: "Решённые" }) }).first();
  const open = async () => { await page.goto(`/f/${f.token}/decisions`); await expect(page.getByTestId("decisions-page")).toBeVisible(); };
  const said = async () => { await expect(page.getByTestId("decisions-message")).toBeVisible({ timeout: 20_000 }); osm.note(`сообщение: «${(await page.getByTestId("decisions-message").innerText()).trim()}»`); };
  const year = async () => (await must<{ birth_year: number }>("анкета", db().from("storytellers").select("birth_year").eq("id", f.storytellerId).single())).birth_year;
  const giveBack = async (type: string) => {
    await open();
    await done.locator("summary").first().click();
    const item = done.getByTestId(type);
    await item.locator("summary").click();
    await item.getByRole("button", { name: "Вернуть вопрос" }).click();
    await said();
  };
  await osm.step("Две карточки в «Фактах»", async () => {
    await open();
    osm.note(`счётчик: ${await page.getByTestId("decisions-count").innerText().catch(() => "нет")}`);
    await expect(profile).toHaveCount(1);
    await expect(conflict).toHaveCount(1);
  });
  await osm.check("Год рождения: «Как в анкете» — карточка ушла, год прежний", async () => {
    await profile.locator("summary").click();
    await profile.getByRole("button", { name: "Как в анкете" }).click();
    await said();
    await expect(page.getByText(/Решённые — 1/)).toBeVisible();
    expect(await year()).toBe(1940);
  });
  await osm.check("«Вернуть вопрос»: снова ждёт ответа", async () => {
    await giveBack("fact-profile");
    await expect(profile).toHaveCount(1);
  });
  await osm.check("«Как в рассказе»: в анкете 1941", async () => {
    await open();
    await profile.locator("summary").click();
    await profile.getByRole("button", { name: "Как в рассказе" }).click();
    await said();
    expect(await year()).toBe(1941);
    await page.goto(`/book/${f.token}`);
    osm.note(`на странице книги 1941: ${/1941/.test(await seen(page)) ? "есть" : "нет"}, 1940: ${/1940/.test(await seen(page)) ? "есть" : "нет"}`);
  });
  await osm.check("Две главы спорят: «Исправить: …» открывает рассказ", async () => {
    await open();
    await conflict.locator("summary").click();
    const links = conflict.getByRole("link");
    osm.note(`ссылки: ${(await links.allInnerTexts()).join(" | ")}`);
    await conflict.getByRole("link", { name: /^Исправить/ }).first().click();
    await expect(page).toHaveURL(/\/(chapter|draft)\//);
  });
  await osm.check("«Оставить как есть», потом «Вернуть вопрос»", async () => {
    await open();
    await conflict.locator("summary").click();
    await conflict.getByRole("button", { name: "Оставить как есть" }).click();
    await said();
    await giveBack("fact-conflict");
    await expect(conflict).toHaveCount(1);
  });
});

// ── рецепты ──

osmotr("2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель", { role: "рассказчик", timeoutMin: 12 }, async ({ page, osm }) => {
  await page.addInitScript(() => localStorage.setItem("ks:mic-hint-hidden", "1"));
  const f = await newBook(osm, page, { what: "рецепты" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru"], [story!.id]);
  await osm.step("Записал рецепт голосом до конца", async () => {
    await page.goto(`/record/${f.token}/recipe`);
    await page.getByTestId("recipe-begin").click();
    const now = () => page.evaluate(() => {
      if (document.querySelector('[data-testid="recipe-done"]')) return "done";
      const q = document.querySelector('[data-testid="recipe-question"]');
      return q ? `${q.getAttribute("data-item")}${q.hasAttribute("data-more") ? "+" : ""}` : "wait";
    });
    for (let n = 0; n < 9; n++) {
      await expect(page.getByTestId("recipe-question").or(page.getByTestId("recipe-done")).first()).toBeVisible({ timeout: 90_000 });
      const item = await now();
      if (item === "done") break;
      await page.locator('input[type="file"]').setInputFiles(audioFile("recipe.wav", 6));
      await page.getByRole("button", { name: "Отправить ответ" }).click();
      await expect.poll(async () => { const x = await now(); return x !== "wait" && x !== item; }, { timeout: 90_000 }).toBe(true);
    }
    await expect(page.getByTestId("recipe-card")).toBeVisible({ timeout: 60_000 });
  });
  const dish = async () => (await page.getByTestId("family-recipe").first().getByRole("heading").first().innerText()).trim();
  let name = "";
  await osm.step("Страница рецептов", async () => {
    await page.goto(`/f/${f.token}/recipes`);
    await expect(page.getByTestId("family-recipe")).toHaveCount(1);
    name = await dish();
    osm.note(`рецепт: «${name}»`);
  });
  const before = await pdf(osm, page, f, "PDF с рецептом");
  await osm.check("«Послушать рецепт»: голос звучит", async () => {
    await page.goto(`/f/${f.token}/recipes`);
    await page.getByRole("link", { name: "Послушать рецепт" }).click();
    await page.waitForURL(/\/listen\//);
    await expect(page.locator("audio")).toHaveCount(1);
    await page.getByRole("button", { name: /послушать|слушать/i }).first().click();
    await expect.poll(() => page.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime), { timeout: 15_000 }).toBeGreaterThan(0.3);
  });
  await osm.check("«Не печатать этот рецепт»", async () => {
    await page.goto(`/f/${f.token}/recipes`);
    await page.getByTestId("recipe-hide").click();
    await page.waitForURL(/\/decisions/);
    await page.goto(`/f/${f.token}/recipes`);
    await expect(page.getByTestId("recipe-show")).toBeVisible();
  });
  const without = await pdf(osm, page, f, "PDF без рецепта");
  await osm.check("«Печатать в книге»: вернул", async () => {
    await page.goto(`/f/${f.token}/recipes`);
    await page.getByTestId("recipe-show").click();
    await page.waitForURL(/\/decisions/);
    await page.goto(`/f/${f.token}/recipes`);
    await expect(page.getByTestId("recipe-hide")).toBeVisible();
  });
  const after = await pdf(osm, page, f, "PDF: рецепт вернулся");
  await osm.check("Рецепт в PDF: был, пропал, вернулся", async () => {
    const got = [before, without, after].map((t) => (t === null ? "PDF нет" : has(t.toLowerCase(), name.toLowerCase()) ? "есть" : "нет"));
    osm.note(`«${name}» в PDF: ${got.join(" → ")}`);
    expect(got).toEqual(["есть", "нет", "есть"]);
  }, { shot: false });
  const { page: p, token } = await member(osm, f, "viewer");
  await osm.check("Читатель: рецепт читает, кнопок нет", async () => {
    await p.goto(`/f/${token}/recipes`);
    await expect(p.getByTestId("family-recipe")).toHaveCount(1);
    await expect(p.locator('[data-testid="recipe-hide"], [data-testid="recipe-show"], [data-testid="family-recipes-record"]')).toHaveCount(0);
  }, { page: p });
});

osmotr("2-37 Рецепты выключены: адреса, приглашения и карточки нет", { role: "ссылка", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без рецептов" });
  await labs(f, ["!family_recipe_v2", "!family_recipe"]);
  const [story] = await readyStories(f, 1, { block: "roots" });
  const text = "Омани варила кукси. Замешивала тесто из муки и воды, тонко резала лапшу, варила в кипятке, добавляла огурцы, мясо и уксус. Ели летом.";
  await readyStories(f, 1, { extra: { block: "traditions", question_id: "traditions-02", title: "Кукси", quote: "Омани варила кукси.", transcript: text, text_ru: text } });
  await roots(f, ["ru"], [story!.id]);
  await osm.check("Адрес записи рецепта — «страницы нет»", async () => {
    const res = await page.goto(`/record/${f.token}/recipe`);
    osm.note(`ответ ${res?.status()}: ${(await seen(page)).slice(0, 160)}`);
    expect(res?.status()).toBe(404);
  });
  await osm.check("Страница книги: рецептов нет", async () => {
    await page.goto(`/f/${f.token}`);
    await expect(page.getByTestId("tile-decisions")).toBeVisible();
    await expect(page.getByTestId("toc-recipes")).toHaveCount(0);
    await expect(page.locator('main a[href*="/recipe"]')).toHaveCount(0);
  });
  await osm.check("Адрес рецептов и «Решения»: карточки нет", async () => {
    const res = await page.goto(`/f/${f.token}/recipes`);
    osm.note(`/recipes: ответ ${res?.status()}`);
    await expect(page.getByTestId("family-recipe")).toHaveCount(0);
    await page.goto(`/f/${f.token}/decisions`);
    await expect(page.getByTestId("decisions-page")).toBeVisible();
    await expect(page.getByTestId("decision-recipe")).toHaveCount(0);
  });
  const made = await pdf(osm, page, f, "PDF без рецептов");
  await osm.check("В PDF нет карточки рецепта", async () => {
    expect(made, "PDF не собрался").not.toBeNull();
    expect(/Рецепт(ы)?наше[йм]семь/i.test(made!)).toBe(false);
  }, { shot: false });
});

// ── флаги всего сайта: по делу только в прогоне «как в проде» ──

osmotr("Без флага 2-02 2-07 /start без языков рассказа и книги", { role: "гость", timeoutMin: 4 }, async ({ page, osm }) => {
  const SPOKEN: Record<string, string> = { spoken_kk: "kk", spoken_en: "en", spoken_uk: "uk", spoken_ko: "ko", spoken_tr: "tr" };
  let on: string[] = [];
  await osm.step("Языки рассказа в листе", async () => {
    await page.goto("/start?country=KZ");
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await openStartCard(page);
    on = await siteOn(osm, page, [...Object.keys(SPOKEN), "book_any_lang", "start_v3"]);
    if (!(await page.getByTestId("start-row-spoken-change").count())) return osm.note(`прежняя форма без карточки: ${(await seen(page)).slice(0, 500)}`);
    await page.getByTestId("start-row-spoken-change").click();
    osm.note(`в листе: ${(await page.getByTestId("sheet-spoken").locator('input[name="sheet-spoken"]').evaluateAll((l) => l.map((i) => (i as HTMLInputElement).value))).join(" | ")}`);
  });
  for (const [flag, id] of Object.entries(SPOKEN).filter(([f]) => !on.includes(f)))
    await osm.check(`${flag} выключен: языка нет, ?spoken=${id} его не включает`, async () => {
      await page.goto(`/start?country=KZ&spoken=${id}`);
      await expect(page.locator("form[data-ready]")).toHaveCount(1);
      await expect(page.locator(`input[type=radio][value="${id}"]`)).toHaveCount(0);
      const sent = await page.locator('form [name="spoken"]').evaluateAll((l) => l.filter((i) => (i as HTMLInputElement).type === "hidden" || (i as HTMLInputElement).checked).map((i) => (i as HTMLInputElement).value));
      osm.note(`уйдёт в запрос: ${sent.join(", ") || "ничего"}`);
      expect(sent).not.toContain(id);
    });
  if (!on.includes("book_any_lang"))
    await osm.check("book_any_lang выключен: только русский, с корейским, с казахским", async () => {
      await page.goto("/start?country=KZ");
      await expect(page.locator("form[data-ready]")).toHaveCount(1);
      await openStartCard(page);
      await expect(page.getByTestId("sheet-book-any")).toHaveCount(0);
      const change = page.getByTestId("start-row-book-change");
      if (await change.count()) await change.click();
      const values = await page.locator('input[type=radio][name="sheet-book"], input[type=radio][name="book"]').evaluateAll((l) => l.map((i) => (i as HTMLInputElement).value));
      osm.note(`виды книги: ${values.join(" | ") || "выбора нет"}`);
      expect(values.filter((v) => !["ru", "ru,ko", "ru,kk"].includes(v))).toEqual([]);
    });
});

osmotr("Без флага 2-13 Сайт с браузером на английском", { role: "гость", timeoutMin: 4 }, async ({ page, osm }) => {
  let on: string[] = [];
  await osm.step("Главная с языком браузера en", async () => {
    await page.context().setExtraHTTPHeaders({ "accept-language": "en-US,en;q=0.9" });
    await page.goto("/");
    on = await siteOn(osm, page, ["i18n_v1", "lang_tr", "lang_live"]);
    osm.note(`язык страницы: ${await page.locator("html").getAttribute("lang")}; начало: ${(await seen(page)).slice(0, 160)}`);
  });
  const switcher = page.locator('header :is(button, a, select, summary)').filter({ hasText: /^(RU|EN|KK|ҚАЗ|KO|TR|Рус|Русский|English)\b/i });
  if (!on.includes("i18n_v1"))
    await osm.check("Без i18n_v1: по-русски, переключателя нет", async () => {
      await expect(page.locator("html")).toHaveAttribute("lang", "ru");
      await expect(switcher).toHaveCount(0);
    });
  if (!on.includes("lang_tr"))
    await osm.check("Без lang_tr: турецкого нет", async () => {
      await page.context().addCookies([{ name: "ui_locale", value: "tr", url: new URL(page.url()).origin }]);
      await page.goto("/start?country=KZ");
      osm.note(`с выбранным tr язык страницы: ${await page.locator("html").getAttribute("lang")}`);
      await expect(page.locator("html")).not.toHaveAttribute("lang", "tr");
      await expect(page.getByText("Türkçe")).toHaveCount(0);
    });
});

osmotr("Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты", { role: "владелец", timeoutMin: 6 }, async ({ osm }) => {
  const own = await signedIn(osm);
  if ((await siteOn(osm, own, ["price_recheck"])).length) return;
  const [a, b, c] = [await newBook(osm, own, { what: "цена А" }), await newBook(osm, own, { what: "цена Б" }), await newBook(osm, own, { what: "цена В" })];
  await pay(own, a, "digital-2");
  const total = own.getByTestId("checkout-total");
  await osm.step("Вторая книга на экране: 11 920 ₸, скидку забрала третья", async () => {
    await own.goto(`/checkout/${b.token}?plan=digital-2`);
    await expect(total).toContainText(/11\s920/);
    await pay(own, c, "digital-2");
    expect((await orders(c))[0]!.amount_kzt).toBe(11_920);
  }, { page: own });
  await osm.check("«Оплатить»: без окна «Цена изменилась», оплачено сразу", async () => {
    const shown = (await total.innerText()).trim();
    await own.getByTestId("checkout-pay").click();
    await expect.poll(async () => (await orders(b)).filter((o) => o.status === "paid").length, { timeout: 30_000 }).toBe(1);
    await expect(own.getByTestId("price-changed")).toHaveCount(0);
    osm.note(`на экране было ${shown}, в заказе ${(await orders(b))[0]!.amount_kzt} ₸`);
  }, { page: own });
  await osm.check("«Покупки»", async () => { await own.goto("/account/orders"); osm.note((await seen(own)).slice(0, 500)); }, { page: own });
});

osmotr("Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой", { role: "оператор", timeoutMin: 7 }, async ({ osm }) => {
  const own = await signedIn(osm);
  if ((await siteOn(osm, own, ["refund_second_book"])).length) return;
  const [a, b] = [await newBook(osm, own, { what: "возврат А" }), await newBook(osm, own, { what: "возврат Б" })];
  await pay(own, a, "digital-2");
  await pay(own, b, "digital-2");
  expect((await orders(b))[0]!.amount_kzt).toBe(11_920);
  await osm.check("Семье про вычет не пишут", async () => {
    await own.goto(`/account/books/${a.familyId}`);
    await own.getByTestId("refund-open").first().click();
    await expect(own.getByTestId("refund-second-book")).toHaveCount(0);
    await expect(own.locator("main").first()).not.toContainText(/2\s980|удерж|вычет/i);
  }, { page: own });
  const team = await osm.person();
  await osm.check("Команда вернула: 14 900 ₸ целиком", async () => {
    const said = await refund(team, (await orders(a))[0]!);
    osm.note(said);
    expect(said).not.toMatch(/удерж|вычет/i);
    expect((await orders(a))[0]!.refunded_kzt).toBe(14_900);
  }, { page: team });
});
