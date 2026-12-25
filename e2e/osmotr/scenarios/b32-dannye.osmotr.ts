// Б3-2, область 11: пустые и очень длинные данные, двойное нажатие, «Назад», старые ссылки, вход закончился в соседней вкладке.
import type { Page } from "@playwright/test";
import { chapterListenPath, legacyListenSecret, listenPath } from "@/lib/book/qr";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { FEDOR } from "../b32-rod";
import { addMember, newCenter } from "../../centers-support";
import { openStartMore } from "../../support";
import { fastMicrophone } from "../../long-record.mic";
import { ANGL, akk, db, eshche, glava, type Kniga, list, must, rows, setEst, setiNet, uchastnik, ushlo, vidno, vladelec } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";
import { expectVoiceLocked, voiceNext } from "../../voice-next";

const proshlo = () => new Date(Date.now() - 60_000).toISOString();
const vsyo = async (page: Page) => (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
const slova = async (page: Page, osm: Osm) => osm.note((await vsyo(page)).slice(0, 260));
const IMYA = "Имя, как зовут в семье";
const NAZV = "Как назовём книгу?";
const forma = async (page: Page) => {
  await page.goto("/start?country=KZ");
  await expect(page.locator("form[data-ready]")).toHaveCount(1);
};
const soglasie = (page: Page) => page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
const sozdat = (page: Page) => page.getByRole("button", { name: "Создать книгу" });
const imennye = async (name: string) => (await rows("книги", db().from("families").select("id").eq("name", name))).length;
const GONE = /устарела|не подходит|не действует|не работает|не найдена|нет такой|закрыта|такой страницы нет|закончил/i;

osmotr("Старт: пусто, вернулись, двойное нажатие", { role: "семья", timeoutMin: 12 }, async ({ page, osm }) => {
  osm.note("start_v3 на mock выключен: форма прежняя, блок языков без новой карточки");
  let posts = 0;
  page.on("request", (r) => { if (r.method() === "POST" && r.url().endsWith("/api/families")) posts++; });
  await osm.check("11-42 Без имени: подсказка, книга не создаётся", async () => {
    await forma(page);
    await page.getByLabel(NAZV).fill("Б3-2 пустая");
    await soglasie(page);
    await sozdat(page).click();
    await page.waitForTimeout(1_500);
    osm.note(`подсказка поля: ${await page.getByLabel(IMYA).evaluate((e: HTMLInputElement) => e.validationMessage)}`);
    expect(posts).toBe(0);
  });
  await osm.check("11-42 Имя из пробелов: понятный отказ, остальное цело", async () => {
    await page.getByLabel(IMYA).fill("   ");
    await sozdat(page).click();
    await page.waitForTimeout(3_000);
    await slova(page, osm);
    expect(await vidno(page, /Книга создана/)).toEqual([]);
    await expect(page.getByLabel(NAZV)).toHaveValue("Б3-2 пустая");
    expect(await imennye("Б3-2 пустая")).toBe(0);
  });
  await osm.check("11-42 Невозможный год: понятный отказ", async () => {
    await forma(page);
    await page.getByLabel(IMYA).fill("Вымышленная Мария");
    await page.getByLabel(NAZV).fill("Б3-2 год");
    await soglasie(page);
    await openStartMore(page);
    for (const y of ["1800", "2099"]) {
      await page.locator('input[name="birthYear"]').fill(y);
      await sozdat(page).click();
      await page.waitForTimeout(2_500);
      osm.note(`год ${y}: ${await page.locator('input[name="birthYear"]').evaluate((e: HTMLInputElement) => e.validationMessage).catch(() => "ушли с формы")}`);
    }
    expect(await imennye("Б3-2 год")).toBe(0);
  });
  await osm.check("11-20 Обновили страницу: введённое на месте", async () => {
    await forma(page);
    await page.getByLabel(IMYA).fill("Вымышленный Пётр");
    await openStartMore(page);
    await page.locator('input[name="birthYear"]').fill("1941");
    await page.getByLabel(NAZV).fill("Б3-2 черновик");
    await page.waitForTimeout(700);
    await page.reload();
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await expect(page.getByLabel(IMYA)).toHaveValue("Вымышленный Пётр");
    await expect(page.locator('input[name="birthYear"]')).toHaveValue("1941");
    await expect(page.getByLabel(NAZV)).toHaveValue("Б3-2 черновик");
  });
  await osm.check("11-20 Ушли и вернулись «Назад»: введённое на месте", async () => {
    await page.goto("/pricing");
    await page.goBack();
    await expect(page.getByLabel(IMYA)).toHaveValue("Вымышленный Пётр");
  });
  await osm.step("11-25 Двойное «Создать книгу»: одна книга", async () => {
    await soglasie(page);
    const later = page.getByTestId("start-email-later");
    if (await later.isVisible().catch(() => false)) await later.click();
    await sozdat(page).dblclick();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 60_000 });
    osm.secret(/\/f\/([^/?#]+)/.exec(page.url())![1]!);
    await page.waitForTimeout(2_000);
    expect(await imennye("Б3-2 черновик")).toBe(1);
  });
  await osm.check("11-25 11-20 «Назад» после создания: вторая книга не появилась", async () => {
    await page.goBack();
    await page.waitForTimeout(2_500);
    osm.note(`адрес: ${new URL(page.url()).pathname}; имя в поле: ${await page.getByLabel(IMYA).inputValue().catch(() => "поля нет")}`);
    expect(await imennye("Б3-2 черновик")).toBe(1);
  });
});

osmotr("Очень длинные имена и пустая книга", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const dlinnoe = "Константинопольская-Преображенская Александра-Екатерина Христофоровна урождённая Ли".slice(0, 80);
  const b = await osm.step("Пустая книга", () => vladelec(osm, { what: "пустая", narrator: "Анна", page }), { shot: false });
  for (const [chto, path] of [["Книга", "/f/T"], ["Просмотр книги", "/book/T"], ["Древо", "/f/T/tree"], ["Имена", "/f/T/names"], ["Рецепты", "/f/T/recipes"], ["Сказки", "/f/T/tales"], ["Покупки", "/account/orders"], ["Доп. услуги", "/extras/T"], ["Голоса семьи", "/f/T/voices"], ["Аудиокнига", "/f/T/audiobook"], ["Вопросы родных", "/f/T/kin"]] as const) {
    await osm.check(`11-46 Пустая книга: ${chto}`, async () => {
      const r = await page.goto(path.replace("T", b.token));
      await page.waitForTimeout(1_000);
      const t = await vsyo(page);
      osm.note(`${r?.status()}: ${t.slice(0, 220)}`);
      expect(r!.status()).toBeLessThan(500);
      expect(t.length, "экран не белый").toBeGreaterThan(60);
    });
  }
  const d = await osm.step("11-43 Книга с длинными именами", async () => {
    const k = await eshche(osm, { what: "сага рода Константинопольских-Преображенских о четырёх поколениях, двух переездах и одном доме", narrator: dlinnoe, page, email: b.email });
    await glava(k.id, { title: "Как прабабушка Александра-Екатерина Христофоровна везла швейную машинку через всю страну и довезла" });
    return k;
  }, { shot: false });
  for (const [chto, path] of [["Книга", "/f/T"], ["Древо", "/f/T/tree"], ["Просмотр книги", "/book/T"], ["Запись", "/record/T"], ["«Мои книги»", "/account"], ["Кабинет книги", `/account/books/${d.id}`]] as const) {
    await osm.check(`11-43 Длинные имена: ${chto}`, async () => {
      await page.goto(path.replace("T", d.token));
      await page.waitForTimeout(1_000);
    });
  }
  await osm.check("11-43 PDF с длинными именами", async () => {
    expect((await page.request.post(`/api/books/${d.id}/build?token=${d.token}`)).status()).toBe(200);
    await osm.pdf(`/api/books/${d.id}/pdf?token=${d.token}`);
  }, { shot: false });
  await osm.check("11-43 Старт: длинное имя в поле", async () => {
    await forma(page);
    await page.getByLabel(IMYA).fill(dlinnoe);
    await page.waitForTimeout(500);
  });
});

osmotr("Древо: двойное нажатие и «Назад»", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга бабушки", () => vladelec(osm, { what: "двойное", page, src: ownBook("mother-side") }), { shot: false });
  const lyudi = async () => (await rows<{ name_ru: string; hidden?: boolean }>("люди", db().from("family_entities").select("*").eq("family_id", b.id))).map((r) => r.name_ru);
  const dlg = page.getByRole("dialog");
  const tree = async () => {
    await page.goto(`/f/${b.token}/tree`);
    await expect(page.getByTestId("tree-person").first()).toBeVisible();
  };
  await osm.check("11-32 Двойное «Добавить»: человек один", async () => {
    await tree();
    await page.getByPlaceholder("Имя, например: Ли Мария").fill("Мельник Остап");
    await page.getByLabel("Кем приходится").last().selectOption("son");
    await page.getByLabel("Для кого").last().selectOption({ label: "Зоя Мельник" });
    await page.getByRole("button", { name: "Добавить", exact: true }).dblclick();
    await page.waitForTimeout(3_000);
    expect((await lyudi()).filter((n) => n === "Мельник Остап")).toHaveLength(1);
  });
  await osm.check("11-32 Двойное «Сохранить» в карточке", async () => {
    await tree();
    await list(page, /Тарас/);
    await dlg.getByRole("button", { name: "✎ Исправить" }).click();
    await dlg.getByLabel("Год рождения").fill("1950");
    await dlg.getByRole("button", { name: "Сохранить" }).dblclick();
    await page.waitForTimeout(3_000);
    osm.note(`сообщения: ${(await page.getByRole("status").allInnerTexts()).join(" / ")}`);
    expect(await vidno(page, /не получилось|ошибк/i)).toEqual([]);
  });
  await osm.check("11-39 «Назад» при открытой карточке: закрылась карточка, древо осталось", async () => {
    await page.goto(`/f/${b.token}`);
    await page.waitForTimeout(500);
    await tree();
    await list(page, /Тарас/);
    await page.goBack();
    await page.waitForTimeout(1_500);
    osm.note(`адрес: ${new URL(page.url()).pathname.replace(b.token, "…")}; карточка открыта: ${await dlg.isVisible().catch(() => false)}`);
    await expect(page).toHaveURL(/\/tree/);
    await expect(dlg).toHaveCount(0);
  });
  await osm.check("11-32 Двойное «Объединить»: объединение одно", async () => {
    await tree();
    const n = (await lyudi()).length;
    await page.getByPlaceholder("Имя, например: Ли Мария").fill("Тарас Мельник");
    await page.getByLabel("Кем приходится").last().selectOption("son");
    await page.getByLabel("Для кого").last().selectOption({ label: "Зоя Мельник" });
    await page.getByRole("button", { name: "Добавить", exact: true }).click();
    await page.waitForTimeout(2_500);
    await tree();
    await list(page, /Тарас Мельник/);
    const same = dlg.getByRole("button", { name: /тот же человек|Объединить/ }).first();
    if (await same.count()) await same.click();
    const sel = dlg.locator("select").first();
    if (await sel.count()) await sel.selectOption({ index: 1 });
    await dlg.getByRole("button", { name: "Объединить" }).last().click().catch(() => undefined);
    await dlg.getByRole("button", { name: /Да, это один/ }).dblclick();
    await page.waitForTimeout(3_000);
    osm.note(`людей было ${n}, стало ${(await lyudi()).length}; ${(await page.getByRole("status").allInnerTexts()).join(" / ")}`);
    expect(await vidno(page, /не получилось|ошибк/i)).toEqual([]);
  });
});

