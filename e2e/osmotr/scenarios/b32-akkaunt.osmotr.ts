// Б3-2, область 9: вход, сессии, почта, владение книгой, настройки.
import type { Page } from "@playwright/test";
import { unsubToken } from "@/lib/mail/lifecycle/unsub";
import { emailHmac } from "../../../lib/auth/core";
import { E2E_ENV } from "../../support";
import { akk, davno, db, eshche, must, rows, uchastnik, vladelec } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const proshlo = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const poslat = async (page: Page, mail: string) => {
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(mail);
  await page.getByTestId("auth-send").click();
  await expect(page.getByTestId("dev-code")).toBeVisible();
};
const neverno = async (page: Page) => {
  const c = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(c === "000000" ? "111111" : "000000");
  await page.getByTestId("auth-verify").click();
};
/** Попросить новый код, не дожидаясь минуты: прежний «ушёл давно». */
const eshcheKod = async (osm: Osm, page: Page, mail: string) => {
  await must("код давно", db().from("auth_codes").update({ created_at: proshlo(2) }).eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, mail)));
  await page.getByRole("button", { name: /Отправить код ещё раз/ }).click({ timeout: 75_000 });
};

osmotr("Вход: коды, попытки, лимит", { role: "гость", timeoutMin: 10 }, async ({ page, osm }) => {
  const mail = osm.email("vhod");
  await osm.step("9-01 Кабинет без входа ведёт на «Вход»", async () => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login\?next=/);
    await expect(page.getByTestId("auth-email")).toBeVisible();
  });
  await osm.step("9-01 Почта, «Получить код»: шесть цифр", async () => {
    await page.getByTestId("auth-email").fill(mail);
    await page.getByTestId("auth-send").click();
    await expect(page.getByTestId("auth-code")).toBeVisible();
  });
  await osm.check("9-01 Неверный код: «Осталось попыток: 4»", async () => {
    await neverno(page);
    await expect(page.getByText(/Осталось попыток: 4/)).toBeVisible();
  });
  await osm.check("9-03 Пять неверных: «Попытки закончились»", async () => {
    for (let i = 3; i >= 0; i--) {
      await neverno(page);
      if (i) await expect(page.getByText(new RegExp(`Осталось попыток: ${i}`))).toBeVisible();
    }
    await expect(page.getByText(/Попытки закончились/)).toBeVisible();
  });
  let staryi = "";
  await osm.check("9-03 «Отправить код ещё раз»: пришёл новый", async () => {
    staryi = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
    await eshcheKod(osm, page, mail);
    await expect(page.getByTestId("dev-code").locator("strong")).not.toHaveText(staryi);
  });
  await osm.check("9-03 Прежний код погас", async () => {
    await page.getByTestId("auth-code").fill(staryi);
    await page.getByTestId("auth-verify").click();
    await expect(page.getByText(/не подошёл|Осталось попыток/).first()).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
  await osm.check("9-03 11-53 Код старше 10 минут: «Код устарел»", async () => {
    await must("срок", db().from("auth_codes").update({ expires_at: proshlo(1) }).eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, mail)));
    await page.getByTestId("auth-code").fill(((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim());
    await page.getByTestId("auth-verify").click();
    await expect(page.getByText(/Код устарел/)).toBeVisible();
  });
  await osm.check("9-03 «Другая почта» возвращает к почте", async () => {
    await page.getByRole("button", { name: /Другая почта/ }).click();
    await expect(page.getByTestId("auth-email")).toBeVisible();
  });
  await osm.step("9-01 Верный код: вошли в кабинет", async () => {
    const m = osm.email("vhod2");
    await osm.login(m, page);
    await expect(page.getByTestId("account-email")).toBeVisible();
    expect(await page.content()).not.toContain(m);
  });
  await osm.check("9-10 Без центра и без книг: «Мои книги»", async () => {
    await page.goto("/account/enter");
    await expect(page).toHaveURL(/\/account$/);
  });
  const ekran = async (m: string) => {
    const p = await osm.person();
    await poslat(p, m);
    return (await p.locator("main").innerText()).replace(/\d{6}/g, "").replace(/\d+ с/g, "").trim();
  };
  await osm.check("9-04 Знакомая и незнакомая почта: ответ одинаковый", async () => {
    const [a, b] = [await ekran(osm.email("vhod2")), await ekran(osm.email("neznakomaya"))];
    expect(a).toBe(b);
  });
  await osm.check("9-03 Больше пяти писем за час: понятный отказ", async () => {
    const p = await osm.person();
    const m = osm.email("chastit");
    await poslat(p, m);
    const [row] = await rows<Record<string, unknown>>("код", db().from("auth_rate").select("*").order("id", { ascending: false }).limit(1)).catch(() => []);
    osm.note(`строка лимита: ${Object.keys(row ?? {}).join(",")}`);
    for (let i = 0; i < 4; i++) {
      await must("код давно", db().from("auth_codes").update({ created_at: proshlo(2) }).eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, m)));
      await poslat(p, m);
    }
    await must("код давно", db().from("auth_codes").update({ created_at: proshlo(2) }).eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, m)));
    await p.goto("/login");
    await p.getByTestId("auth-email").fill(m);
    await p.getByTestId("auth-send").click();
    await expect(p.getByText(/Попробуйте через|Слишком/)).toBeVisible();
    osm.note((await p.getByText(/Попробуйте через|Слишком/).first().innerText()).slice(0, 160));
    await osm.check("9-03 Как выглядит отказ по лимиту", async () => {}, { page: p });
  }, { shot: false });
  await osm.check("9-08 Google не настроен: кнопки «Войти через Google» нет", async () => {
    const p = await osm.person();
    await p.goto("/login");
    await expect(p.getByText(/Google/)).toHaveCount(0);
  }, { shot: false });
  await osm.check("11-35 Двойное нажатие «Получить код»: код один", async () => {
    const p = await osm.person();
    const m = osm.email("dvazhdy");
    await p.goto("/login");
    await p.getByTestId("auth-email").fill(m);
    await p.getByTestId("auth-send").dblclick();
    await expect(p.getByTestId("dev-code")).toBeVisible();
    await p.waitForTimeout(1_000);
    expect(await rows("коды", db().from("auth_codes").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, m)))).toHaveLength(1);
    await osm.code(p);
    await expect(p).toHaveURL(/\/account/);
  });
});

