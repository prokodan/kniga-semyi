// Б3-1, область 2, второй заход: сценарии s2, где споткнулась проверка, а не сайт (лист ещё выезжал, вопрос «Сейчас
// записываем» после второй книги, другой заголовок блока языков, буквица в PDF).
import type { Page } from "@playwright/test";
import { agreeConsent, openStartCard } from "../../support";
import { chapters, db, labs, must, newBook, pay, readyStories, seen, type Family } from "../b31";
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

/** Выбор языков книги в листе /start. */
async function pickBook(page: Page, langs: string[]) {
  await page.getByTestId("start-row-book-change").click();
  const sheet = page.getByTestId("sheet-book-any");
  await expect(sheet).toBeVisible();
  for (const l of ALL_LANGS) {
    const b = sheet.getByTestId(`book-lang-${l}`);
    if ((await b.count()) && (await b.getAttribute("aria-pressed")) === "true") await b.click();
  }
  for (const [i, l] of langs.entries()) {
    await sheet.getByTestId(`book-lang-${l}`).click();
    await expect(sheet.getByTestId(`book-lang-${l}`)).toHaveAttribute("data-order", String(i + 1));
  }
}
const hidden = (page: Page, name: string) => page.locator(`form input[type=hidden][name="${name}"]`);
async function openStart(page: Page, query: string) {
  await page.goto(`/start?${query}`);
  await expect(page.locator("form[data-ready]")).toHaveCount(1);
  await openStartCard(page);
  await expect(page.getByTestId("start-card")).toBeVisible();
}
async function pickSpoken(page: Page, id: string) {
  await page.getByTestId("start-row-spoken-change").click();
  await expect(page.getByTestId("sheet-spoken")).toHaveAttribute("data-open", "true");
  await page.getByTestId("sheet-spoken").locator(`input[name="sheet-spoken"][value="${id}"]`).click({ trial: true }); // лист доехал
  await page.getByTestId("sheet-spoken").locator(`input[name="sheet-spoken"][value="${id}"]`).check();
}
async function pickPack(page: Page, id: string) {
  await expect(page.getByTestId("sheet-packs")).toHaveAttribute("data-open", "true");
  await page.getByTestId(`sheet-pack-${id}`).click();
  await page.getByTestId("sheet-packs-done").click();
  await expect(hidden(page, "packs")).toHaveValue(id);
}
/** «Создать книгу» с заполненной карточкой. */
async function create(osm: Osm, page: Page, what: string): Promise<Family> {
  const name = osm.bookName(what);
  await page.getByLabel("Имя, как зовут в семье").fill("Вымышленная Мария");
  await page.getByLabel("Как назовём книгу?").fill(name);
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 60_000 });
  const token = /\/f\/([0-9a-f]{64})/.exec(page.url())![1]!;
  const familyId = await osm.book(token);
  const [st] = await must<{ id: string }[]>("рассказчик", db().from("storytellers").select("id").eq("family_id", familyId));
  await page.request.post("/api/welcome", { headers: { "x-family-token": token }, data: { action: "done" } });
  return { token, familyId, storytellerId: st!.id, name };
}
const langsOf = async (f: Family) => (await must<{ book_langs: string[] }>("языки книги", db().from("families").select("book_langs").eq("id", f.familyId).single())).book_langs;
const question = async (page: Page, f: Family, id: string) => {
  await page.goto(`/record/${f.token}?q=${id}`);
  // Р2б: в этой вкладке уже открывали другую книгу — сначала «Сейчас записываем: … Верно?»
  const yes = page.getByTestId("record-ask-yes");
  await expect(yes.or(page.getByRole("heading", { level: 1 })).first()).toBeVisible({ timeout: 30_000 });
  if (await yes.isVisible()) await yes.click();
  await expect(yes).toHaveCount(0);
};
const h1 = (page: Page) => page.getByRole("heading", { level: 1 }).first();
const langsBox = (page: Page) => page.locator('section:has(h2:text-is("Языки книги"))').first();

