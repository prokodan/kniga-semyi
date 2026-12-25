// Б3-1, область 1 (docs/qa/COVERAGE.md): строки без своего теста — старт, запись, глава, PDF, доступы.
import { rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Page } from "@playwright/test";
import { spineFor } from "@/content/questions/spine";
import { E2E_ENV } from "../../env";
import { agreeConsent, audioFile, continueAfterChapter, openStartMore, reloadUntil, SAVED_ANY, SAVED_WAIT, skipOwnerEmail } from "../../support";
import { chapters, db, ENGLISH, labs, member, mic, must, newBook, readyStories, seen, type Family } from "../b31";
import { expect, osmotr, type Osm } from "../stand";

const HINT = () => localStorage.setItem("ks:mic-hint-hidden", "1");
const LOST = /Ссылка не открылась/;
const CONSENT = /знает, что (его|её|его \(её\)) рассказ записывается/;

const h1 = (p: Page) => p.getByRole("heading", { level: 1 });
const send = (p: Page) => p.getByRole("button", { name: "Отправить рассказ" });
const createBtn = (p: Page) => p.getByRole("button", { name: "Создать книгу" });
const created = (p: Page) => expect(p.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 60_000 });
const inside = (text: string, from: RegExp, n = 220) => { const at = text.search(from); return at < 0 ? text.slice(0, n) : text.slice(Math.max(0, at - 40), at + n); };

async function flagsOn(page: Page): Promise<string[]> {
  return ((await (await page.request.get("/api/health")).json()) as { flags_on?: string[] }).flags_on ?? [];
}

async function openStart(page: Page, query = "country=KZ") {
  await page.goto(`/start?${query}`);
  await expect(page.locator("form[data-ready]")).toHaveCount(1);
}

async function fillStart(page: Page, osm: Osm, what: string, narrator = "Вымышленная Мария") {
  await page.getByLabel("Имя, как зовут в семье").fill(narrator);
  await page.getByLabel("Как назовём книгу?").fill(osm.bookName(what));
}

/** Токен новой книги из адреса — сразу в секреты. */
function tokenOf(page: Page, osm: Osm): string {
  const token = /\/f\/([0-9a-f]{64})/.exec(page.url())?.[1] ?? "";
  expect(token, "адрес новой книги").not.toBe("");
  osm.secret(token);
  return token;
}

const booksNamed = (name: string) => must<{ id: string; labs: string[]; culture_packs: string[]; book_langs: string[] }[]>("книги", db().from("families").select("id, labs, culture_packs, book_langs").eq("name", name));
const teller = (familyId: string) => must<{ name: string; birth_year: number | null; photo_url: string | null; spoken_langs: string[] }[]>("рассказчик", db().from("storytellers").select("name, birth_year, photo_url, spoken_langs").eq("family_id", familyId));
type Row = { id: string; status: string; duration_sec: number | null; transcript: string | null; parent_story_id: string | null; question_id: string | null };
const stories = (f: { familyId: string }) => must<Row[]>("рассказы", db().from("stories").select("id, status, duration_sec, transcript, parent_story_id, question_id").eq("family_id", f.familyId).order("created_at"));
const told = async (f: { familyId: string }) => (await stories(f)).filter((s) => s.status !== "skipped");

/** Сторож: двигает очередь (сборка PDF и глав), как в жизни раз в минуту. */
const tick = (page: Page) => page.request.post("/api/cron/tick", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 90_000 }).catch(() => undefined);

async function openRecord(page: Page, token: string) {
  await page.goto(`/record/${token}`);
  await expect(h1(page)).toBeVisible({ timeout: 40_000 });
  await page.locator('input[type="file"]').first().waitFor({ state: "attached", timeout: 40_000 });
}

/** Рассказ файлом: 8 с — полный рассказ, на моках без уточнения. */
async function tell(page: Page, sec = 8) {
  await page.locator('input[type="file"]').first().setInputFiles(audioFile("rasskaz.wav", sec));
  await send(page).click();
  await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
}

async function record(page: Page, ms: number) {
  await page.getByRole("button", { name: "Начать запись" }).click();
  await page.waitForTimeout(ms);
  await page.getByRole("button", { name: "Готово" }).click();
  await expect(send(page)).toBeVisible();
}

const ROOTS_RU = "Я родилась в ауле под горами. Нас у родителей было пятеро, я старшая.\n\nБабушка вставала раньше всех и ставила самовар.\n\nОтец уходил с отарой на всё лето, мы ждали его у дороги.";
const ROOTS_KK = "Мен тау бөктеріндегі ауылда тудым. Біз бес едік, мен үлкенімін.\n\nӘжем бәрінен бұрын тұратын.\n\nӘкем жазда мал бағып кететін, біз оны жол бойында күттік.";

/** Книга с собранной главой «Корни» и рассказом следующей главы. */
async function builtBook(osm: Osm, page: Page, what: string): Promise<{ f: Family; ids: string[] }> {
  const f = await newBook(osm, page, { what, book: "ru,kk" });
  const ids = (await readyStories(f, 2, { block: "roots" })).map((s) => s.id);
  await readyStories(f, 1, { block: "childhood" });
  await chapters(f, [
    { lang: "ru", title: "Дом у дороги", text: ROOTS_RU, story_order: ids },
    { lang: "kk", title: "Жол бойындағы үй", text: ROOTS_KK, story_order: ids },
  ]);
  return { f, ids };
}

osmotr("1-06 Цены на сайте и в книге одинаковы", { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
  await osm.step("Открыл «Цены», раскрыл вопросы", async () => {
    const r = await page.goto("/pricing");
    expect(r?.status()).toBe(200);
    await expect(page.getByTestId("pricing-price").first()).toBeVisible();
    for (const q of await page.locator("main details > summary").filter({ visible: true }).all()) await q.click();
    await expect(page.locator("main details[open]").first()).toBeVisible();
  });
  const offers = await page.locator("[data-offer]").evaluateAll((l) => l.map((e) => ({ id: e.getAttribute("data-offer") ?? "", text: (e.querySelector('[data-testid="pricing-price"]')?.textContent ?? "").replace(/\s+/g, " ").trim() })));
  osm.note(`на сайте: ${offers.map((o) => `${o.id} — ${o.text}`).join("; ")}`);
  await osm.check("Кнопка создания ведёт на /start", async () => {
    await page.locator('main a[href^="/start"], [data-offer] a[href^="/start"]').last().click();
    await expect(page).toHaveURL(/\/start/);
  });
  const f = await newBook(osm, page, { what: "цены" });
  let shown = "";
  await osm.step("Экран выбора версии внутри книги", async () => {
    await page.goto(`/checkout/${f.token}`);
    await expect(h1(page)).toBeVisible();
    shown = (await seen(page)).replace(/\D/g, " ").replace(/(\d) (?=\d{3}\b)/g, "$1");
  });
  osm.note(`в книге: ${(await seen(page)).slice(0, 600)}`);
  await osm.check("На «Ценах» есть версии книги с ценой", async () => expect(offers.filter((o) => /^(digital|print)/.test(o.id) && /\d/.test(o.text)).length).toBeGreaterThan(1), { shot: false });
  for (const o of offers.filter((x) => /^(digital|print)/.test(x.id))) {
    const price = /\d[\d\s]*/.exec(o.text)?.[0].replace(/\D/g, "") ?? "";
    await osm.check(`Цена ${o.id} из «Цен» стоит и на оплате`, async () => {
      let text = shown;
      if (!text.includes(price)) {
        await page.goto(`/checkout/${f.token}?plan=${o.id}`);
        await expect(h1(page)).toBeVisible();
        text = (await seen(page)).replace(/\D/g, " ").replace(/(\d) (?=\d{3}\b)/g, "$1");
      }
      expect(text, `ищем ${price}`).toContain(price);
    });
  }
});