osmotr("Сохранить книгу: владелец по ссылке", { role: "ссылка", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.start({ what: "без почты", narrator: "Анна" });
  await osm.check("9-11 Полоска «Сделать меня владельцем»", async () => {
    await page.goto(`/f/${b.token}`);
    await expect(page.getByTestId("owner-banner-claim")).toBeVisible();
  });
  await osm.check("9-11 «Сохранить книгу» в шапке: зачем это", async () => {
    await page.getByTestId("account-nav-save").click();
    await expect(page.getByTestId("account-nav-save-why")).toBeVisible();
    await page.keyboard.press("Escape");
  });
  const mail = osm.email("hozyain");
  await osm.step("9-11 Почта для книги", async () => {
    await page.goto(`/account/claim/${b.token}`);
    await page.getByTestId("auth-email").fill(mail);
    await page.getByTestId("auth-send").click();
    await expect(page.getByTestId("dev-code")).toBeVisible();
  });
  await osm.step("9-11 Код принят: книга в «Мои книги», роль «владелец»", async () => {
    await osm.code(page);
    await expect(page.locator(`[data-testid="account-book"][data-family="${b.id}"]`)).toBeVisible();
    await expect(page.getByTestId("account-book-role").first()).toHaveAttribute("data-role", "owner");
  });
  await osm.check("9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.»", async () => {
    await page.goto(`/account/claim/${b.token}`);
    await expect(page.getByTestId("claim-mine")).toBeVisible();
  });
  const g = await osm.person();
  await osm.check("9-13 С другого телефона: «У книги появился владелец»", async () => {
    await g.goto(`/f/${b.token}`);
    await expect(g.getByTestId("owner-banner-notice")).toContainText("Это не вы? Напишите нам");
    osm.note(`ссылок в полоске: ${await g.getByTestId("owner-banner-notice").getByRole("link").count()}`);
  }, { page: g });
  await osm.check("9-13 «Напишите нам» — есть куда нажать", async () => {
    await expect(g.getByTestId("owner-banner-notice").getByRole("link")).not.toHaveCount(0);
  }, { page: g });
  await osm.check("9-11 Ссылка семьи работает как раньше", async () => {
    await expect(g.getByRole("heading", { name: osm.bookName("без почты") })).toBeVisible();
  }, { page: g, shot: false });
  await osm.check("9-13 Через 14 дней полоски нет", async () => {
    await must("давно", db().from("families").update({ owner_claimed_at: proshlo(15 * 24 * 60) }).eq("id", b.id));
    await must("давно", db().from("family_members").update({ created_at: proshlo(15 * 24 * 60) }).eq("family_id", b.id));
    await g.reload();
    await expect(g.getByTestId("owner-banner-notice")).toHaveCount(0);
  }, { page: g, shot: false });
  await osm.check("9-12 Книга с владельцем: «У этой книги уже есть владелец»", async () => {
    await g.goto(`/account/claim/${b.token}`);
    await expect(g.getByTestId("claim-has-owner")).toBeVisible();
  }, { page: g });
});