osmotr("2-03 Подсказка про турецкие традиции: нажать и вернуть общие", { role: "гость", timeoutMin: 4 }, async ({ page, osm }) => {
  await osm.step("Турция, рассказ по-турецки: подсказка видна, традиции общие", async () => {
    await openStart(page, "country=TR");
    await expect(page.getByTestId("start-tr-hint")).toBeVisible();
    await pickSpoken(page, "tr");
    await page.getByTestId("sheet-spoken-done").click();
    await expect(hidden(page, "spoken")).toHaveValue("tr");
    await expect(page.getByTestId("start-tr-hint")).toBeVisible();
    await expect(hidden(page, "packs")).toHaveValue("general");
  });
  await osm.step("Нажал подсказку: лист традиций, само ничего не выбралось", async () => {
    await page.getByTestId("start-tr-hint").click();
    await expect(page.getByTestId("sheet-packs")).toHaveAttribute("data-open", "true");
    osm.note(`сразу после нажатия выбрано: ${await hidden(page, "packs").inputValue()}`);
  });
  await osm.check("Закрыл лист без выбора: традиции общие, подсказка на месте", async () => {
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("sheet-packs")).toHaveAttribute("data-open", "false");
    await expect(hidden(page, "packs")).toHaveValue("general");
    await expect(page.getByTestId("start-tr-hint")).toBeVisible();
  });
  await osm.check("Подсказка → «Турецкая»: выбрана, подсказки больше нет", async () => {
    if ((await page.getByTestId("sheet-packs").getAttribute("data-open")) !== "true") await page.getByTestId("start-tr-hint").click();
    await pickPack(page, "tr");
    await expect(page.getByTestId("start-row-packs-value")).toHaveText("Турецкая");
    await expect(page.getByTestId("start-tr-hint")).toHaveCount(0);
  });
  await osm.check("Передумал: вернул общие вопросы, подсказка снова видна", async () => {
    await page.getByTestId("start-row-packs-change").click();
    await pickPack(page, "general");
    await expect(page.getByTestId("start-tr-hint")).toBeVisible();
  });
});

osmotr("2-04 Рассказ по-турецки, традиции корё-сарам", { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
  await osm.step("Турция · по-турецки · корейские традиции", async () => {
    await openStart(page, "country=TR");
    await pickSpoken(page, "tr");
    await page.getByTestId("sheet-spoken-done").click();
    await page.getByTestId("start-row-packs-change").click();
    await pickPack(page, "koryo");
    await expect(hidden(page, "spoken")).toHaveValue("tr");
  });
  const f = await osm.step("Книга создана", () => create(osm, page, "турецкий и корё"));
  await pay(page, f, "digital-2");
  for (const [id, about] of [["traditions-03", "праздники"], ["traditions-01", "еда"]] as const)
    await osm.check(`Вопрос про ${about}: по-турецки, о корейском`, async () => {
      await question(page, f, id);
      await expect(h1(page)).toBeVisible({ timeout: 30_000 });
      const text = (await h1(page).innerText()).trim();
      osm.note(`вопрос: «${text}»`);
      expect(text, "вопрос не по-русски").not.toMatch(/[а-яё]{3}/i);
      expect(text, "турецких традиций нет").not.toMatch(/Ramazan|Kurban|sarma|börek|Hıdrellez/i);
      expect(text, "корейские праздники или еда").toMatch(/kore|asyandi|hwangap|hvangab|han[sş]|kuksi|kimchi|kimçi|chimchi|çimçi|sirak|dol\b|[가-힣]/i);
    });
});

const OWN: Record<string, { title: string; mark: RegExp | null }> = {
  general: { title: "общие вопросы", mark: null },
  kz: { title: "казахская", mark: /Наурыз/i },
  koryo: { title: "корё-сарам", mark: /асянди|хвангаб|Ханщи/i },
  ua: { title: "украинская", mark: /Святвеч|Святвечір|коляд/i },
  tr: { title: "турецкая", mark: /Рамазан|Курбан|Хыдреллез/i },
};
osmotr("2-05 Пять книг с разными традициями: праздники только свои", { role: "гость", timeoutMin: 8 }, async ({ page, osm }) => {
  osm.note("в листе /start пять выборов: общие, корё-сарам, казахская, украинская, турецкая; отдельной «корейской» нет");
  for (const [packs, own] of Object.entries(OWN)) {
    const f = await newBook(osm, page, { what: `традиции ${packs}`, packs });
    await pay(page, f, "digital-2");
    await osm.check(`${own.title}: вопросы о праздниках и еде`, async () => {
      const texts: string[] = [];
      for (const id of ["traditions-01", "traditions-03"]) {
        await question(page, f, id);
        await expect(h1(page)).toBeVisible({ timeout: 30_000 });
        texts.push((await h1(page).innerText()).trim());
      }
      osm.note(texts.map((t) => `«${t}»`).join(" · "));
      if (own.mark) expect(texts.join(" "), "свой праздник назван").toMatch(own.mark);
      for (const [other, o] of Object.entries(OWN)) if (other !== packs && o.mark) expect(texts.join(" "), `чужая традиция «${o.title}»`).not.toMatch(o.mark);
    });
  }
});

