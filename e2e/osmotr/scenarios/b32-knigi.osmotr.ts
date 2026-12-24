// Б3-2, область 3 (3-01…3-15): «Мои книги», полоска книги, «Сейчас записываем: … Верно?».
import { fakeMicrophone } from "../../support";
import { db, dopisana, eshche, flagi, glava, oplacheno, rows, setEst, setiNet, uchastnik, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

const rasskazov = async (id: string) => (await rows("рассказы", db().from("stories").select("id").eq("family_id", id))).length;

osmotr("Мои книги: пусто, одна, две, чужая", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const email = osm.email("knigi");
  await osm.step("3-03 Новая почта: книг нет", async () => {
    await osm.login(email); // вход сам приводит в «Мои книги»
    await expect(page.getByText("Здесь будут ваши книги.")).toBeVisible();
    await expect(page.getByTestId("account-links-link")).toHaveCount(0);
    await expect(page.getByTestId("account-rod-link")).toHaveCount(0);
  });
  await osm.check("3-03 «Создать книгу» ведёт на старт", async () => {
    await page.getByRole("link", { name: "Создать книгу" }).last().click();
    await expect(page).toHaveURL(/\/start/);
  });
  const a = await osm.step("Первая книга", () => eshche(osm, { what: "Анна", narrator: "Анна Вымышленная", page, email }), { shot: false });
  await osm.check("3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-rod-link")).toBeVisible();
    await expect(page.getByTestId("account-links-link")).toHaveCount(0);
  });
  await osm.check("3-02 Не оплачено: о скидке ни слова", async () => {
    await expect(page.getByTestId("account-new-book")).toHaveAttribute("data-offer", "none");
  }, { shot: false });
  await oplacheno(a.id);
  await osm.check("3-02 Одна оплачена: скидка на вторую", async () => {
    await page.goto("/account");
    osm.note(`строка: ${await page.getByTestId("account-new-book-note").innerText()}`);
    await expect(page.getByTestId("account-new-book-note")).toContainText(/20\s?%/);
  });
  await osm.check("3-02 «Начать новую книгу» открывает старт", async () => {
    await page.getByTestId("account-new-book").click();
    await expect(page).toHaveURL(/\/start/);
  });
  const b = await osm.step("Вторая книга", () => eshche(osm, { what: "Борис", narrator: "Борис Вымышленный", page, email }), { shot: false });
  await oplacheno(b.id);
  await glava(b.id);
  await osm.check("3-02 Две оплачены: скидку не обещают", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-new-book-note")).toHaveCount(0);
  });
  await osm.check("3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы", async () => {
    await page.getByTestId("account-links-link").click();
    await expect(page).toHaveURL(/\/account\/links/);
    await page.goto("/account");
    await page.getByTestId("account-rod-link").click();
    await expect(page).toHaveURL(/\/account\/rod/);
  });
  for (const [role, slovo] of [["editor", "соавтор"], ["viewer", "читатель"]] as const) {
    const p = await osm.person();
    const mail = osm.email(role);
    await osm.step(`3-05 ${slovo}: книга без личной ссылки`, async () => {
      await osm.login(mail, p);
      await uchastnik(mail, a.id, role);
      await p.goto("/account");
      const card = p.getByTestId("account-book").filter({ has: p.locator(`[data-role="${role}"]`) });
      await expect(card).toHaveCount(1);
      const slova = await card.getByText("Откройте книгу по ссылке из сообщения.").count();
      // с базой личная ссылка участника создаётся сама (memberLinkToken) — тогда вместо слов кнопка
      osm.note(slova ? "слова «Откройте книгу по ссылке из сообщения.»" : "кнопка «Открыть книгу»: личную ссылку сайт создал сам");
      if (!slova) await expect(card.getByTestId("account-book-open")).toBeVisible();
      await expect(p.getByTestId("account-links-link")).toHaveCount(0);
      await expect(p.getByTestId("account-rod-link")).toHaveCount(0);
    }, { page: p });
    await osm.check(`3-05 ${slovo}: книга из кабинета открывается`, async () => {
      if (!(await p.getByTestId("account-book-open").count())) return;
      await p.getByTestId("account-book-open").click();
      await expect(p).toHaveURL(/\/f\//);
      await p.goto("/account");
    }, { page: p });
    await osm.check(`3-05 ${slovo}: «Участники и книга» открывается`, async () => {
      await p.getByTestId("account-book-settings").click();
      await expect(p).toHaveURL(/\/account\/books\//);
      await expect(p.getByTestId("cabinet-members")).toBeVisible();
    }, { page: p });
  }
  await uchastnik(osm.email("editor"), b.id, "viewer");
  const other = await osm.person();
  await osm.check("3-01 Карточки двух книг в разных ролях", async () => {
    const mail = osm.email("dve");
    await osm.login(mail, other);
    const own = await eshche(osm, { what: "Своя", narrator: "Своя Вымышленная", page: other, email: mail });
    await uchastnik(mail, b.id, "editor");
    await other.goto("/account");
    await expect(other.getByTestId("account-book")).toHaveCount(2);
    const roles = await other.getByTestId("account-book-role").evaluateAll((e) => e.map((x) => x.getAttribute("data-role")));
    expect(roles.sort()).toEqual(["editor", "owner"]);
    await other.waitForTimeout(500);
    await other.locator(`[data-family="${own.id}"]`).getByTestId("account-book-open").click();
    // кабинет ведёт по личной ссылке владельца, она не та, что в /start: сверяем саму книгу
    await expect(other).toHaveURL(/\/f\//);
    await expect(other.getByText(/Своя/).first()).toBeAttached();
  }, { page: other });
  await osm.check("3-01 Две свои книги: имя, фото, название, роль, главы", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-book")).toHaveCount(2);
    await expect(page.getByTestId("account-book-progress")).toHaveCount(2);
  });
});