osmotr("Настройки: имя, язык, напоминания, меню", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "настройки", narrator: "Анна", page }), { shot: false });
  await osm.check("9-14 Меню с кружком", async () => {
    await page.goto("/account");
    await page.getByTestId("account-nav-avatar").click();
    await expect(page.getByTestId("account-nav-menu")).toBeVisible();
  });
  await osm.check("9-14 «Настройки»", async () => {
    await page.getByTestId("account-nav-settings").click();
    await expect(page.getByTestId("account-settings")).toBeVisible();
  });
  const imya = async (v: string, note: string) => {
    await page.goto("/account/settings");
    const f = page.getByTestId("settings-name-input");
    await f.evaluate((e, x) => {
      (e as HTMLInputElement).removeAttribute("maxlength");
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(e, x);
      e.dispatchEvent(new Event("input", { bubbles: true }));
    }, v);
    await page.getByTestId("settings-name-save").click();
    await expect(page.getByTestId("settings-name-note")).toHaveAttribute("data-note", note);
  };
  await osm.check("9-14 Имя сохранено, буква в кружке новая", async () => {
    await imya("Ақбота", "ok");
    await expect(page.getByTestId("account-nav-avatar")).toHaveText("А");
  });
  await osm.check("9-14 Слишком длинное имя: понятная ошибка", () => imya("Очень".repeat(40), "long"));
  await osm.check("9-14 Запрещённые знаки: понятная ошибка", () => imya("<b>http://x.test</b>", "bad"));
  await osm.check("9-14 После ошибок имя прежнее", async () => {
    await page.goto("/account/settings");
    await expect(page.getByTestId("settings-name-input")).toHaveValue("Ақбота");
  });
  await osm.check("9-17 «Отключить напоминания»", async () => {
    await page.getByTestId("account-reminders-toggle").click();
    await expect(page.getByTestId("account-reminders-ok")).toBeVisible();
    await page.getByTestId("account-reminders").scrollIntoViewIfNeeded();
  });
  const d2 = await osm.person();
  await osm.check("9-17 На другом устройстве тоже отключены", async () => {
    await osm.login(b.email, d2);
    await d2.goto("/account/settings");
    await expect(d2.getByTestId("account-reminders-toggle")).toHaveText(/Включить/);
    await d2.getByTestId("account-reminders").scrollIntoViewIfNeeded();
  }, { page: d2 });
  await osm.check("9-17 «Включить напоминания»", async () => {
    await d2.getByTestId("account-reminders-toggle").click();
    await expect(d2.getByTestId("account-reminders-toggle")).toHaveText(/Отключить/);
  }, { page: d2 });
  await osm.check("9-15 Язык интерфейса: қазақша", async () => {
    await page.goto("/account/settings");
    const l = page.getByTestId("settings-locale");
    await l.getByTestId("locale-switcher").click();
    const list = page.locator('[data-testid="sheet-site-lang"][data-open="true"]');
    await list.getByTestId("sheet-site-lang-list-kk").click();
    await expect(page.locator("html")).toHaveAttribute("lang", /kk/);
  });
  await osm.check("9-15 Кабинет на казахском", async () => {
    await page.goto("/account");
    await expect(page.locator("html")).toHaveAttribute("lang", /kk/);
  });
  await osm.check("9-15 После выхода и входа язык тот же", async () => {
    await page.getByTestId("account-logout").click();
    await expect(page).toHaveURL(/\/login/);
    await osm.login(b.email, page);
    await expect(page.locator("html")).toHaveAttribute("lang", /kk/);
  });
  await osm.check("9-15 Язык рассказа в книге не изменился", async () => {
    const [f] = await rows<{ book_langs: string[] }>("языки", db().from("families").select("book_langs").eq("id", b.id));
    osm.note(`языки книги: ${f!.book_langs.join(",")}`);
    expect(f!.book_langs).toContain("ru");
  }, { shot: false });
});