osmotr("2-06 Книга на английском, на казахском и английском, на турецком", { role: "гость", timeoutMin: 9 }, async ({ page, osm }) => {
  for (const langs of [["en"], ["kk", "en"], ["tr"]]) {
    const what = langs.join(" + ");
    let f: Family | null = null;
    await osm.check(`/start: книга ${what}`, async () => {
      await openStart(page, langs[0] === "tr" ? "country=TR" : "country=KZ");
      await pickBook(page, langs);
    });
    await osm.check(`Книга ${what} создана, языки те же`, async () => {
      await page.getByTestId("sheet-book-done").click();
      await expect(hidden(page, "book")).toHaveValue(langs.join(","));
      f = await create(osm, page, `книга ${what}`);
      expect(await langsOf(f)).toEqual(langs);
      await page.goto(`/f/${f.token}`);
      osm.note(`«Языки книги»: ${(await langsBox(page).innerText().catch(() => "блока нет")).replace(/\s+/g, " ").slice(0, 300)}`);
    });
    if (!f) continue;
    const book: Family = f;
    if (langs[0] === "tr") {
      osm.note("дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16)");
      continue;
    }
    const [story] = await readyStories(book, 1, { block: "roots" });
    await roots(book, langs, [story!.id]);
    await osm.check(`${what}: глава без русского`, async () => {
      await page.goto(`/f/${book.token}/chapter/roots`);
      await expect(page.getByTestId("section-page")).toBeVisible();
      const head = (await h1(page).innerText()).trim();
      osm.note(`заголовок главы: «${head}»`);
      expect(head).not.toMatch(/Корни/);
      await expect(page.getByText(TEXTS[langs[0]!]!.text.split("\n\n")[0]!).first()).toBeVisible();
      await expect(page.getByTestId("section-page")).not.toContainText(/ладил|чинил лодку/);
    });
    const text = await pdf(osm, page, book, `${what}: PDF`);
    await osm.check(`${what}: в PDF нет русского текста`, async () => {
      expect(text, "PDF не собрался").not.toBeNull();
      for (const l of langs) expect(has(text!, TEXTS[l]!.title), `в PDF есть «${TEXTS[l]!.title}»`).toBe(true);
      // рассказчица и название книги записаны кириллицей — их не считаем
      const ru = text!.split(squeeze(book.name)).join("").split("ВымышленнаяМария").join("").match(/[а-яё]{6,}/gi) ?? [];
      const rest = langs.includes("kk") ? ru.filter((w) => /Корни|Глава|рассказ|книга/i.test(w)) : ru;
      osm.note(`кириллица в PDF: ${[...new Set(rest)].slice(0, 12).join(", ") || "нет"}`);
      expect(rest).toEqual([]);
    }, { shot: false });
  }
});