osmotr("1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска", { role: "гость", timeoutMin: 3 }, async ({ page, osm }) => {
  for (const doc of ["offer", "refund"])
    await osm.check(`Документ /legal/${doc}`, async () => {
      const r = await page.goto(`/legal/${doc}`);
      expect(r?.status()).toBe(200);
      await expect(page.getByTestId("legal-draft")).toContainText("ждёт юриста");
      expect(((await page.locator(`[data-legal="${doc}"]`).innerText()) ?? "").length, "в документе есть текст").toBeGreaterThan(200);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    });
});

osmotr("1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели", { role: "гость", timeoutMin: 6 }, async ({ page, osm }) => {
  const name = osm.bookName("старт");
  const who = "Вымышленная Анна";
  const filled = async () => {
    await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue(who);
    await expect(page.getByLabel("Год рождения")).toHaveValue("1948");
    await expect(page.getByLabel("Как назовём книгу?")).toHaveValue(name);
  };
  await osm.step("Заполнил имя, год и название", async () => {
    await openStart(page);
    await fillStart(page, osm, "старт", who);
    await openStartMore(page);
    await page.getByLabel("Год рождения").fill("1948");
    await skipOwnerEmail(page);
  });
  osm.note(`карточка start_v3: ${(await page.getByTestId("start-card").count()) ? "есть" : "нет (прежняя форма)"}`);
  await osm.check("1-13 Без галочки книга не создаётся, экран просит её поставить", async () => {
    const b = createBtn(page);
    const off = await b.isDisabled();
    if (!off) await b.click();
    await page.waitForTimeout(1_000);
    osm.note(`кнопка ${off ? "неактивна" : "нажимается"}; подсказка: ${(await page.locator("#consent-hint").allInnerTexts()).join(" ") || "нет"}`);
    await expect(page).toHaveURL(/\/start/);
    await expect(page.locator("#consent-hint")).toBeVisible();
    expect(await booksNamed(name)).toHaveLength(0);
  });
  await osm.check("1-13 Политика открывается отдельно, введённое на месте", async () => {
    const [tab] = await Promise.all([page.context().waitForEvent("page", { timeout: 15_000 }), page.getByTestId("consent-check").getByRole("link").first().click()]);
    await expect(tab).toHaveURL(/\/legal\//);
    await expect(tab.getByTestId("legal-version")).toBeVisible();
    await tab.close();
    await filled();
  });
  await osm.check("1-15 Обновил страницу: введённое на месте", async () => {
    await page.reload();
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await filled();
  });
  await osm.check("1-15 Ушёл на другую страницу и вернулся «Назад»", async () => {
    await page.goto("/pricing");
    await page.goBack();
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await filled();
  });
  await osm.step("1-10 Согласие, «Создать книгу»", async () => {
    await page.getByRole("checkbox", { name: CONSENT }).check();
    await skipOwnerEmail(page);
    await createBtn(page).click();
    await created(page);
    tokenOf(page, osm);
  });
  await osm.check("1-10 Имя, год и название такие, как ввели", async () => {
    const [b] = await booksNamed(name);
    const [t] = await teller(b!.id);
    osm.note(`в книге: ${t?.name}, ${t?.birth_year}; на экране: ${(await seen(page)).slice(0, 300)}`);
    expect([t?.name, t?.birth_year]).toEqual([who, 1948]);
    await expect(page.getByText(name).first()).toBeVisible();
  });
  await osm.check("1-15 После создания /start пустой", async () => {
    await openStart(page);
    await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue("");
    await expect(page.getByLabel("Год рождения")).toHaveValue("");
  });
});

osmotr("1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const owners = async (name: string) => {
    const [b] = await booksNamed(name);
    expect(b, "книга создана").toBeTruthy();
    return must<{ role: string }[]>("участники", db().from("family_members").select("role").eq("family_id", b!.id));
  };
  const go = async (p: Page, what: string, who: string) => {
    await openStart(p);
    await fillStart(p, osm, what);
    await p.getByRole("checkbox", { name: CONSENT }).check();
    if (await p.getByTestId("start-email-later").isVisible()) {
      await p.getByTestId("start-email-later").click();
      await p.getByRole("button", { name: "Указать сейчас" }).click();
    }
    await p.getByTestId("start-email").fill(osm.email(who));
    await createBtn(p).click();
    await expect(p.getByTestId("start-owner-code")).toBeVisible({ timeout: 60_000 });
  };
  await osm.step("«Позже», потом «Указать сейчас», почта, код", async () => {
    await go(page, "почта с кодом", "s-kodom");
    await osm.code(page);
    await created(page);
    tokenOf(page, osm);
  });
  await osm.check("Человек сразу владелец", async () => expect((await owners(osm.bookName("почта с кодом"))).map((r) => r.role)).toContain("owner"));
  const p2 = await osm.person();
  await osm.step("Второй раз: код запросил и пропустил", async () => {
    await go(p2, "почта без кода", "bez-koda");
    await p2.getByText("Подтвердить позже — открыть книгу").click();
    await expect(p2).toHaveURL(/\/f\/[0-9a-f]{64}/, { timeout: 60_000 });
    tokenOf(p2, osm);
  }, { page: p2 });
  await osm.check("Книга создана, владельца пока нет", async () => {
    const roles = (await owners(osm.bookName("почта без кода"))).map((r) => r.role);
    osm.note(`роли: ${roles.join(", ") || "нет"}; на экране: ${inside(await seen(p2), /почт|владел/i)}`);
    expect(roles).not.toContain("owner");
  }, { page: p2 });
});