osmotr("Отписка из письма", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "отписка", narrator: "Анна", page }), { shot: false });
  const id = await akk(b.email);
  const g = await osm.person();
  await osm.check("9-18 Живая ссылка: «Напоминания отключены» без входа", async () => {
    const t = unsubToken(E2E_ENV.AUTH_PEPPER, id);
    osm.secret(t);
    await g.goto(`/api/mail/unsubscribe?t=${t}`);
    await expect(g.getByText(/Напоминания отключены/).first()).toBeVisible();
  }, { page: g });
  await osm.check("9-18 В кабинете они и правда отключены", async () => {
    await page.goto("/account/settings");
    await expect(page.getByTestId("account-reminders-toggle")).toHaveText(/Включить/);
    await page.getByTestId("account-reminders").scrollIntoViewIfNeeded();
  });
  await osm.check("9-18 Ссылка старше 90 дней: «Ссылка устарела»", async () => {
    const t = unsubToken(E2E_ENV.AUTH_PEPPER, id, new Date(Date.now() - 91 * 86_400_000));
    osm.secret(t);
    await g.goto(`/api/mail/unsubscribe?t=${t}`);
    await expect(g.getByText(/Ссылка устарела/).first()).toBeVisible();
  }, { page: g });
  await osm.check("9-18 «Открыть кабинет»", async () => {
    await g.getByRole("link", { name: /кабинет/i }).first().click();
    await expect(g).toHaveURL(/\/login|\/account/);
  }, { page: g });
});