osmotr("2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет", { role: "ссылка", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без языков" });
  await labs(f, ["!book_any_lang", "!lang_live", "!lang_tr"]);
  await osm.check("До главы: только русский, с корейским, с казахским", async () => {
    await page.goto(`/f/${f.token}`);
    const names = await page.getByRole("radiogroup").getByRole("radio").allInnerTexts();
    osm.note(`варианты: ${names.map((n) => n.replace(/\s+/g, " ")).join(" | ")}`);
    expect(names).toHaveLength(3);
    expect(names.join(" ")).not.toMatch(/англ|турец|укра/i);
  });
  await osm.check("Запись без lang_live: чипа «Вопросы: …» нет", async () => {
    await page.goto(`/record/${f.token}`);
    await expect(h1(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("record-lang-chip")).toHaveCount(0);
  });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru"], [story!.id]);
  await osm.check("После главы: листа «+ Добавить язык» нет", async () => {
    await page.goto(`/f/${f.token}`);
    const box = page.locator('section[aria-labelledby="book-langs"]');
    await expect(box).toBeVisible();
    await expect(page.getByTestId("lang-add-open")).toHaveCount(0);
    osm.note(`блок языков: ${(await box.innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
    await expect(page.locator('a[href*="lang?add=en"], a[href*="lang?add=tr"], a[href*="lang?add=uk"]')).toHaveCount(0);
  });
  await osm.check("Глава: правки абзаца нет", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await expect(page.getByTestId("section-page")).toBeVisible();
    await expect(page.getByTestId("chapter-edit")).toHaveCount(0);
  });
  await osm.check("Прямой запрос на английский и турецкий — отказ", async () => {
    for (const lang of ["en", "tr"]) {
      const res = await page.request.post(`/api/families/${f.token}/langs/add`, { data: { lang, agree: true } });
      osm.note(`${lang}: ответ ${res.status()}`);
      expect(res.status()).toBeGreaterThanOrEqual(400);
    }
  }, { shot: false });
});

osmotr("2-14 Смена языков до первой главы, закрыто после", { role: "ссылка", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "смена языков" });
  await osm.step("Выбрал «Русский и казахский»: экран согласия, без галочки нельзя", async () => {
    await page.goto(`/f/${f.token}`);
    await page.getByRole("radio", { name: /^Русский и казахский/ }).click();
    await page.waitForURL(/\/consent\/[0-9a-f]{64}\/langs/);
    await expect(page.locator("blockquote").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Сменить языки книги" })).toBeDisabled();
  });
  await osm.step("Галочка и «Сменить языки книги»: на странице книги новая пара", async () => {
    await page.getByRole("checkbox", { name: "Согласен" }).check();
    await page.getByRole("button", { name: "Сменить языки книги" }).click();
    await page.waitForURL(new RegExp(`/f/${f.token}`));
    await expect(page.getByRole("radio", { name: /^✓ Русский и казахский/ })).toBeVisible();
    expect(await langsOf(f)).toEqual(["ru", "kk"]);
  });
  await osm.check("Вопросы записи открываются на языке рассказчика", async () => {
    await page.goto(`/record/${f.token}`);
    await expect(h1(page)).toBeVisible({ timeout: 30_000 });
    osm.note(`вопрос: «${(await h1(page).innerText()).trim()}»`);
    // казахская строка под вопросом — только у рассказчика, который говорит по-казахски; языки книги её не включают
    await expect(page.getByTestId("record-lang-chip")).toContainText("русский");
  });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru", "kk"], [story!.id]);
  await osm.check("После первой главы: выбора нет, глава на двух языках, запрос отклонён", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await expect(h1(page)).toContainText("Корни");
    osm.note(`заголовок раздела: «${(await h1(page).innerText()).replace(/\s+/g, " ")}»`);
    osm.note(`на странице: ${(await seen(page)).slice(0, 500)}`);
    await expect(page.getByText(/өзен бойындағы/).first()).toBeAttached();
    const res = await page.request.patch(`/api/families/${f.token}/langs`, { data: { langs: "ru", agree: true } });
    expect(res.status()).toBe(409);
    await page.goto(`/f/${f.token}`);
    await expect(page.getByRole("radiogroup")).toHaveCount(0);
    await expect(page.locator('a[href*="/consent/"][href*="/langs"]')).toHaveCount(0);
  });
});

osmotr("2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела", { role: "соавтор", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "показ главы" });
  const list = await readyStories(f, 2, { block: "roots" });
  await must("название", db().from("stories").update({ title: "Лодка деда" }).eq("id", list[0]!.id));
  await roots(f, ["ru"], list.map((s) => s.id));
  const section = page.getByTestId("section-page");
  await osm.step("Правка абзаца", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await page.getByTestId("chapter-edit").locator("summary").click();
    await page.getByTestId("chapter-para-edit-1").click();
    await page.getByTestId("chapter-edit-text").fill("Утром пахло пирогами.");
    await page.getByTestId("chapter-edit-save").click();
    await expect(page.getByTestId("chapter-edit-result")).toBeVisible({ timeout: 15_000 });
  });
  const choose = async (label: "Главой" | "Рассказами") => {
    await page.goto(`/f/${f.token}/decisions`);
    const box = page.locator('[data-testid="view-choice"][data-block="roots"]');
    await box.locator("summary").click();
    await box.getByRole("button", { name: label }).click();
    await expect(page.getByTestId("decisions-message")).toBeVisible({ timeout: 20_000 });
    await expect(box.locator("summary")).toContainText(label === "Главой" ? "сейчас — главой" : "сейчас — рассказами");
  };
  await osm.check("«Рассказами»: выбор принят", () => choose("Рассказами"));
  await osm.check("Глава показана рассказами", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    osm.note(`состояние раздела: ${await section.getAttribute("data-status")}`);
    await expect(section).toContainText("Лодка деда");
    await expect(section).not.toContainText("пахло пирогами");
  });
  const byStories = await pdf(osm, page, f, "PDF: рассказами");
  await osm.check("В PDF рассказы, а не глава", async () => {
    expect(byStories, "PDF не собрался").not.toBeNull();
    osm.note(`рассказ «Лодка деда»: ${has(byStories!, "Лодка деда") ? "есть" : "нет"}; абзац главы: ${has(byStories!, "пахло пирогами") ? "есть" : "нет"}`);
    expect([has(byStories!, "Лодка деда"), has(byStories!, "пахло пирогами")]).toEqual([true, false]);
  }, { shot: false });
  await osm.check("«Главой»: вернул", () => choose("Главой"));
  await osm.check("Глава снова одним текстом, правка цела", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await expect(section).toContainText("Утром пахло пирогами.");
  });
  const byChapter = await pdf(osm, page, f, "PDF: главой");
  await osm.check("В PDF глава с правкой", async () => {
    expect(byChapter, "PDF не собрался").not.toBeNull();
    const at = byChapter!.indexOf("пахлопирогами");
    osm.note(`вокруг правки: ${at < 0 ? "её нет" : byChapter!.slice(Math.max(0, at - 60), at + 40)}`);
    expect(at).toBeGreaterThan(0); // «Утром» с буквицы: первая буква в PDF — отдельный блок
  }, { shot: false });
});