osmotr("1-14 Фото на /start: не картинка, больше 4 МБ, обычное", { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
  const input = page.locator('input[name="photoFile"]');
  const picture = async (w: number, h: number) => {
    const b64 = await page.evaluate(([cw, ch]) => {
      const c = document.createElement("canvas");
      c.width = cw!;
      c.height = ch!;
      const g = c.getContext("2d")!;
      const d = g.createImageData(cw!, ch!);
      for (let i = 0; i < d.data.length; i++) d.data[i] = i % 4 === 3 ? 255 : Math.floor(Math.random() * 256);
      g.putImageData(d, 0, 0);
      return c.toDataURL("image/png").split(",")[1]!;
    }, [w, h]);
    return Buffer.from(b64, "base64");
  };
  await osm.step("Заполнил форму", async () => { await openStart(page); await fillStart(page, osm, "фото"); });
  for (const [what, file] of [
    ["текстовый файл", { name: "zametka.txt", mimeType: "text/plain", buffer: Buffer.from("это не фото") }],
    ["битая картинка", { name: "foto.jpg", mimeType: "image/jpeg", buffer: Buffer.from("это не фото") }],
  ] as const)
    await osm.check(`Выбрал негодный файл (${what}): понятное сообщение`, async () => {
      await input.setInputFiles(file);
      await expect(page.getByText(/Это фото не получилось открыть/)).toBeVisible({ timeout: 15_000 });
      await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue("Вымышленная Мария");
    });
  await osm.check("Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло", async () => {
    const big = await picture(1700, 1300);
    osm.note(`размер снимка: ${(big.length / 1024 / 1024).toFixed(1)} МБ`);
    expect(big.length).toBeGreaterThan(4 * 1024 * 1024);
    await input.setInputFiles({ name: "bolshoe.png", mimeType: "image/png", buffer: big });
    await expect(page.getByAltText("Фото рассказчика")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Это фото не получилось открыть/)).toBeHidden();
  });
  await osm.check("Поменял на обычный снимок", async () => {
    await input.setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: await picture(400, 400) });
    await expect(page.getByAltText("Фото рассказчика")).toBeVisible({ timeout: 15_000 });
  });
  await osm.step("Создал книгу", async () => { await agreeConsent(page); await createBtn(page).click(); await created(page); tokenOf(page, osm); });
  await osm.check("Фото сохранилось и видно на странице книги", async () => {
    const [b] = await booksNamed(osm.bookName("фото"));
    expect((await teller(b!.id))[0]?.photo_url, "фото у рассказчика").toBeTruthy();
    await page.reload();
    const shown = await page.locator("img").evaluateAll((l) => (l as HTMLImageElement[]).map((i) => ({ alt: i.alt, ok: i.complete && i.naturalWidth > 0, data: /api\/media|storage|photo|^data:|^blob:/.test(i.currentSrc || i.src) })));
    osm.note(`картинки: ${shown.map((i) => `«${i.alt}» ${i.ok ? "видна" : "не загрузилась"}${i.data ? " (файл семьи)" : ""}`).join("; ") || "нет"}`);
    expect(shown.some((i) => i.ok && i.data), "фото семьи на странице").toBe(true);
  });
});

osmotr("1-16 «Создать книгу» дважды и без сети", { role: "гость", timeoutMin: 6 }, async ({ page, osm }) => {
  await osm.step("Два быстрых нажатия", async () => {
    await openStart(page);
    await fillStart(page, osm, "двойное");
    await agreeConsent(page);
    await createBtn(page).dblclick();
    await created(page);
    tokenOf(page, osm);
  });
  await osm.check("Книга одна", async () => expect(await booksNamed(osm.bookName("двойное"))).toHaveLength(1));
  await osm.step("Нажал без сети", async () => {
    await openStart(page);
    await fillStart(page, osm, "без сети");
    await agreeConsent(page);
    await page.context().setOffline(true);
    await createBtn(page).click();
    await page.waitForTimeout(3_000);
  });
  await osm.check("Экран говорит об ошибке, введённое на месте", async () => {
    const text = await seen(page);
    osm.note(`на экране: ${inside(text, /Failed|Load failed|Нет связи|Не получилось|интернет/)}${ENGLISH.test(text) ? " — ошибка по-английски (П-02)" : ""}`);
    expect(ENGLISH.test(text) || /Нет связи|Не получилось|интернет/.test(text), "об ошибке сказано").toBe(true);
    await expect(page.getByLabel("Как назовём книгу?")).toHaveValue(osm.bookName("без сети"));
  });
  await osm.check("Сеть вернулась: повтор создаёт одну книгу", async () => {
    await page.context().setOffline(false);
    await createBtn(page).click();
    await created(page);
    tokenOf(page, osm);
    expect(await booksNamed(osm.bookName("без сети"))).toHaveLength(1);
  });
  await page.context().setOffline(false);
});

osmotr("1-11 1-19 /start без новой карточки и без шага «Страна»", { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
  let on: string[] = [];
  await osm.step("Какие флаги включены", async () => { on = await flagsOn(page); }, { shot: false });
  const [card, gate, region] = ["start_v3", "country_gate_v1", "family_region"].map((n) => on.includes(n));
  osm.note(`start_v3 ${card ? "вкл" : "выкл"}, country_gate_v1 ${gate ? "вкл" : "выкл"}, family_region ${region ? "вкл" : "выкл"}`);
  if (card && gate) return osm.note("обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт");
  await osm.step("Открыл /start", async () => { await openStart(page, gate ? "country=KZ" : ""); await fillStart(page, osm, "старая форма"); });
  if (!gate)
    await osm.check("1-19 Отдельного шага «Страна» нет", async () => {
      await expect(page.getByTestId("start-country-step")).toHaveCount(0);
      osm.note(`поле страны в форме: ${await page.getByTestId("start-region").count()}`);
      await expect(page.getByTestId("start-region")).toHaveCount(region ? 1 : 0);
    });
  let kz = false;
  if (!card)
    await osm.check("1-11 Списки языков и традиций, строка итога", async () => {
      await page.getByRole("checkbox", { name: "Казахская" }).check();
      kz = true;
      await expect(page.getByTestId("start-summary")).toHaveText("Рассказ: по-русски · Книга: русский и казахский");
    });
  await osm.step("Создал книгу", async () => { await agreeConsent(page); await createBtn(page).click(); await created(page); tokenOf(page, osm); });
  if (kz)
    await osm.check("1-11 У книги выбранные языки и традиции", async () => {
      const [b] = await booksNamed(osm.bookName("старая форма"));
      const [t] = await teller(b!.id);
      osm.note(`книга: ${b!.book_langs.join(", ")}; традиции: ${b!.culture_packs.join(", ")}; рассказ: ${t?.spoken_langs.join(", ")}`);
      expect(b!.book_langs).toEqual(["ru", "kk"]);
      expect(b!.culture_packs).toContain("kz");
      expect(t?.spoken_langs[0]).toBe("ru");
    });
});

osmotr("1-20 Приглашение команды: годное и негодное", { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
  osm.secret(E2E_ENV.TEAM_INVITE_SECRET);
  await osm.step("Годное приглашение: видно «По приглашению команды»", async () => {
    await openStart(page, `country=KZ&invite=${E2E_ENV.TEAM_INVITE_SECRET}`);
    osm.secret((await page.locator('input[name="invite"]').getAttribute("value")) ?? "");
    await expect(page.getByText(/По приглашению команды/)).toBeVisible();
  });
  await osm.step("Создал книгу", async () => { await fillStart(page, osm, "приглашение"); await agreeConsent(page); await createBtn(page).click(); await created(page); tokenOf(page, osm); });
  await osm.check("У книги условия приглашения", async () => {
    const [b] = await booksNamed(osm.bookName("приглашение"));
    osm.note(`флаги книги: ${b!.labs.join(", ") || "нет"}`);
    expect(b!.labs.length).toBeGreaterThan(0);
  });
  for (const [what, bad] of [["неверное", "wrong"], ["просроченный билет", "1000000000.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"]] as const)
    await osm.check(`Негодное приглашение (${what}): обычный старт`, async () => {
      const r = await page.goto(`/start?country=KZ&invite=${bad}`);
      expect(r?.status() ?? 0).toBeLessThan(500);
      await expect(createBtn(page)).toBeVisible();
      await expect(page.getByText(/По приглашению команды/)).toHaveCount(0);
    });
});