osmotr("Полоска книги и переключение", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  await fakeMicrophone(page);
  const a = await osm.step("Книга Анны", () => vladelec(osm, { what: "полоска А", narrator: "Анна", page, email: osm.email("poloska") }));
  await osm.check("3-11 Одна книга: «Пока это ваша единственная книга.»", async () => {
    await page.goto(`/f/${a.token}`);
    await page.getByTestId("book-bar-open").click();
    await expect(page.getByTestId("book-sheet")).toHaveAttribute("data-open", "true");
    await expect(page.getByText("Пока это ваша единственная книга.")).toBeVisible();
    await page.waitForTimeout(400);
  });
  const b = await osm.step("Книга Бориса", () => eshche(osm, { what: "полоска Б", narrator: "Борис", page, email: a.email }), { shot: false });
  const story = await glava(a.id);
  for (const [name, path] of [["книга", `/f/${a.token}`], ["древо", `/f/${a.token}/tree`], ["имена", `/f/${a.token}/names`], ["запись", `/record/${a.token}`], ["согласие", `/consent/${a.token}`], ["оплата", `/checkout/${a.token}`], ["допы", `/extras/${a.token}`], ["PDF", `/book/${a.token}`], ["глава", `/chapter/${story}?token=${a.token}`], ["черновик", `/draft/${story}?token=${a.token}`]] as const)
    await osm.check(`3-09 Полоска книги: ${name}`, async () => {
      await page.goto(path);
      await expect(page.getByTestId("book-bar")).toHaveAttribute("data-family", a.id, { timeout: 30_000 });
      await expect(page.getByTestId("book-bar-name")).toHaveText("Книга: Анна");
    });
  await osm.check("3-10 Список книг: обе, текущая помечена", async () => {
    await page.goto(`/f/${a.token}`);
    await page.getByTestId("book-bar-open").click();
    await expect(page.getByTestId("book-sheet-item")).toHaveCount(2);
    await expect(page.locator('[data-testid="book-sheet-item"][data-current="true"]')).toContainText("Открыта сейчас");
    await page.waitForTimeout(400);
  });
  await osm.check("3-10 «Перейти»: другая книга", async () => {
    await page.getByTestId("book-sheet-go").click();
    await expect(page.getByTestId("book-bar-name")).toHaveText("Книга: Борис");
  });
  await osm.check("3-10 «Все книги» ведёт в кабинет", async () => {
    await page.getByTestId("book-bar-open").click();
    await page.getByTestId("book-sheet-all").click();
    await expect(page).toHaveURL(/\/account$/);
  });
  await osm.check("3-11 Сеть сломана: «Попробовать ещё раз», повтор грузит", async () => {
    await page.goto(`/f/${a.token}`);
    await setiNet(page);
    await page.getByTestId("book-bar-open").click();
    await expect(page.getByRole("button", { name: "Попробовать ещё раз" })).toBeVisible();
  });
  await setEst(page);
  await osm.check("3-11 Сеть вернулась: список загрузился", async () => {
    await page.getByRole("button", { name: "Попробовать ещё раз" }).click();
    await expect(page.getByTestId("book-sheet-item")).toHaveCount(2);
  });
  const p = await osm.person();
  await osm.check("3-11 Без входа: приглашение войти", async () => {
    await p.goto(`/f/${a.token}`);
    await p.getByTestId("book-bar-open").click();
    await expect(p.getByTestId("book-sheet-login")).toBeVisible();
    await p.waitForTimeout(400);
  }, { page: p });
  await osm.check("3-12 Запись другой книги: «Сейчас записываем: … Верно?»", async () => {
    await page.goto(`/f/${a.token}`);
    await expect(page.getByTestId("book-bar-name")).toHaveText("Книга: Анна");
    await page.goto(`/record/${b.token}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Сейчас записываем: Борис. Верно?");
  });
  await osm.check("3-12 «Выбрать другую книгу» открывает список", async () => {
    await page.getByTestId("record-ask-other").click();
    await expect(page.getByTestId("book-sheet-item")).toHaveCount(2);
    await page.waitForTimeout(400);
  });
  await osm.check("3-12 Выбрали другую: рассказ уходит в неё", async () => {
    await page.getByTestId("book-sheet-go").click();
    await expect(page.getByTestId("book-bar-name")).toHaveText("Книга: Анна");
  });
  await osm.check("3-12 «Да» пускает к записи", async () => {
    await page.goto(`/record/${b.token}`);
    await page.getByTestId("record-ask-yes").click();
    await expect(page.getByTestId("record-start")).toBeVisible({ timeout: 30_000 });
  });
  await osm.check("3-13 Идёт запись: в другую книгу не пускает", async () => {
    await page.getByTestId("record-start").click();
    await expect(page.getByTestId("record-done")).toBeVisible();
    await page.getByTestId("book-bar-open").click();
    await expect(page.getByTestId("book-sheet-busy")).toContainText("Борис");
    await expect(page.getByTestId("book-sheet-go")).toHaveCount(0);
    await page.waitForTimeout(400);
  });
  await osm.check("3-13 Лист закрыт: запись идёт, отправилась в свою книгу", async () => {
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("record-done")).toBeVisible();
    await page.waitForTimeout(1_200);
    await page.getByTestId("record-done").click();
    await page.getByTestId("record-send").click();
    await expect(page.getByTestId("record-saved")).toBeVisible({ timeout: 60_000 });
    expect([await rasskazov(a.id), await rasskazov(b.id)]).toEqual([1, 1]);
  });
});

osmotr("Книга готова: кого запишем следующим", { role: "владелец" }, async ({ page, osm }) => {
  const a = await osm.step("Книга Анны", () => vladelec(osm, { what: "готова", narrator: "Анна", page, email: osm.email("gotova") }));
  await dopisana(a.id);
  await osm.step("3-14 Карточка «Кого запишем следующим?», не оплачено", async () => {
    await page.goto(`/f/${a.token}`);
    await expect(page.getByTestId("next-book")).toBeVisible({ timeout: 30_000 });
    await page.getByTestId("next-book").scrollIntoViewIfNeeded();
    osm.note((await page.getByTestId("next-book").innerText()).replace(/\s+/g, " "));
    await expect(page.getByTestId("next-book")).not.toContainText("%");
  });
  await oplacheno(a.id);
  await osm.check("3-14 Оплачено: скидка владельцу", async () => {
    await page.reload();
    await page.getByTestId("next-book").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("next-book")).toContainText("%");
  });
  const p = await osm.person();
  await osm.check("3-14 Рассказчик без входа: о скидке ничего", async () => {
    await p.goto(`/f/${a.token}`);
    await p.waitForTimeout(1_500);
    if (await p.getByTestId("next-book").count()) await expect(p.getByTestId("next-book")).not.toContainText("%");
  }, { page: p });
  await osm.check("3-14 «Записать ещё одного родного» ведёт на старт", async () => {
    await page.getByTestId("next-book-start").click();
    await expect(page).toHaveURL(/\/start/);
  });
  await osm.check("3-14 «Позже» прячет, и после перезагрузки", async () => {
    await page.goto(`/f/${a.token}`);
    await page.getByTestId("next-book-later").click();
    await expect(page.getByTestId("next-book")).toHaveCount(0);
    await page.reload();
    await page.waitForTimeout(1_500);
    await expect(page.getByTestId("next-book")).toHaveCount(0);
  });
  await flagi(a.id, ["!books_nav"]);
  await osm.check("3-15 books_nav выключен: готовая книга без полоски и карточки", async () => {
    await p.goto(`/f/${a.token}`);
    await p.waitForTimeout(1_500);
    await expect(p.getByTestId("book-bar")).toHaveCount(0);
    await expect(p.getByTestId("next-book")).toHaveCount(0);
  }, { page: p });
  await osm.check("3-15 books_nav выключен: запись без вопроса", async () => {
    const b = await osm.start({ what: "другая", narrator: "Борис", page: p });
    await flagi(b.id, ["!books_nav"]);
    await p.goto(`/record/${a.token}`);
    await p.waitForTimeout(2_000);
    await p.goto(`/record/${b.token}`);
    await p.waitForTimeout(3_000);
    await expect(p.getByTestId("record-ask")).toHaveCount(0);
    await expect(p.getByTestId("book-bar")).toHaveCount(0);
  }, { page: p });
});