osmotr("«Как связаны книги» без сети", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const g = await osm.step("Две книги", async () => {
    const a = await vladelec(osm, { what: "бабушкина", page, src: ownBook("grandmother") });
    await eshche(osm, { what: "дедушкина", narrator: "Фёдор", page, email: a.email, src: ownBook("grandfather") });
    return a;
  }, { shot: false });
  const bezSeti = async (chto: string, prep: () => Promise<void>, act: () => Promise<void>) => {
    await osm.check(`11-11 ${chto} без сети: видно, что не прошло`, async () => {
      await prep();
      await setiNet(page);
      await act();
      await page.waitForTimeout(4_000);
      osm.note(`адрес: ${page.url().replace(/[0-9a-f]{64}/g, "…").slice(0, 120)}`);
      await slova(page, osm);
      expect(await vidno(page, ANGL)).toEqual([]);
      expect((await vidno(page, /связ|интернет|не получилось/i)).length).toBeGreaterThan(0);
    });
    await setEst(page);
  };
  await bezSeti("«Разъединить»", async () => {
    await page.goto("/account/links");
    await page.getByTestId("links-split").first().locator("summary").click();
  }, () => page.getByTestId("links-split-yes").first().click());
  await osm.check("11-11 Сеть вернулась: связь цела и действие проходит", async () => {
    await page.goto("/account/links");
    await page.getByTestId("links-split").first().locator("summary").click();
    await page.getByTestId("links-split-yes").first().click();
    await expect(page.getByTestId("links-notice")).toBeVisible();
  });
  await bezSeti("Род: «Получить ссылку»", async () => {
    await page.goto(`/account/rod/invite?book=${g.id}&person=${g.person(FEDOR)}&step=2`);
    await expect(page.getByTestId("rod-step-2")).toBeVisible();
    const novy = page.getByTestId("rod-where").getByRole("radio");
    if ((await novy.count()) > 2) await novy.first().check();
    await page.getByTestId("rod-ok").check();
  }, () => page.getByTestId("rod-get").click());
  await osm.check("11-11 Род: приглашение без сети не создалось", async () => {
    const n = await rows("приглашения", db().from("rod_invites").select("id").eq("created_by", await akk(g.email)));
    expect(n).toHaveLength(0);
  }, { shot: false });
});