osmotr("1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет", { role: "читатель", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "читатель" });
  await readyStories(f, 2);
  const other = await newBook(osm, page, { what: "чужая книга" });
  await readyStories(other, 1);
  await osm.step("Обе книги собраны в PDF", async () => {
    for (const b of [f, other]) {
      const r = await page.request.post(`/api/books/${b.familyId}/build`, { headers: { "x-family-token": b.token }, data: {}, timeout: 90_000 });
      expect(r.status(), await r.text()).toBe(200);
    }
  }, { shot: false });
  const v = await member(osm, f, "viewer");
  await osm.check("1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет", async () => {
    await v.page.goto(`/record/${v.token}`);
    await expect(v.page.getByText("Вы читатель этой книги")).toBeVisible();
    await expect(v.page.getByRole("button", { name: /Начать запись|Записать/ })).toHaveCount(0);
    await expect(v.page.locator('input[type="file"]')).toHaveCount(0);
  }, { page: v.page });
  await osm.check("1-22 Книга читается", async () => {
    await v.page.goto(`/f/${v.token}`);
    await expect(v.page.getByTestId("toc")).toBeVisible();
    osm.note(`действия записи на странице книги: ${(await v.page.locator("main a:visible, main button:visible").allInnerTexts()).filter((t) => /запис/i.test(t)).join(" · ") || "нет"}`);
  }, { page: v.page });
  const headers = { "x-family-token": v.token };
  for (const [url, data] of [
    ["/api/sessions", { familyId: f.familyId, storytellerId: f.storytellerId, mode: "family" }],
    ["/api/upload-url", { storytellerId: f.storytellerId, kind: "story", mime: "audio/wav" }],
    ["/api/stories", { storytellerId: f.storytellerId, path: `${f.familyId}/${f.storytellerId}/story-x.wav`, questionId: "roots-01", block: "roots", durationSec: 8 }],
  ] as const)
    await osm.check(`1-22 Прямой запрос на запись ${url}: отказ 403`, async () => {
      const r = await v.page.request.post(url, { headers, data });
      osm.note(`ответ ${r.status()}: ${(await r.text()).slice(0, 160)}`);
      expect(r.status()).toBe(403);
    }, { shot: false });
  await osm.check("1-22 Рассказов не прибавилось", async () => expect(await stories(f)).toHaveLength(2), { shot: false });
  await osm.check("1-57 Читатель скачивает свою книгу", async () => {
    await v.page.goto(`/book/${v.token}`);
    const href = await v.page.getByRole("link", { name: "Скачать PDF" }).getAttribute("href");
    await osm.pdf(href!, v.page);
  }, { page: v.page });
  await osm.check("1-57 PDF чужой книги по её номеру не отдаётся", async () => {
    const own = await v.page.request.get(`/api/books/${other.familyId}/pdf?token=${v.token}`);
    const none = await v.page.request.get(`/api/books/${other.familyId}/pdf`);
    osm.note(`со своим ключом ${own.status()}, без ключа ${none.status()}`);
    expect([401, 403, 404]).toContain(own.status());
    expect([401, 403, 404]).toContain(none.status());
  }, { shot: false });
});

osmotr("1-23 Неверный ключ, без ключа, чужой рассказ", { role: "гость", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "своя", narrator: "Вымышленная Мария" });
  const other = await newBook(osm, page, { what: "чужая", narrator: "Вымышленный Незнакомец" });
  const [alien] = await readyStories(other, 1);
  const bad = "0123456789abcdef".repeat(4);
  const none = crypto.randomUUID();
  const cases: [string, string][] = [
    ["книга с неверным ключом", `/f/${bad}`],
    ["запись с неверным ключом", `/record/${bad}`],
    ["PDF с неверным ключом", `/book/${bad}`],
    ["глава с неверным ключом", `/f/${bad}/chapter/roots`],
    ["рассказ с неверным ключом", `/chapter/${alien!.id}?token=${bad}`],
    ["рассказ без ключа", `/chapter/${alien!.id}`],
    ["книга без ключа", "/f"],
    ["запись без ключа", "/record"],
    ["чужой рассказ со своим ключом", `/chapter/${alien!.id}?token=${f.token}`],
    ["несуществующий рассказ", `/chapter/${none}?token=${f.token}`],
    ["несуществующая глава", `/f/${f.token}/chapter/net-takoy`],
  ];
  for (const [what, url] of cases)
    await osm.check(`Открыл: ${what}`, async () => {
      const r = await page.goto(url);
      const text = await seen(page);
      const home = await page.locator('a[href="/"]').count();
      osm.note(`ответ ${r?.status()}; ${text.slice(0, 200)}; ссылок на главную: ${home}, кнопка «На главную»: ${(await page.getByRole("link", { name: "На главную" }).count()) ? "есть" : "нет"}`);
      expect(r?.status() ?? 0).toBeLessThan(500);
      expect(text, "имя чужой семьи").not.toContain("Незнакомец");
      expect(LOST.test(text) || /не наш|нет такой|не найден/i.test(text), "сказано, что не открылось").toBe(true);
      await expect(page.locator("audio")).toHaveCount(0);
    });
});

osmotr("1-27 «Записать заново»: уходит только вторая запись", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  await mic(page, 8);
  await page.addInitScript(HINT);
  const f = await newBook(osm, page, { what: "заново" });
  const posts: { durationSec?: number }[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && new URL(r.url()).pathname === "/api/stories") posts.push((r.postDataJSON() ?? {}) as { durationSec?: number }); });
  await osm.step("Записал 12 секунд, «Готово»", async () => { await openRecord(page, f.token); await record(page, 12_000); });
  await osm.step("«Записать заново», записал 5 секунд", async () => { await page.getByRole("button", { name: "Записать заново" }).click(); await record(page, 5_000); });
  await osm.step("Отправил", async () => { await send(page).click(); await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT); });
  await osm.check("Отправлена одна запись — вторая", async () => {
    const rows = (await told(f)).filter((s) => !s.parent_story_id);
    osm.note(`запросов ${posts.length}, длина в запросе ${posts.map((p) => p.durationSec).join(", ")}; в книге: ${rows.map((s) => `${s.duration_sec} с`).join(", ")}`);
    expect(posts).toHaveLength(1);
    expect(rows).toHaveLength(1);
    expect(posts[0]?.durationSec ?? 0, "длина второй записи, не первой").toBeLessThan(10);
  });
  await osm.check("Первая запись не всплыла как черновик", async () => {
    await openRecord(page, f.token);
    await page.waitForTimeout(3_000);
    await expect(page.getByText(/не успели отправить/)).toHaveCount(0);
  });
});