osmotr("Безопасность: сессии и смена почты", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "сейф", narrator: "Анна", page }), { shot: false });
  const p2 = await osm.person();
  await osm.login(b.email, p2);
  await osm.check("9-19 «Мои сессии»: два устройства", async () => {
    await page.goto("/account/security");
    await expect(page.getByTestId("session")).toHaveCount(1);
    await expect(page.getByTestId("session-current")).toHaveCount(1);
  });
  await osm.check("9-19 Другое устройство закрыто: там просят вход", async () => {
    await page.getByTestId("session-revoke").click();
    await expect(page.getByTestId("session")).toHaveCount(0);
    await p2.goto("/account");
    await expect(p2).toHaveURL(/\/login/);
  });
  await osm.check("9-19 «Выйти везде», «Отмена»: ничего не изменилось", async () => {
    await page.getByTestId("logout-all").click();
    await expect(page.getByTestId("logout-all-confirm")).toBeVisible();
  });
  await osm.check("9-19 «Отмена»", async () => {
    await page.getByTestId("logout-all-confirm").getByRole("button", { name: "Отмена" }).click();
    await page.reload();
    await expect(page.getByTestId("session-current")).toHaveCount(1);
  });
  const smena = async (mail: string) => {
    await page.goto("/account/security");
    await page.getByTestId("change-email-open").click();
    await page.getByTestId("change-email-input").fill(mail);
    await page.getByTestId("change-email-send").click();
  };
  await osm.check("9-21 Своя же почта: понятный отказ", async () => {
    await smena(b.email);
    await page.waitForTimeout(1_500);
    await expect(page.getByTestId("dev-change-codes")).toHaveCount(0);
    osm.note((await page.locator("main").getByText(/уже|эта почта|ваша/i).allInnerTexts()).slice(0, 3).join(" | "));
  });
  const kody = async () => {
    const dev = page.getByTestId("dev-change-codes");
    await expect(dev).toBeVisible();
    const [a, c] = (await dev.locator("strong").allTextContents()).map((x) => x.trim());
    osm.secret(a!);
    osm.secret(c!);
    return [a!, c!] as const;
  };
  const zanyata = osm.email("zanyata");
  const p3 = await osm.person();
  await osm.login(zanyata, p3);
  await osm.check("9-21 Почта чужого аккаунта: отказ, почта прежняя", async () => {
    await smena(zanyata);
    const [a, c] = await kody();
    await page.getByTestId("change-email-old-code").fill(a);
    await page.getByTestId("change-email-new-code").fill(c);
    await page.getByTestId("change-email-confirm").click();
    await page.waitForTimeout(1_500);
    await expect(page.getByTestId("change-email-done")).toHaveCount(0);
  });
  await osm.check("9-21 Почта прежняя", async () => {
    const [x] = await rows<{ id: string }>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, b.email)));
    expect(x).toBeTruthy();
  }, { shot: false });
  const nova = osm.email("novaya");
  const zhdat = () => must("смена давно", db().from("email_changes").update({ created_at: proshlo(2) }).eq("account_id", idA));
  const idA = await akk(b.email);
  await osm.check("9-20 «Сменить почту»: коды на оба адреса", async () => {
    await zhdat();
    await smena(nova);
    await kody();
  });
  await osm.check("9-21 Неверный код: понятный отказ", async () => {
    const [a] = await kody();
    await page.getByTestId("change-email-old-code").fill(a);
    await page.getByTestId("change-email-new-code").fill("000000");
    await page.getByTestId("change-email-confirm").click();
    await expect(page.getByText(/Осталось попыток|не подош/).first()).toBeVisible();
  });
  await osm.check("9-21 «Не менять»", async () => {
    await page.goto("/account/security");
    await page.getByTestId("change-email-open").click();
    await page.getByRole("button", { name: /Не менять/ }).click();
    await expect(page.getByTestId("change-email-open")).toBeVisible();
  });
});

osmotr("Смена почты: верные коды", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "новая почта", narrator: "Анна", page, email: osm.email("staraya") }), { shot: false });
  const nova = osm.email("novaya2");
  const idA = await akk(b.email);
  const kody = async () => {
    const dev = page.getByTestId("dev-change-codes");
    await expect(dev).toBeVisible();
    const [a, c] = (await dev.locator("strong").allTextContents()).map((x) => x.trim());
    osm.secret(a!);
    osm.secret(c!);
    return [a!, c!] as const;
  };
  const p4 = await osm.person();
  await osm.login(b.email, p4);
  await osm.step("9-20 Оба кода верные: почта новая", async () => {
    await page.goto("/account/security");
    await page.getByTestId("change-email-open").click();
    await page.getByTestId("change-email-input").fill(nova);
    await page.getByTestId("change-email-send").click();
    const [a, c] = await kody();
    await page.getByTestId("change-email-old-code").fill(a);
    await page.getByTestId("change-email-new-code").fill(c);
    await page.getByTestId("change-email-confirm").click();
    await expect(page.getByTestId("change-email-done")).toBeVisible();
  });
  await osm.check("9-20 Остальные устройства вышли", async () => {
    await p4.goto("/account");
    await expect(p4).toHaveURL(/\/login/);
  }, { shot: false });
  await osm.check("9-20 По старой почте книг не видно", async () => {
    await must("код давно", db().from("auth_codes").update({ created_at: proshlo(2) }).eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, b.email)));
    await osm.login(b.email, p4);
    await expect(p4).toHaveURL(/\/account/);
    await expect(p4.getByTestId("account-book")).toHaveCount(0);
  }, { page: p4 });
  await osm.check("9-21 Почта вернула письмо: «смените адрес»", async () => {
    await must("возврат", db().from("accounts").update({ email_bounced_at: new Date().toISOString() }).eq("id", idA));
    await page.goto("/account/security");
    await expect(page.getByTestId("email-bounced")).toBeVisible();
  });
  await osm.check("9-19 «Да, выйти везде»: просит вход", async () => {
    await page.getByTestId("logout-all").click();
    await page.getByTestId("logout-all-yes").click();
    await expect(page).toHaveURL(/\/login/);
  });
  await osm.check("9-20 Вход по новой почте: книги на месте", async () => {
    await osm.login(nova, page);
    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByTestId("account-book")).toHaveCount(1);
  });
});