const vzyat = (page: Page, b: Kniga) => page.request.post("/api/checkout", { headers: { "x-family-token": b.token }, data: { plan: "digital-3", extras: [], idempotencyKey: crypto.randomUUID() } });
osmotr("Родные: вопрос и голос", { role: "родной по ссылке", timeoutMin: 14 }, async ({ page, osm }) => {
  const own = await osm.person();
  const b = await osm.step("Книга «Род»", async () => {
    const k = await vladelec(osm, { what: "родные", narrator: "Анна", page: own });
    expect((await vzyat(own, k)).ok()).toBe(true);
    return k;
  }, { page: own, shot: false });
  const r1 = (await (await own.request.get(`/api/families/${b.token}/kin`)).json()) as Record<string, unknown>;
  const kin = /[0-9a-f]{64}/.exec(JSON.stringify(r1).replaceAll(b.token, ""))![0];
  const r2 = (await (await own.request.post("/api/voices/link", { headers: { "x-family-token": b.token }, data: {} })).json()) as { path: string };
  osm.secret(kin);
  osm.secret(r2.path.split("/").pop()!);
  const vopros = page.locator("[data-kin-form]");
  const voprosy = async () => (await rows("вопросы", db().from("kin_questions").select("id").eq("family_id", b.id))).length;
  await osm.check("11-47 Пустой вопрос не уходит", async () => {
    await page.goto(`/kin/${kin}`);
    await vopros.locator("button[type=submit]").click();
    await page.waitForTimeout(1_000);
    expect(await voprosy()).toBe(0);
  });
  await osm.check("11-47 Вопрос из пробелов: понятный отказ", async () => {
    await vopros.locator("textarea").fill("     ");
    await vopros.locator("[name=name]").fill("Тимур");
    await vopros.locator("button[type=submit]").click();
    await page.waitForTimeout(2_000);
    await slova(page, osm);
    expect(await voprosy()).toBe(0);
  });
  await osm.check("11-47 Вопрос длиннее 300 знаков", async () => {
    await vopros.locator("textarea").fill("Бабушка, расскажи, как вы жили? ".repeat(14));
    osm.note(`в поле осталось ${(await vopros.locator("textarea").inputValue()).length} знаков`);
  });
  await osm.check("11-47 Вопрос со ссылкой: отказ, введённое на месте", async () => {
    await vopros.locator("textarea").fill("Посмотри http://example.test и расскажи про это");
    await vopros.locator("button[type=submit]").click();
    await page.waitForTimeout(2_500);
    await slova(page, osm);
    if (await page.locator("[data-kin-sent]").count()) osm.note("вопрос со ссылкой принят");
    else await expect(vopros.locator("textarea")).toHaveValue(/Посмотри/);
  });
  await osm.check("11-23 Набрали вопрос и закрыли вкладку: в книге ничего лишнего", async () => {
    const n = await voprosy();
    await page.goto(`/kin/${kin}`);
    await vopros.locator("textarea").fill("Как звали твою первую учительницу?");
    await page.reload();
    osm.note(`после возврата в поле: «${await vopros.locator("textarea").inputValue()}»`);
    expect(await voprosy()).toBe(n);
  });
  const golosa = async () => (await rows("голоса", db().from("family_voices").select("id").eq("family_id", b.id))).length;
  const kZapisi = async (p: Page) => {
    await p.goto(r2.path);
    await expect(p.getByTestId("voice-consent")).toBeVisible();
    await p.waitForLoadState("networkidle").catch(() => undefined); // #2092: до загрузки скриптов поля теряются
    await p.getByTestId("voice-name").fill("Пётр");
    await p.getByTestId("voice-relation").selectOption({ index: 1 });
    await p.getByTestId("voice-agree").check();
    await voiceNext(p);
    await expect(p.getByTestId("voice-record")).toBeVisible();
  };
  await osm.check("11-47 Голос: пустая форма — понятный отказ", async () => {
    await page.goto(r2.path);
    await voiceNext(page);
    await page.waitForTimeout(800);
    await slova(page, osm);
    await expectVoiceLocked(page);
  });
  await osm.check("11-47 Голос короче пяти секунд: понятный отказ", async () => {
    await fastMicrophone(page, 1);
    await kZapisi(page);
    await page.getByRole("button", { name: /Начать запись|Записать/ }).first().click();
    await page.waitForTimeout(2_500);
    await page.getByRole("button", { name: "Готово" }).click();
    await page.waitForTimeout(1_500);
    const send = page.getByRole("button", { name: /Отправить/ });
    if (await send.count()) await send.first().click();
    await page.waitForTimeout(3_000);
    await slova(page, osm);
    expect(await golosa()).toBe(0);
  });
  const p2 = await osm.person();
  await osm.check("11-23 Записали голос и закрыли вкладку, не отправив", async () => {
    await fastMicrophone(p2, 1);
    await kZapisi(p2);
    await p2.getByRole("button", { name: /Начать запись|Записать/ }).first().click();
    await p2.waitForTimeout(8_000);
    await p2.getByRole("button", { name: "Готово" }).click();
    await p2.waitForTimeout(1_500);
    await slova(p2, osm);
  }, { page: p2 });
  await osm.check("11-23 Вернулись: ничего не отправлено, можно записать снова", async () => {
    await p2.reload();
    await p2.waitForTimeout(1_500);
    await slova(p2, osm);
    expect(await golosa()).toBe(0);
  }, { page: p2 });
  const p3 = await osm.person();
  await osm.check("11-47 Голос дольше двух минут", async () => {
    await fastMicrophone(p3, 20);
    await kZapisi(p3);
    await p3.getByRole("button", { name: /Начать запись|Записать/ }).first().click();
    await p3.waitForTimeout(12_000);
    await slova(p3, osm);
    const g = p3.getByRole("button", { name: "Готово" });
    if (await g.isVisible().catch(() => false)) await g.click();
    await p3.waitForTimeout(1_500);
  }, { page: p3 });
  await must("ссылка вопросов погашена", db().from("kin_links").update({ revoked_at: proshlo() }).eq("family_id", b.id));
  await must("ссылка голоса погашена", db().from("voice_links").update({ revoked_at: proshlo() }).eq("family_id", b.id));
  for (const [chto, path] of [["Вопрос родных", `/kin/${kin}`], ["Голос", r2.path]] as const) {
    await osm.check(`11-51 ${chto}: погашенная ссылка объясняет себя`, async () => {
      await page.goto(path);
      await page.waitForTimeout(800);
      const t = await vsyo(page);
      osm.note(t.slice(0, 260));
      expect(t).toMatch(GONE);
      expect(t).not.toContain("родные");
    });
  }
});