osmotr("1-29 Загрузить картинку и файл больше 50 МБ", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "файлы" });
  const input = page.locator('input[type="file"]').first();
  let q = "";
  await osm.step("Открыл запись", async () => { await openRecord(page, f.token); q = (await h1(page).innerText()).trim(); });
  await osm.check("Выбрал картинку: «Это не похоже на аудиозапись»", async () => {
    await input.setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgo=", "base64") });
    await expect(page.getByText(/Это не похоже на аудиозапись/)).toBeVisible({ timeout: 15_000 });
    await expect(h1(page)).toHaveText(q);
  });
  const big = path.join(tmpdir(), `osm-b31-${crypto.randomUUID()}.wav`);
  await osm.check("Выбрал звук больше 50 МБ: «Файл больше 50 МБ»", async () => {
    writeFileSync(big, Buffer.alloc(51 * 1024 * 1024));
    await input.setInputFiles(big);
    await expect(page.getByText(/Файл больше 50 МБ/)).toBeVisible({ timeout: 30_000 });
    await expect(h1(page)).toHaveText(q);
  });
  rmSync(big, { force: true });
  await osm.check("Выбрал хороший файл: отправился", async () => {
    await tell(page);
    expect(await told(f)).toHaveLength(1);
  });
});

osmotr("1-33 Отправка без сети и повтор", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  await mic(page, 8);
  await page.addInitScript(HINT);
  const f = await newBook(osm, page, { what: "отправка без сети" });
  await osm.step("Записал ответ", async () => { await openRecord(page, f.token); await record(page, 7_000); });
  await osm.step("Выключил сеть, «Отправить рассказ»", async () => { await page.context().setOffline(true); await send(page).click(); });
  await osm.check("Понятное сообщение, запись не пропала", async () => {
    await expect(page.getByText(/интернет|Нет связи|Не получилось отправить/i).first()).toBeVisible({ timeout: 60_000 });
    const text = await seen(page);
    osm.note(`на экране: ${inside(text, /интернет|Нет связи|Не получилось/i)}`);
    expect(text).not.toMatch(ENGLISH);
    await expect(send(page)).toBeVisible();
  });
  await osm.check("Сеть вернулась, нажал ещё раз: отправлено один раз", async () => {
    await page.context().setOffline(false);
    if (await send(page).isVisible()) await send(page).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    await page.waitForTimeout(3_000);
    expect((await told(f)).filter((s) => !s.parent_story_id)).toHaveLength(1);
  });
  await page.context().setOffline(false);
});

osmotr("1-36 «Вернуться позже»: продолжить на этом и на другом телефоне", { role: "рассказчик", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "вернуться позже" });
  let first = "", second = "";
  await osm.step("Ответил на первый вопрос", async () => {
    await openRecord(page, f.token);
    first = (await h1(page).innerText()).trim();
    await tell(page);
    await continueAfterChapter(page, { not: first });
    await expect(h1(page)).not.toHaveText(first, { timeout: 60_000 });
    second = (await h1(page).innerText()).trim();
  });
  await osm.step("Нажал «Вернуться позже»", async () => { await page.getByTestId("record-later").click(); await page.waitForTimeout(4_000); });
  osm.note(`после нажатия: ${(await seen(page)).slice(0, 400)}`);
  let here = "";
  const reopen = async (p: Page) => {
    await openRecord(p, f.token);
    const q = (await h1(p).innerText()).trim();
    const text = await seen(p);
    osm.note(`был вопрос «${second}», теперь «${q}»; слова о продолжении: ${/(Продолжим[^.]*\.|вернёмся к этому[^.]*\.|С возвращением[^.]*\.)/i.exec(text)?.[0] ?? "нет"}`);
    expect(q, "на отвеченный вопрос не вернулись").not.toBe(first);
    return { q, text };
  };
  await osm.check("Открыл ссылку снова на этом телефоне", async () => { const r = await reopen(page); here = r.q; expect(r.text).toMatch(/Продолжим|остановились|вернёмся|возвращени/i); });
  const p2 = await osm.person();
  await osm.check("Открыл на другом телефоне: то же место", async () => { const r = await reopen(p2); expect(r.q).toBe(here); expect(r.text).toMatch(/Продолжим|остановились|вернёмся|возвращени/i); }, { page: p2 });
  await osm.check("Ответ в книге один", async () => expect((await told(f)).filter((s) => s.transcript || s.status !== "skipped")).toHaveLength(1), { page: p2 });
});

osmotr("1-39 Долгое ожидание: «Дальше, не ждать»", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "ожидание" });
  let q = "";
  await osm.step("Отправил ответ, расшифровка «зависла»", async () => {
    await openRecord(page, f.token);
    q = (await h1(page).innerText()).trim();
    await page.route(/\/api\/sessions\/[^/]+\/answer/, (r) => r.fulfill({ status: 409, json: { error: "not_ready", message: "История ещё расшифровывается" } }));
    await page.locator('input[type="file"]').first().setInputFiles(audioFile("rasskaz.wav", 8));
    await send(page).click();
  });
  const go = page.getByRole("button", { name: "Дальше, не ждать" });
  await osm.step("Появилась кнопка «Дальше, не ждать»", async () => {
    const from = Date.now();
    await expect(go).toBeVisible({ timeout: 45_000 });
    osm.note(`кнопка через ${Math.round((Date.now() - from) / 1000)} с после отправки; на экране: ${(await seen(page)).slice(0, 260)}`);
  });
  await osm.check("Ведёт к следующему вопросу, рассказ сохранён", async () => {
    await go.click();
    await continueAfterChapter(page, { not: q });
    await expect(h1(page)).not.toHaveText(q, { timeout: 60_000 });
    expect(await told(f)).toHaveLength(1);
  });
});

osmotr("1-43 Рассказчик у стены оплаты: платит владелец", { role: "рассказчик", timeoutMin: 9 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "стена рассказчика" });
  await readyStories(f, 1, { block: "roots" });
  await must("темы «Корней» пройдены", db().from("stories").insert(
    spineFor(["general", "kz"]).filter((i) => i.block === "roots" && !i.newQuestion && i.questions[0]).map((i) => ({ family_id: f.familyId, storyteller_id: f.storytellerId, block: i.block, question_id: i.questions[0]!, transcript: "Не хочу об этом.", status: "skipped" })),
  ));
  await member(osm, f, "owner");
  const n = await member(osm, f, "narrator");
  const wall = n.page.getByRole("heading", { name: "Глава «Корни» записана" });
  await osm.step("Рассказчик записывает до стены оплаты", async () => {
    await n.page.goto(`/record/${n.token}`);
    for (let i = 0; i < 10; i++) {
      await expect(wall.or(h1(n.page)).first()).toBeVisible({ timeout: 60_000 });
      await n.page.waitForTimeout(1_500);
      if (await wall.isVisible()) break;
      const q = (await h1(n.page).innerText()).trim();
      await tell(n.page);
      await expect(wall.or(h1(n.page).filter({ hasNotText: q })).or(n.page.getByRole("button", { name: /^(Следующий вопрос|Дальше)$/ })).first()).toBeVisible({ timeout: 90_000 });
      if (!(await wall.isVisible())) await continueAfterChapter(n.page, { not: q, timeout: 90_000 });
    }
    await expect(wall).toBeVisible();
  }, { page: n.page });
  const before = (await told(f)).length;
  await osm.check("Открыл выбор версии: заплатить нельзя, сказано, что платит владелец", async () => {
    await n.page.locator('a[href*="/checkout/"]').or(n.page.getByRole("button", { name: /Выбрать/ })).first().click();
    await expect(n.page).toHaveURL(/\/checkout\//);
    await expect(n.page.getByTestId("owner-pays")).toBeVisible();
    osm.note(`на экране: ${(await seen(n.page)).slice(0, 400)}`);
    await expect(n.page.getByRole("button", { name: /Оплатить/ })).toHaveCount(0);
  }, { page: n.page });
  await osm.check("Прямой запрос оплаты от рассказчика отклонён", async () => {
    const r = await n.page.request.post("/api/checkout", { headers: { "x-family-token": n.token }, data: { plan: "digital-3", extras: [], idempotencyKey: crypto.randomUUID() } });
    osm.note(`ответ ${r.status()}: ${(await r.text()).slice(0, 160)}`);
    expect([401, 403]).toContain(r.status());
  }, { page: n.page, shot: false });
  await osm.check("Вернулся к книге: рассказы на месте", async () => {
    await n.page.goto(`/f/${n.token}`);
    await expect(n.page.getByTestId("toc")).toBeVisible();
    expect(await told(f)).toHaveLength(before);
  }, { page: n.page });
});