osmotr("Удалить аккаунт", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "останется", narrator: "Анна", page }), { shot: false });
  const co = await osm.person();
  const mail = osm.email("naslednik");
  await osm.login(mail, co);
  await uchastnik(mail, b.id, "editor");
  await osm.check("9-45 Владельцу: сначала передать или удалить книгу", async () => {
    await page.goto("/account/settings");
    await expect(page.getByTestId("settings-delete-owner")).toBeVisible();
    await expect(page.getByTestId("settings-delete-btn")).toHaveCount(0);
    await page.getByTestId("settings-delete").scrollIntoViewIfNeeded();
  });
  const { peredat } = await import("../b32-support");
  await osm.check("9-45 Ссылка «передать» ведёт к передаче книги", async () => {
    await page.getByTestId("settings-delete-transfer").click();
    await expect(page.getByTestId("cabinet-transfer")).toBeVisible();
  });
  await osm.step("9-39 Книга передана соавтору", () => peredat(osm, page, b, co, mail), { page: co });
  await osm.check("9-45 Без галочки не удаляет", async () => {
    await page.goto("/account/settings");
    await page.getByTestId("settings-delete-btn").click();
    await page.waitForTimeout(1_000);
    await expect(page).toHaveURL(/settings/);
  });
  await osm.check("9-45 Вход давно: сначала код", async () => {
    await davno(b.email);
    await page.getByTestId("settings-delete-confirm").check();
    await page.getByTestId("settings-delete-btn").click();
    await expect(page.getByTestId("auth-send")).toBeVisible();
  });
  await osm.step("9-45 Аккаунт удалён", async () => {
    await page.getByTestId("auth-email").fill(b.email); // почту просят ввести заново
    await page.getByTestId("auth-send").click();
    await osm.code(page);
    await page.waitForTimeout(1_500);
    await page.goto("/account/settings");
    await page.getByTestId("settings-delete-confirm").check();
    await page.getByTestId("settings-delete-btn").click();
    await expect(page).toHaveURL(/\/$/);
  });
  await osm.check("9-45 Кабинет закрыт, книга у нового владельца цела", async () => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);
    await co.goto("/account");
    await expect(co.getByTestId("account-book")).toHaveCount(1);
  }, { page: co });
  await osm.check("9-46 Вход той же почтой: пустой аккаунт", async () => {
    await must("код давно", db().from("auth_codes").update({ created_at: proshlo(2) }).eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, b.email)));
    await osm.login(b.email, page);
    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByTestId("account-book")).toHaveCount(0);
  });
});

osmotr("Несколько книг: переключатель", { role: "владелец", timeoutMin: 8 }, async ({ page, osm }) => {
  const a = await osm.step("Первая книга", () => vladelec(osm, { what: "первая", narrator: "Анна", page }), { shot: false });
  const b = await osm.step("Вторая книга", () => eshche(osm, { what: "вторая", narrator: "Борис", page, email: a.email }), { shot: false });
  await osm.check("9-48 «Мои книги»: обе", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-book")).toHaveCount(2);
  });
  await osm.check("9-48 Переключатель книг", async () => {
    await page.goto(`/f/${a.token}`);
    await page.getByTestId("book-bar-open").click();
    await expect(page.getByTestId("book-sheet")).toHaveAttribute("data-open", "true");
    await expect(page.getByTestId("book-sheet-item")).toHaveCount(2);
  });
  await osm.check("9-48 Открылась другая книга, запись — в неё", async () => {
    await page.getByTestId("book-sheet-item").filter({ hasText: osm.bookName("вторая") }).first().click();
    if (await page.getByTestId("book-sheet-go").isVisible().catch(() => false)) await page.getByTestId("book-sheet-go").click();
    await expect(page).toHaveURL(/\/f\/|\/record\//);
    await expect(page.locator(`[data-testid="book-bar"][data-family="${b.id}"]`)).toBeVisible();
  });
});