osmotr("Старые ссылки: книга, QR, приглашения", { role: "гость", timeoutMin: 14 }, async ({ page, osm }) => {
  const own = await osm.person();
  const b = await osm.step("Книга с главой", async () => {
    const k = await vladelec(osm, { what: "ссылки", narrator: "Вымышленная Серафима", page: own });
    return { ...k, story: await glava(k.id, { title: "Тайный сад" }) };
  }, { page: own, shot: false });
  const secret = legacyListenSecret(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const [st] = await rows<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", b.id));
  const qr = listenPath(b.story, secret);
  const qrGl = chapterListenPath(st!.id, "roots", secret);
  const nichego = async () => {
    const t = await vsyo(page);
    osm.note(t.slice(0, 240));
    expect(t, "имён и содержимого нет").not.toMatch(/Серафима|Тайный сад|ссылки ·/);
    expect(await page.locator("audio").count()).toBe(0);
    return t;
  };
  await osm.check("11-50 QR живой книги открывается", async () => {
    await page.goto(qr);
    osm.note((await vsyo(page)).slice(0, 160));
  });
  for (const [chto, path] of [
    ["испорченная подпись рассказа", qr.slice(0, -4) + "AAAA"],
    ["испорченная подпись главы", qrGl.slice(0, -4) + "AAAA"],
    ["подпись от другого раздела", qrGl.replace("/roots?", "/childhood?")],
    ["без подписи", qr.split("?")[0]!],
    ["чужая аудиокнига", `/listen/audiobook/${b.id}?s=AAAAAAAAAAAAAAAAAAAAAA`],
    ["чужой голос", `/listen/voice/${b.id}/${crypto.randomUUID()}?s=AAAAAAAAAAAAAAAAAAAAAA`],
  ] as const) {
    await osm.check(`11-50 QR: ${chto}`, async () => {
      await page.goto(path);
      await page.waitForTimeout(500);
      expect(await nichego()).toMatch(/не найдена|Такой страницы нет|не нашли/i);
    });
  }
  const [inv, tr] = await osm.step("Приглашение соавтора и передача", async () => {
    await own.goto(`/account/books/${b.id}`);
    await own.getByTestId("invite-email").fill(osm.email("soavtor"));
    await own.getByTestId("invite-send").click();
    await expect(own.getByTestId("dev-invite-code")).toBeVisible();
    const code = ((await own.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
    osm.secret(code);
    const p = await osm.person();
    await osm.login(osm.email("novy"), p);
    await uchastnik(osm.email("novy"), b.id, "editor");
    await own.goto(`/account/books/${b.id}`);
    const to = own.getByTestId("transfer-to");
    if ((await to.locator("option").count()) > 1) await to.selectOption(await akk(osm.email("novy")));
    await own.getByTestId("transfer-confirm").check();
    await own.getByTestId("transfer-submit").click();
    const l = new URL((await own.getByTestId("dev-transfer-link").getAttribute("href"))!, "http://x").pathname;
    osm.secret(l.split("/").pop()!);
    return [code, { p, l }] as const;
  }, { page: own, shot: false });
  await must("приглашение старое", db().from("family_invites").update({ expires_at: proshlo() }).eq("family_id", b.id));
  const so = await osm.person();
  await osm.check("11-51 Соавтор: приглашение истекло", async () => {
    await osm.login(osm.email("soavtor"), so);
    await so.goto("/account/invite");
    await so.getByTestId("invite-code").fill(inv);
    await so.getByTestId("invite-accept").click();
    await expect(so.getByTestId("invite-accept-err")).toBeVisible();
    osm.note(await so.getByTestId("invite-accept-err").innerText());
  }, { page: so });
  await osm.check("11-51 Передача: срок вышел", async () => {
    const t = await db().from("owner_transfers").update({ expires_at: proshlo() }).eq("family_id", b.id);
    if (t.error) osm.note(`таблица передач названа иначе: ${t.error.message}`);
    await tr.p.goto(tr.l);
    await tr.p.waitForTimeout(800);
    await slova(tr.p, osm);
    await expect(tr.p.getByTestId("transfer-accept")).toHaveCount(0);
  }, { page: tr.p });
  await osm.check("11-51 Род: чужая ссылка", async () => {
    await page.goto(`/rod/${"b".repeat(64)}`);
    await page.waitForTimeout(800);
    await slova(page, osm);
  });
  await osm.step("11-49 Владелец выпускает новую ссылку", async () => {
    await own.goto(`/account/books/${b.id}`);
    await own.getByTestId("owner-link-confirm").check();
    await own.getByTestId("owner-link-reissue").click();
    const v = own.getByTestId("owner-link-value");
    await expect(v).toBeVisible();
    osm.secret(/[0-9a-f]{64}/.exec((await v.inputValue().catch(() => null)) ?? (await v.innerText()))![0]);
  }, { page: own, shot: false });
  for (const p of ["/f/T", "/record/T", "/book/T", "/checkout/T", "/consent/T", "/f/T/tree", "/extras/T", "/account/claim/T", "/f/T/names", "/f/T/recipes", "/f/T/tales", "/f/T/voices"]) {
    await osm.check(`11-49${p.startsWith("/account") ? " 11-51" : ""} Старая ссылка: ${p.replace("T", "…")}`, async () => {
      await page.goto(p.replace("T", b.token));
      await page.waitForTimeout(700);
      expect(await nichego()).toMatch(/устарела/);
    });
  }
  await osm.check("11-50 QR после удаления книги", async () => {
    await must("удаление назначено", db().from("families").update({ deletion_scheduled_at: new Date(Date.now() + 86_400_000).toISOString() }).eq("id", b.id));
    await page.goto(qr);
    await page.waitForTimeout(500);
    osm.note(`книга ждёт удаления: ${(await vsyo(page)).slice(0, 160)}`);
    await must("рассказа нет", db().from("stories").delete().eq("id", b.story));
    await page.goto(qr);
    await page.waitForTimeout(500);
    expect(await nichego()).toMatch(/не найдена|Такой страницы нет|не нашли/i);
  });
});

osmotr("Двойное нажатие в аккаунте, вход закончился", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const m = osm.email("vladelec");
  await osm.check("11-35 Двойное «Получить код»: письмо одно", async () => {
    await page.goto("/login");
    await page.getByTestId("auth-email").fill(m);
    await page.getByTestId("auth-send").dblclick();
    await expect(page.getByTestId("auth-code")).toBeVisible();
    await page.waitForTimeout(1_500);
    const n = (await ushlo(m)).length;
    osm.note(`писем: ${n}`);
    expect(n).toBeLessThanOrEqual(1);
    expect(await vidno(page, /не получилось|ошибк|слишком/i)).toEqual([]);
  });
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "нажатия", narrator: "Анна", page, email: osm.email("hozyain") }), { shot: false });
  const so = await osm.person();
  await osm.check("11-35 Двойное «Принять приглашение»: успех, а не ошибка", async () => {
    await page.goto(`/account/books/${b.id}`);
    await page.getByTestId("invite-email").fill(osm.email("so"));
    await page.getByTestId("invite-send").click();
    const code = ((await page.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
    osm.secret(code);
    await osm.login(osm.email("so"), so);
    await so.goto("/account/invite");
    await so.getByTestId("invite-code").fill(code);
    await so.getByTestId("invite-accept").dblclick();
    await so.waitForTimeout(3_500);
    await slova(so, osm);
    await expect(so.getByTestId("invite-accept-err")).toHaveCount(0);
  }, { page: so });
  await osm.check("11-35 Двойное «Принять книгу»: успех, а не ошибка", async () => {
    await page.goto(`/account/books/${b.id}`);
    const to = page.getByTestId("transfer-to");
    if ((await to.locator("option").count()) > 1) await to.selectOption(await akk(osm.email("so")));
    await page.getByTestId("transfer-confirm").check();
    await page.getByTestId("transfer-submit").click();
    const l = new URL((await page.getByTestId("dev-transfer-link").getAttribute("href"))!, "http://x").pathname;
    osm.secret(l.split("/").pop()!);
    await so.goto(l);
    await so.getByTestId("transfer-accept").dblclick();
    await so.waitForTimeout(4_000);
    await slova(so, osm);
    expect(await vidno(so, /не получилось|не действует|ошибк|устарел/i)).toEqual([]);
  }, { page: so });
  await osm.check("11-35 Двойное «Удалить книгу»: удаление одно, без ошибки", async () => {
    await so.goto(`/account/books/${b.id}`);
    await so.getByTestId("deletion-confirm").check();
    await so.getByTestId("deletion-request").dblclick();
    await so.waitForTimeout(3_500);
    await expect(so.getByTestId("deletion-scheduled")).toBeVisible();
    await so.getByTestId("deletion-scheduled").scrollIntoViewIfNeeded();
    const pis = (await ushlo(osm.email("so"))).filter((t) => t === "deletion_scheduled").length;
    osm.note(`писем об удалении: ${pis}`);
    expect(pis).toBeLessThanOrEqual(1);
  }, { page: so });
  await page.context().clearCookies(); // новая книга на другую почту — новым человеком
  const k = await osm.step("Своя книга для входа", () => vladelec(osm, { what: "вход", narrator: "Вера", page, email: osm.email("hozyain2") }), { shot: false });
  await osm.check("11-54 Вышли в соседней вкладке, действие в кабинете: просят войти, действие не прошло", async () => {
    await page.goto(`/account/books/${k.id}`);
    const v2 = await page.context().newPage();
    await v2.goto("/account");
    await v2.getByTestId("account-logout").click();
    await expect(v2).toHaveURL(/\/login/);
    await v2.close();
    await page.getByTestId("deletion-confirm").check();
    await page.getByTestId("deletion-request").click();
    await page.waitForTimeout(4_000);
    osm.note(`адрес: ${new URL(page.url()).pathname}${new URL(page.url()).search}`);
    await slova(page, osm);
    const [f] = await rows<{ deletion_scheduled_at: string | null }>("удаление", db().from("families").select("deletion_scheduled_at").eq("id", k.id));
    expect(f!.deletion_scheduled_at).toBeNull();
    await expect(page).toHaveURL(/\/login\?next=.*account/);
  });
  await osm.check("11-54 Вошли снова: та же страница книги", async () => {
    await page.getByTestId("auth-email").fill(k.email);
    await page.getByTestId("auth-send").click();
    await osm.code(page);
    await expect(page).toHaveURL(new RegExp(`/account/books/${k.id}`), { timeout: 30_000 });
  });
  const c = await osm.person();
  await osm.check("11-54 Кабинет центра: вход закончился — просят войти и возвращают", async () => {
    const boss = osm.email("boss");
    await osm.login(boss, c);
    const org = await newCenter(`Б3-2 Вход ${osm.device}`);
    await addMember(org, boss, "manager");
    await c.goto("/center/elders");
    await c.getByTestId("elder-form").locator("[name=name]").fill("Вымышленный Старейшина");
    await c.getByTestId("elder-form").locator("[name=agreed]").check();
    await must("вход погашен", db().from("auth_sessions").update({ revoked_at: new Date().toISOString() }).eq("account_id", await akk(boss)));
    await c.getByTestId("elder-form").locator("button[type=submit]").click();
    await c.waitForTimeout(4_000);
    osm.note(`адрес: ${new URL(c.url()).pathname}${new URL(c.url()).search}`);
    await slova(c, osm);
    expect(await rows("старейшины", db().from("org_elders").select("id").eq("org_id", org))).toHaveLength(0);
    expect((await vidno(c, /войти|вход|код/i)).length).toBeGreaterThan(0);
  }, { page: c });
});