osmotr("1-46 Плашка «Тестовый запуск» выключена у книги", { role: "семья", timeoutMin: 4 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "плашка" });
  const slot = page.getByTestId("feedback-slot");
  await osm.step("Флаг как есть", async () => { await page.goto(`/f/${f.token}`); await expect(h1(page)).toBeVisible(); });
  osm.note(`плашка: ${await page.getByTestId("test-banner").count()}, «Сообщить о проблеме»: ${await slot.count()}`);
  await labs(f, ["!test_banner"]);
  await osm.check("Флаг выключен: плашки нет", async () => { await page.goto(`/f/${f.token}`); await expect(h1(page)).toBeVisible(); await expect(page.getByTestId("test-banner")).toHaveCount(0); });
  await osm.check("Есть ли у семьи другой путь пожаловаться", async () => {
    const links = await page.locator("a:visible").evaluateAll((l) => l.map((a) => `${(a.textContent ?? "").trim()} → ${(a.getAttribute("href") ?? "").replace(/[0-9a-f]{16,}/g, "…")}`));
    const ways = links.filter((x) => /mailto:|t\.me|wa\.me|contacts|помощ|поддерж|напис/i.test(x));
    osm.note(`«Сообщить о проблеме»: ${(await slot.count()) ? "осталась" : "пропала"}; другие пути: ${ways.join(" · ") || "нет"}`);
    expect((await slot.count()) + ways.length, "хоть один путь пожаловаться").toBeGreaterThan(0);
  });
});

osmotr("1-48 Глава не собралась: «Перезапустить сборку»", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "перезапуск" });
  const [s] = await readyStories(f, 1, { block: "roots", status: "failed", extra: { text_ru: null, title: null, quote: null, error: "ИИ не ответил вовремя" } });
  const was = (await stories(f))[0]!;
  await osm.step("Открыл рассказ: «Глава пока не собралась»", async () => {
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    await expect(page.getByRole("heading", { name: "Глава пока не собралась" })).toBeVisible();
    await expect(page.getByText(/Запись сохранена/)).toBeVisible();
  });
  osm.note(`на экране: ${(await seen(page)).slice(0, 300)}`);
  await osm.step("Нажал «Перезапустить сборку»", async () => { await page.getByRole("button", { name: "Перезапустить сборку" }).click(); });
  await osm.check("Глава собралась", async () => {
    await expect.poll(async () => (await stories(f))[0]?.status, { timeout: 90_000, intervals: [2_000] }).toBe("ready");
    await expect(page.getByRole("button", { name: "Перезапустить сборку" })).toBeHidden({ timeout: 30_000 });
    await expect(page.getByRole("link", { name: /Исправить имена и даты/ })).toBeVisible({ timeout: 30_000 });
  });
  await osm.check("Второй копии нет, слова рассказчика те же", async () => {
    const now = await stories(f);
    expect(now).toHaveLength(1);
    expect(now[0]!.transcript).toBe(was.transcript);
  }, { shot: false });
});

osmotr("1-51 Дополнение к готовой главе: пересобрать и «Вписать руками»", { role: "рассказчик", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "дополнение" });
  const answer = "Самовар был медный, его привёз прадед.";
  const add = { followups: [{ question: "А какой был самовар?", answer }], addition_pending: true };
  const [plain] = await readyStories(f, 1, { block: "roots", extra: add });
  const [edited] = await readyStories(f, 1, { block: "childhood" });
  const banner = page.getByText("✦ Есть новое дополнение");
  const pending = async (id: string) => (await must<{ addition_pending: boolean; text_ru: string | null }[]>("рассказ", db().from("stories").select("addition_pending, text_ru").eq("id", id)))[0]!;
  await osm.step("Готовая глава без правок: видно дополнение", async () => {
    await page.goto(`/chapter/${plain!.id}?token=${f.token}`);
    await expect(banner).toBeVisible();
    await expect(page.locator("blockquote").filter({ hasText: answer })).toBeVisible();
  });
  await osm.check("«Пересобрать главу с дополнением»: плашка ушла", async () => {
    await page.getByRole("button", { name: "Пересобрать главу с дополнением" }).click();
    await expect.poll(async () => (await pending(plain!.id)).addition_pending, { timeout: 90_000, intervals: [2_000] }).toBe(false);
    await reloadUntil(page, async () => { await expect(page.getByRole("link", { name: /Исправить имена и даты/ })).toBeVisible({ timeout: 2_000 }); await expect(banner).toBeHidden(); });
  });
  const edit = async (label: string, change: (was: string) => string) => {
    const box = page.getByLabel(label, { exact: true });
    await box.fill(change(await box.inputValue()));
    await page.getByRole("button", { name: "Сохранить", exact: true }).click();
    const yes = page.getByRole("button", { name: "Да, сохранить" });
    await yes.click();
    await page.waitForURL(/\/chapter\//, { timeout: 40_000 });
  };
  await osm.step("Вторую главу поправил руками, потом пришло дополнение", async () => {
    await page.goto(`/draft/${edited!.id}?token=${f.token}`);
    await edit("Заголовок главы", (t) => `${t} · моя правка`);
    await expect.poll(async () => (await stories(f)).find((s) => s.id === edited!.id)?.status, { timeout: 90_000, intervals: [2_000] }).toBe("ready");
    await must("дополнение", db().from("stories").update(add).eq("id", edited!.id));
    await page.goto(`/chapter/${edited!.id}?token=${f.token}`);
    await expect(banner).toBeVisible();
    await expect(page.getByText(/Вы уже правили эту главу/)).toBeVisible();
  });
  await osm.check("Пересборка переспрашивает «Точно пересобрать?»", async () => {
    await page.getByRole("button", { name: "Пересобрать главу с дополнением" }).click();
    await expect(page.getByText(/Точно пересобрать\?/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Всё равно пересобрать" })).toBeVisible();
    expect((await pending(edited!.id)).addition_pending, "без второго нажатия ничего не началось").toBe(true);
  });
  await osm.step("«Вписать руками»: дописал в текст и сохранил", async () => {
    await page.getByRole("link", { name: "Вписать руками" }).click();
    await page.waitForURL(/\/draft\//);
    osm.note(`на экране правки дополнение ${(await seen(page)).includes(answer) ? "видно" : "не видно"}`);
    await edit("Текст главы", (t) => `${t}\n\n${answer}`);
  });
  await osm.check("Вписанное в главе, своя правка цела, плашка ушла", async () => {
    await reloadUntil(page, async () => { await expect(page.getByRole("link", { name: /Исправить имена и даты/ })).toBeVisible({ timeout: 2_000 }); });
    const now = await pending(edited!.id);
    osm.note(`плашка после сохранения: ${now.addition_pending ? "осталась" : "ушла"}`);
    expect(now.text_ru ?? "").toContain(answer);
    await expect(page.getByText(/моя правка/).first()).toBeVisible();
    await expect(banner).toBeHidden();
  });
});

osmotr("1-52 Собранная глава: языки, голос, переходы, дозапись", { role: "рассказчик", timeoutMin: 9 }, async ({ page, osm }) => {
  const { f } = await builtBook(osm, page, "глава");
  await must("голос", db().from("stories").update({ audio_url: `${f.familyId}/${f.storytellerId}/story-net.wav` }).eq("family_id", f.familyId));
  const look = async (p: Page, token: string) => {
    await p.goto(`/f/${token}/chapter/roots`);
    const sec = p.getByTestId("section-page");
    await expect(sec).toHaveAttribute("data-status", "chapter");
    await expect(sec).toContainText("Нас у родителей было пятеро");
    await expect(p.getByTestId("back-to-toc")).toBeVisible();
    await expect(p.getByTestId("next-chapter")).toBeVisible();
    await expect(p.getByTestId("listen-chapter")).toBeVisible();
  };
  await osm.step("Открыл главу «Корни»", () => look(page, f.token));
  await osm.check("Переключил язык на казахский", async () => {
    await page.getByTestId("chapter-langs").locator('[role="tab"][aria-selected="false"]').first().click();
    await expect(page.getByText(/Біз бес едік/)).toBeVisible();
  });
  await osm.check("«Послушать главу» открывает страницу голосов", async () => {
    await page.getByTestId("listen-chapter").click();
    await expect(page).not.toHaveURL(/\/chapter\/roots$/);
    osm.note(`открылось: ${(await seen(page)).slice(0, 240)}`);
    expect(await seen(page)).not.toMatch(LOST);
  });
  await osm.check("«Следующая глава →» и «← Оглавление»", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await page.getByTestId("next-chapter").click();
    await expect(page).toHaveURL(/\/chapter\/childhood/);
    await page.getByTestId("back-to-toc").click();
    await expect(page).toHaveURL(/\/f\/[0-9a-f]{64}(#.*)?$/);
    await expect(page.getByTestId("toc")).toBeVisible();
  });
  await osm.step("Дозаписал рассказ в «Корни»", async () => {
    await openRecord(page, f.token);
    await tell(page);
    await expect.poll(async () => (await stories(f)).filter((s) => s.status === "ready").length, { timeout: 120_000, intervals: [3_000] }).toBeGreaterThanOrEqual(4);
  });
  const block = await must<{ block: string }[]>("раздел", db().from("stories").select("block").eq("family_id", f.familyId).order("created_at", { ascending: false }).limit(1));
  osm.note(`новый рассказ попал в раздел «${block[0]?.block}»`);
  await osm.check("Видно «Записано после сборки…» или ход новой сборки", async () => {
    await page.goto(`/f/${f.token}/chapter/${block[0]?.block ?? "roots"}`);
    const later = page.getByText(/Записано после сборки главы/);
    const going = page.getByTestId("chapter-progress");
    await tick(page);
    await reloadUntil(page, () => expect(later.or(going).first()).toBeVisible({ timeout: 3_000 }), 90_000);
    osm.note(`«Записано после сборки»: ${await later.count()}; ход сборки: ${(await going.count()) ? await going.innerText() : "нет"}`);
  });
  for (const role of ["owner", "editor"] as const) {
    const m = await member(osm, f, role);
    await osm.check(`Та же глава: ${role === "owner" ? "владелец" : "соавтор"}`, () => look(m.page, m.token), { page: m.page });
  }
});

osmotr("1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка", { role: "владелец", timeoutMin: 9 }, async ({ page, osm }) => {
  const empty = await newBook(osm, page, { what: "без глав" });
  await osm.check("1-56 Книга без глав: экран объясняет, чего не хватает", async () => {
    await page.goto(`/book/${empty.token}`);
    await expect(page.getByText(/Запишите первый рассказ/)).toBeVisible();
    await expect(page.getByRole("button", { name: /^Собрать/ })).toBeDisabled();
  });
  const { f, ids } = await builtBook(osm, page, "PDF");
  const build = page.getByRole("button", { name: /^(Собрать|Пересобрать)/ });
  const open = page.getByRole("link", { name: "Открыть книгу (PDF)" });
  const done = async () => {
    for (let i = 0; i < 40; i++) {
      const st = (await (await page.request.get(`/api/books/${f.familyId}/build`, { headers: { "x-family-token": f.token } })).json()) as { status?: string; has_pdf?: boolean; error?: string | null };
      if (st.status === "ready" && st.has_pdf) return;
      if (st.status === "failed") throw new Error(`сборка не удалась: ${st.error ?? ""}`);
      await tick(page);
      await page.waitForTimeout(2_000);
    }
    throw new Error("PDF не собрался");
  };
  await osm.step("1-56 Нажал сборку без сети", async () => {
    await page.goto(`/book/${f.token}`);
    await expect(build).toBeEnabled();
    await page.context().setOffline(true);
    await build.click();
  });
  await osm.check("1-56 Сообщение о связи, можно нажать ещё раз", async () => {
    await expect(page.getByText(/Нет связи/)).toBeVisible({ timeout: 20_000 });
    await expect(build).toBeEnabled();
  });
  await page.context().setOffline(false);
  let posts = 0;
  page.on("request", (r) => { if (r.method() === "POST" && /\/api\/books\/[^/]+\/build/.test(r.url())) posts++; });
  await osm.step("1-55 1-56 Нажал «Собрать» дважды, виден ход", async () => {
    await page.goto(`/book/${f.token}`);
    await expect(build).toBeEnabled();
    await build.dblclick({ timeout: 10_000 }).catch(() => undefined); // после первого нажатия кнопка уже неактивна
    await expect(page.getByRole("button", { name: /Собираем/ }).or(page.getByTestId("book-progress")).or(open).first()).toBeVisible({ timeout: 20_000 });
  });
  osm.note(`запросов на сборку с экрана: ${posts}; ${inside(await seen(page), /Собираем|очереди|Верстаем/, 160)}`);
  await osm.check("1-55 Книга готова: «Открыть» и «Скачать»", async () => {
    expect(posts, "одна сборка на два нажатия").toBe(1);
    await done();
    await reloadUntil(page, () => expect(open).toBeVisible({ timeout: 3_000 }));
    await expect(page.getByRole("link", { name: "Скачать PDF" })).toBeVisible();
    osm.note(`готово: ${inside(await seen(page), /Книга готова/, 160)}`);
  });
  await osm.check("1-55 PDF: обложка, главы, QR — страницы на снимках", async () => { await osm.pdf((await open.getAttribute("href"))!); });
  await osm.check("1-56 Две сборки разом: вторая получает отказ «уже собирается»", async () => {
    const one = () => page.request.post(`/api/books/${f.familyId}/build`, { headers: { "x-family-token": f.token }, data: {}, timeout: 90_000 });
    const both = await Promise.all([one(), one()]);
    osm.note(`ответы: ${both.map((r) => r.status()).join(", ")}`);
    expect(both.map((r) => r.status()).sort()).toEqual([200, 409]);
  }, { shot: false });
  await osm.step("1-55 Поправил рассказ главы", async () => {
    await page.goto(`/draft/${ids[0]}?token=${f.token}`);
    const box = page.getByLabel("Заголовок главы", { exact: true });
    await box.fill(`${await box.inputValue()} · правка`);
    await page.getByRole("button", { name: "Сохранить", exact: true }).click();
    await page.getByRole("button", { name: "Да, сохранить" }).click();
    await page.waitForURL(/\/chapter\//, { timeout: 40_000 });
  });
  await osm.check("1-55 Страница предлагает собрать заново", async () => {
    await reloadPrompt(page, f.token);
    osm.note(`подсказка: ${inside(await seen(page), /поправили|обновились|Добавлен/, 200)}`);
    await expect(page.getByRole("button", { name: /Пересобрать/ })).toBeEnabled();
  });
  await osm.check("1-55 Пересобрал: новый PDF открывается", async () => {
    await page.getByRole("button", { name: /Пересобрать/ }).click();
    await page.waitForTimeout(3_000);
    await done();
    await reloadUntil(page, () => expect(open).toBeVisible({ timeout: 3_000 }));
    await osm.pdf((await open.getAttribute("href"))!);
  });
});

/** После правки страница PDF должна сама сказать, что книга устарела. */
async function reloadPrompt(page: Page, token: string) {
  await page.goto(`/book/${token}`);
  await reloadUntil(page, () => expect(page.getByText(/поправили имена|Главы обновились|правки имён|после сборки — пересоберите/).first()).toBeVisible({ timeout: 3_000 }), 60_000);
}

osmotr("1-58 Файлы семьи: слушать, скачать, устаревшая ссылка", { role: "система", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "файлы семьи" });
  await osm.step("Записал рассказ, глава готова", async () => {
    osm.note(`files_enc ${(await flagsOn(page)).includes("files_enc") ? "включён" : "не включён"}`);
    await openRecord(page, f.token);
    await tell(page);
    await expect.poll(async () => (await told(f))[0]?.status, { timeout: 120_000, intervals: [3_000] }).toBe("ready");
  });
  const [s] = await told(f);
  let media = "";
  await osm.check("Послушал рассказ: звук отдаётся, перемотка работает", async () => {
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    await expect(h1(page).first()).toBeVisible();
    const src = await page.locator("audio, audio source").evaluateAll((l) => l.map((a) => a.getAttribute("src") ?? "").find(Boolean) ?? "");
    const inPage = /\/api\/media\/[A-Za-z0-9._~%-]+/.exec(await page.content())?.[0] ?? "";
    const link = src || inPage;
    expect(link, "ссылка на звук на странице").not.toBe("");
    const url = new URL(link, page.url());
    osm.note(`звук идёт через ${url.pathname.startsWith("/api/media/") ? "/api/media" : url.pathname.split("/").slice(0, 3).join("/")}`);
    if (url.pathname.startsWith("/api/media/")) { media = url.pathname; osm.secret(media.slice("/api/media/".length)); }
    const all = await page.request.get(url.href);
    const part = await page.request.get(url.href, { headers: { range: "bytes=0-99" } });
    osm.note(`ответы ${all.status()} и ${part.status()}, ${all.headers()["content-type"]}`);
    expect(all.status()).toBe(200);
    expect(part.status()).toBe(206);
    expect((await part.body()).length).toBe(100);
  });
  await osm.check("Собрал и скачал PDF", async () => {
    const b = await page.request.post(`/api/books/${f.familyId}/build`, { headers: { "x-family-token": f.token }, data: {}, timeout: 90_000 });
    expect(b.status()).toBe(200);
    const pdf = `/api/books/${f.familyId}/pdf?token=${f.token}`;
    const r = await page.request.get(pdf, { maxRedirects: 0 });
    const to = r.headers()["location"];
    if (to && new URL(to, page.url()).pathname.startsWith("/api/media/")) { media ||= new URL(to, page.url()).pathname; osm.secret(new URL(to, page.url()).pathname.slice("/api/media/".length)); }
    await osm.pdf(pdf);
  }, { shot: false });
  await osm.check("Негодная ссылка на файл: «Ссылка устарела — обновите страницу.»", async () => {
    expect(media, "ссылка /api/media нашлась").not.toBe("");
    const spoiled = `${media.slice(0, -4)}${media.endsWith("AAAA") ? "BBBB" : "AAAA"}`;
    osm.secret(spoiled.slice("/api/media/".length));
    const r = await page.goto(spoiled);
    osm.note("срок истечь не ждали: у просроченной и испорченной ссылки один ответ");
    expect(r?.status()).toBe(403);
    await expect(page.getByText("Ссылка устарела — обновите страницу.")).toBeVisible();
  });
});

osmotr("1-59 Ошибка браузера на записи: экран не мешает, личного не шлём", { role: "система", timeoutMin: 4 }, async ({ page, osm }) => {
  const name = "Вымышленная Аграфена";
  const sent: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/observability/client")) sent.push(r.postData() ?? ""); });
  await page.addInitScript(() => {
    localStorage.setItem("ks:mic-hint-hidden", "1");
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => { throw new DOMException("нет доступа", "NotAllowedError"); }, enumerateDevices: async () => [] } });
  });
  const f = await newBook(osm, page, { what: "ошибка браузера", narrator: name });
  await osm.step("Микрофон запрещён, нажал «Начать запись»", async () => {
    await openRecord(page, f.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(2_000);
  });
  osm.note(`на экране: ${inside(await seen(page), /микрофон/i, 260)}`);
  await osm.check("Ошибка в браузере: экран записи работает дальше", async () => {
    await page.evaluate((who) => { setTimeout(() => { throw new Error(`проба осмотра: ${who} proba@example.com ${location.pathname}`); }, 0); }, name);
    await page.waitForTimeout(2_000);
    await expect(h1(page)).toBeVisible();
    await expect(page.locator('input[type="file"]').first()).toBeAttached();
  });
  await osm.check("В отчёте об ошибке нет имени, ключа и почты", async () => {
    osm.note(sent.length ? `отчётов ${sent.length}` : "отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем");
    for (const body of sent) {
      expect(body.includes("Аграфена"), "имя рассказчика").toBe(false);
      expect(body.includes(f.token), "ключ ссылки").toBe(false);
      expect(body.includes("proba@example.com"), "почта").toBe(false);
    }
  }, { shot: false });
});
