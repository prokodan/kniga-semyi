// Б3-2, область 4 (4-01…4-17, 4-20…4-22, 4-41): «Ваш Род» — приглашение, ссылка, запрос, ответ, второй Род, отказы.
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { db, davno, eshche, must, uchastnik, vladelec } from "../b32-support";
import { coupleBook, DYADYA, drevo, imena, inlawBook, itog, lavanda, nashi, OPEN, predok, priglasit, prishla, put, rodId, uncleBook, vRod, zapros } from "../b32-rod";
import { expect, osmotr } from "../stand";

osmotr("Род: приглашение по шагам и запрос", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const guest = await osm.person();
  await osm.check("4-01 «Ваш Род» без своих книг", async () => {
    await osm.login(osm.email("pustoy"), guest);
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-none")).toBeVisible();
    await expect(guest.getByTestId("rod-none").getByRole("link", { name: "Начать книгу" })).toBeVisible();
  }, { page: guest });
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  await osm.check("4-01 «Ваш Род»: книга ещё не в Роде", async () => {
    await page.goto("/account");
    await page.getByTestId("account-rod-link").click();
    await expect(page.getByText("Эта книга пока не в Роде.")).toBeVisible();
  });
  await osm.check("4-02 Шаг 1: «Через кого вы родня?»", async () => {
    await page.getByTestId("rod-new").click();
    await expect(page.getByTestId("rod-step-1")).toBeVisible();
  });
  await osm.check("4-02 Шаг 1 без человека дальше не пускает", async () => {
    await page.getByTestId("rod-next").click();
    await page.waitForTimeout(800);
    await expect(page.getByTestId("rod-step-1")).toBeVisible();
    osm.note(`подсказка браузера: ${await page.getByTestId("rod-person").evaluate((e) => (e as HTMLSelectElement).validationMessage)}`);
  });
  await osm.check("4-02 Шаг 2: «Что увидит родня»", async () => {
    await page.getByTestId("rod-person").selectOption(h.person("Степан Югай"));
    await page.getByTestId("rod-next").click();
    await expect(page.getByTestId("rod-warning")).toBeVisible();
  });
  await osm.check("4-02 Без «Понимаю» ссылки не дают", async () => {
    await page.getByTestId("rod-get").click();
    await page.waitForTimeout(800);
    await expect(page.getByTestId("rod-step-2")).toBeVisible();
  });
  let link = "";
  await osm.step("4-02 Шаг 3: ссылка со сроком 14 дней", async () => {
    await page.getByTestId("rod-ok").check();
    await page.getByTestId("rod-get").click();
    await expect(page.getByTestId("rod-step-3")).toBeVisible();
    link = await page.getByTestId("rod-link").inputValue();
    osm.secret(link.split("/").pop()!);
    const den = new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.now() + 14 * 86_400_000));
    await expect(page.getByTestId("rod-invite")).toContainText(den);
    expect(page.url()).not.toMatch(/[0-9a-f]{64}/);
  });
  await osm.check("4-04 «Скопировать ссылку»: надпись и целая ссылка", async () => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => osm.note("браузер не даёт читать буфер: проверена только надпись"));
    await page.getByTestId("rod-copy").click();
    await expect(page.getByTestId("rod-copy")).toHaveText(/Скопировано/);
    const v = await page.evaluate(() => navigator.clipboard.readText().catch(() => "")).catch(() => "");
    if (v) expect(v).toBe(link);
  });
  await osm.check("4-06 Ссылка без входа: ни имён, ни книги", async () => {
    await guest.context().clearCookies();
    await guest.goto(put(link));
    await expect(guest.getByTestId("rod-guest")).toBeVisible();
    expect(await guest.content()).not.toMatch(/Цай|Югай|лаванда/i);
  }, { page: guest });
  await osm.check("4-06 «У меня уже есть книга» ведёт на вход", async () => {
    await guest.getByTestId("rod-login").click();
    await expect(guest.getByTestId("auth-email")).toBeVisible();
  }, { page: guest });
  await osm.check("4-06 «Продолжить» ведёт на старт своей книги", async () => {
    await guest.goBack();
    await guest.getByTestId("rod-continue").click();
    await expect(guest).toHaveURL(/\/start/);
    await expect(guest.locator("main")).toBeVisible();
    expect(await guest.content()).not.toMatch(/Цай|лаванда/i);
  }, { page: guest });
  const g = await osm.step("4-06 После своей книги — экран запроса", () => prishla(osm, guest, link, { what: "можжевельник", src: uncleBook().src, who: "dyadya" }), { page: guest });
  await osm.check("4-09 Запрос без «Понимаю» не уходит", async () => {
    await guest.getByTestId("rod-send").click();
    await guest.waitForTimeout(800);
    await expect(guest.getByTestId("rod-request")).toBeVisible();
  }, { page: guest });
  await osm.step("4-09 «Запрос отправлен»: ждём ответа, чужих имён нет", async () => {
    await zapros(guest);
    await itog(guest, "sent");
    await expect(guest.getByTestId("rod-waiting")).toBeVisible();
    expect(await guest.content()).not.toMatch(/Цай|лаванда/i);
  }, { page: guest });
  await osm.check("4-09 Ссылка погасла после запроса", async () => {
    await guest.goto(put(link));
    await expect(guest.getByTestId("rod-gone")).toBeVisible();
  }, { page: guest });
  await osm.check("4-11 У пригласившего: кто просится", async () => {
    await page.goto("/account/rod");
    const ask = page.getByTestId("rod-ask");
    await expect(ask).toContainText("можжевельник");
    await expect(ask).toContainText(/•+@/);
    expect(await page.content()).not.toMatch(/Динара|Тимур|Арсен/);
  });
  await osm.check("4-13 Предупреждение сменилось: пригласившему говорят, чего ждать", async () => {
    await must("старый текст", db().from("rod_consents").update({ text_version: "старая" }).eq("family_id", g.id));
    await page.getByTestId("rod-yes").click();
    await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "theirs");
  });
  await osm.check("4-13 У просящей семьи: прочитать ещё раз", async () => {
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-renew")).toBeVisible();
  }, { page: guest });
  await osm.check("4-13 «Подтвердить»: «Спасибо, подтвердили.»", async () => {
    await guest.getByTestId("rod-ok").check();
    await guest.getByTestId("rod-renew").getByRole("button").click();
    await itog(guest, "accepted");
  }, { page: guest });
  await osm.step("4-11 «Да, это наши»: «Семья вошла в ваш Род.»", async () => {
    await nashi(page);
    await expect(page.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
  });
  await osm.check("4-11 У новой семьи тоже две семьи и вопрос об общем предке", async () => {
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
    await expect(guest.getByTestId("rod-anchor-ask")).toBeVisible();
  }, { page: guest });
  await osm.check("4-22 «Кто из ваших — …?»", async () => {
    await guest.getByTestId("rod-anchor-go").click();
    await expect(guest.getByTestId("rod-face")).toBeVisible();
  }, { page: guest });
  await osm.check("4-22 «Позже»: вопрос остаётся", async () => {
    await guest.getByTestId("rod-kin-later").click();
    await expect(guest.getByTestId("rod-anchor-ask")).toBeVisible();
  }, { page: guest });
  await osm.check("4-22 «Это один и тот же человек»: карточки соединены", () => predok(guest, g.person("Югай Степан")), { page: guest });
  await osm.check("4-22 Древа сошлись на этом человеке", async () => {
    await drevo(guest, g, OPEN);
    const n = await imena(guest);
    expect(n.filter((x) => /Степан/.test(x)), "Степан один").toHaveLength(1);
    expect(n.join()).toMatch(/Цай/);
  }, { page: guest });
  await osm.check("4-03 Книга уже в Роде: «В какой Род вы зовёте?»", async () => {
    await page.goto(`/account/rod/invite?book=${h.id}&person=${h.person("Цай Борис")}&step=2`);
    await expect(page.getByTestId("rod-where")).toContainText("Отдельный Род");
  });
});

osmotr("Род: ссылка отозвана, просрочена, чужая, своя", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  await osm.check("4-03 В древе никого нет: сначала добавить человека", async () => {
    const pusto = await eshche(osm, { what: "пустая", narrator: "Рая", page, email: h.email });
    await must("пустое древо", db().from("family_entities").delete().eq("family_id", pusto.id));
    await page.goto(`/account/rod/invite?book=${pusto.id}`);
    await expect(page.getByTestId("rod-step-1")).toBeVisible();
    osm.note(`на экране: ${(await page.getByTestId("rod-step-1").innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
    await expect(page.getByTestId("rod-nobody").or(page.getByTestId("rod-person")).first()).toBeVisible();
  });
  const revoked = await osm.step("4-04 Новая ссылка", () => priglasit(osm, page, h, "Степан Югай"));
  await osm.check("4-08 Своя же ссылка: «Это ваша ссылка»", async () => {
    await page.goto(put(revoked));
    await expect(page.getByTestId("rod-own")).toContainText("Отправьте её родным");
    await expect(page.getByTestId("rod-send")).toHaveCount(0);
  });
  await osm.check("4-08 «Мои приглашения»", async () => {
    await page.getByTestId("rod-own").getByRole("link", { name: "Мои приглашения" }).click();
    await expect(page.getByTestId("rod-invite")).toHaveCount(1);
  });
  await osm.check("4-04 «Отозвать ссылку»: её нет в списке", async () => {
    await page.getByTestId("rod-revoke").click();
    await itog(page, "revoked");
    await expect(page.getByTestId("rod-invite")).toHaveCount(0);
  });
  const old = await osm.step("4-07 Ссылка, у которой выйдет срок", async () => {
    const l = await priglasit(osm, page, h, "Степан Югай");
    await must("срок вышел", db().from("rod_invites").update({ expires_at: new Date(Date.now() - 60_000).toISOString() }).eq("family_id", h.id));
    return l;
  }, { shot: false });
  const texts: string[] = [];
  for (const [what, p] of [["4-04 4-07 отозванная", put(revoked)], ["4-07 просроченная", put(old)], ["4-07 выдуманная", `/rod/${"f".repeat(64)}`]] as const)
    await osm.check(`${what}: «Ссылка больше не действует»`, async () => {
      await guest.goto(p);
      await expect(guest.getByTestId("rod-gone")).toBeVisible();
      texts.push((await guest.locator("main").innerText()).trim());
      expect(await guest.content()).not.toMatch(/Цай|лаванда/i);
    }, { page: guest });
  const third = await osm.step("4-12 Незнакомая семья отправила запрос", async () => {
    const l = await priglasit(osm, page, h, "Степан Югай");
    const g = await prishla(osm, guest, l, { what: "незнакомцы", src: brothersFamily("brother", "family") as never, who: "chuzhie" });
    await zapros(guest);
    await itog(guest, "sent");
    await guest.goto(put(l));
    texts.push((await guest.locator("main").innerText()).trim());
    return g;
  }, { page: guest });
  await osm.check("4-07 Все четыре экрана одинаковы", async () => {
    osm.note(`разных экранов: ${new Set(texts).size}`);
    const bez = new Set(texts.map((t) => t.replace(/На главную|Ваш Род/g, "")));
    expect(bez.size).toBe(1);
  }, { page: guest });
  await osm.check("4-12 «Не знаю этих людей»: «Запрос отклонён»", async () => {
    await page.goto("/account/rod");
    await page.getByTestId("rod-no").click();
    await itog(page, "declined");
    await expect(page.getByTestId("rod-ask")).toHaveCount(0);
  });
  await osm.check("4-12 У просившего запрос пропал, книга как была", async () => {
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-book").first()).toBeVisible();
    await expect(guest.getByTestId("rod-waiting")).toHaveCount(0);
    await drevo(guest, third, OPEN);
    expect(await guest.content()).not.toMatch(/Цай|Югай/);
  }, { page: guest });
  const co = await osm.person();
  await osm.check("4-10 Соавтор чужой книги без своей: предлагают начать свою", async () => {
    const l = await priglasit(osm, page, h, "Степан Югай");
    const mail = osm.email("soavtor");
    await osm.login(mail, co);
    await uchastnik(mail, third.id, "editor");
    await co.goto(put(l));
    await expect(co.getByTestId("rod-continue")).toBeVisible();
    await expect(co.getByTestId("rod-send")).toHaveCount(0);
  }, { page: co });
  await osm.check("4-10 Читатель чужой книги: то же, что соавтор", async () => {
    await must("читатель", db().from("family_members").update({ role: "viewer" }).eq("family_id", third.id).neq("role", "owner"));
    await co.reload();
    await expect(co.getByTestId("rod-continue")).toBeVisible();
  }, { page: co });
  await osm.check("4-10 Соавтор открывает «Ваш Род»", async () => {
    await co.goto("/account/rod");
    await expect(co.getByTestId("rod-none")).toBeVisible();
  }, { page: co });
});

osmotr("Род: вход был давно", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  await osm.step("4-05 Код устарел, пока читали предупреждение", async () => {
    await page.goto(`/account/rod/invite?book=${h.id}&person=${h.person("Степан Югай")}&step=2`);
    await page.getByTestId("rod-ok").check();
    await davno(h.email);
    await page.getByTestId("rod-get").click();
    await expect(page.getByTestId("rod-reauth")).toBeVisible();
  });
  const kod = async () => {
    const email = page.getByTestId("auth-email");
    if ((await email.count()) && !(await email.inputValue())) await email.fill(h.email);
    await page.getByTestId("auth-send").click();
    await osm.code(page);
    await expect(page.getByTestId("rod-reauth")).toHaveCount(0, { timeout: 20_000 });
  };
  let link = "";
  await osm.check("4-05 Код введён: та же страница, ссылка получается", async () => {
    await kod();
    await expect(page.getByTestId("rod-step-2")).toBeVisible();
    await page.getByTestId("rod-ok").check();
    await page.getByTestId("rod-get").click();
    await expect(page.getByTestId("rod-step-3")).toBeVisible();
  });
  link = await priglasit(osm, page, h, "Степан Югай");
  await osm.step("Семья отправила запрос", async () => {
    await prishla(osm, guest, link, { ...DYADYA });
    await zapros(guest);
    await itog(guest, "sent");
  }, { page: guest, shot: false });
  await osm.check("4-05 «Да, это наши» со старым входом: сначала код", async () => {
    await page.goto("/account/rod");
    await davno(h.email);
    await page.getByTestId("rod-yes").click();
    await expect(page.getByTestId("rod-reauth")).toBeVisible();
  });
  await osm.check("4-05 После кода «Да, это наши» проходит", async () => {
    await kod();
    await page.getByTestId("rod-yes").click();
    await itog(page, "confirmed");
  });
  await osm.check("4-05 «Выйти из Рода» со старым входом: сначала код", async () => {
    const r = await rodId(page);
    await davno(h.email);
    await page.goto(`/account/rod/manage?book=${h.id}&rod=${r}&do=leave`);
    await expect(page.getByTestId("rod-reauth")).toBeVisible();
    await expect(page.getByTestId("rod-leave-yes")).toHaveCount(0);
  });
  await osm.check("4-05 После кода выход проходит", async () => {
    await kod();
    await page.getByTestId("rod-leave-yes").click();
    await itog(page, "left");
  });
});

osmotr("Род: три семьи, второй Род, исключённые", { role: "владелец", timeoutMin: 20 }, async ({ page, osm }) => {
  const [guest, third] = [await osm.person(), await osm.person()];
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  await drevo(guest, g, OPEN);
  const was = (await imena(guest)).length;
  const c = await osm.step("Книга третьей семьи", () => vladelec(osm, { what: "чабрец", page: third, src: inlawBook().src, who: "svaty" }), { shot: false });
  const zovut = await priglasit(osm, third, c, "Борис Цай");
  await osm.step("4-16 Книга уже в Роде идёт во второй: что скроется", async () => {
    await page.goto(put(zovut));
    await zapros(page);
    await expect(page.getByTestId("rod-second-step")).toBeVisible();
    expect(await page.content()).not.toMatch(/чабрец/i);
  });
  const skroetsya = Number(await page.getByTestId("rod-second-line").getAttribute("data-count"));
  await osm.check("4-16 «Не вступать»: вернулись, ничего не изменилось", async () => {
    await page.getByTestId("rod-skip").click();
    await expect(page.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
    await expect(page.getByTestId("rod-waiting")).toHaveCount(0);
  });
  await osm.step("4-16 «Понятно, вступить»: запрос ушёл, семья подтвердила", async () => {
    await page.goto(put(zovut));
    await zapros(page);
    await page.getByTestId("rod-second-step").getByTestId("rod-ok").check();
    await page.getByTestId("rod-send").click();
    await itog(page, "sent");
    await nashi(third);
  });
  await osm.check("4-16 В первом Роде скрылось столько, сколько обещали", async () => {
    await drevo(guest, g, OPEN);
    const n = await imena(guest);
    osm.note(`обещали ${skroetsya}, скрылось ${was - n.length}`);
    expect(was - n.length).toBe(skroetsya);
    expect(await guest.content()).not.toMatch(/Борис|Галина|Леонид|Алла|чабрец/i);
  }, { page: guest });
  await osm.check("4-16 «Ваш Род»: книга в двух Родах", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-one")).toHaveCount(2);
  });
  await osm.check("4-16 Общий предок второго Рода", () => predok(page, h.person("Цай Борис")));
  await osm.check("4-16 На древе: «Какой Род:»", async () => {
    await drevo(page, h, "?layer=rod");
    await expect(page.getByTestId("rod-choice").getByRole("link")).toHaveCount(2);
  });
  await osm.check("4-16 Родня двух Родов друг друга не видит", async () => {
    await drevo(third, c, OPEN);
    expect(await third.content()).not.toMatch(/Югай|Тимур|Динара/);
  }, { page: third });
  await osm.check("4-32 В двух Родах выбора «Что видит Род» нет", async () => {
    await page.goto("/account/rod");
    await page.getByTestId("rod-manage").first().click();
    await expect(page.getByTestId("rod-mode-locked")).toBeVisible();
  });

  const four = await osm.person();
  await osm.step("Четвёртая семья просится к книге из двух Родов", async () => {
    // ссылка «ни в какой Род» — такой она была бы, пока книга в Роде не состояла
    const l = await priglasit(osm, page, h, "Цай Галина");
    await must("ссылка без Рода", db().from("rod_invites").update({ rod_id: null, separate: false }).eq("family_id", h.id).is("used_at", null));
    await prishla(osm, four, l, { what: "полынь", src: brothersFamily("brother", "family") as never, who: "polyn" });
    await zapros(four);
    await itog(four, "sent");
  }, { shot: false });
  const confirm = await osm.check("4-14 «Да, это наши»: «В какой Род войдёт эта семья?»", async () => {
    await page.goto("/account/rod");
    await page.getByTestId("rod-yes").click();
    await expect(page).toHaveURL(/\/confirm/);
    await expect(page.getByTestId("rod-where").getByRole("radio")).toHaveCount(2);
    osm.note(`варианты: ${(await page.getByTestId("rod-where").innerText()).replace(/\n+/g, " | ")}`);
  });
  if (confirm) {
    // по спецификации (ROD.md §3, строка 11) его выбирает пригласивший, когда создаёт ссылку: «В какой Род вы зовёте?»
    await osm.check("4-14 «Отдельный Род» предлагают на приглашении", async () => {
      if (await page.getByText(/Отдельный Род/).count()) return;
      osm.note("на экране «В какой Род войдёт эта семья?» «Отдельного Рода» нет, только два своих");
      const p = await page.context().newPage();
      await p.goto(`/account/rod/invite?book=${h.id}&person=${h.person("Цай Галина")}&step=2`);
      await expect(p.getByText(/Отдельный Род/).first()).toBeAttached();
      await p.close();
    });
    const u = page.url();
    await osm.check("4-14 Без выбора не пускает, с выбором — вошла", async () => {
      await page.getByTestId("rod-yes").click();
      await page.waitForTimeout(500);
      await expect(page).toHaveURL(/\/confirm/);
      await page.getByTestId("rod-where").getByRole("radio").first().check();
      await page.getByTestId("rod-yes").click();
      await itog(page, "confirmed");
    });
    await osm.check("4-14 Запроса уже нет: «Этого запроса или ссылки уже нет.»", async () => {
      await page.goto(u);
      await itog(page, "gone");
    });
  }
});

osmotr("Род: исключённую семью зовёт другая", { role: "владелец", timeoutMin: 20 }, async ({ page, osm }) => {
  const [guest, third] = [await osm.person(), await osm.person()];
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  const dy = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  const s = await osm.step("Сваты вошли в тот же Род", () => vRod(osm, page, h, "Цай Борис", third, { what: "чабрец", src: inlawBook().src, own: "Борис Цай", who: "svaty" }), { shot: false });
  await osm.check("4-37 «Исключить семью»: сколько людей исчезнет", async () => {
    await page.goto("/account/rod");
    await page.getByTestId("rod-manage").click();
    await page.getByTestId("rod-family").filter({ hasText: /Леонид|чабрец/i }).getByTestId("rod-exclude-go").click();
    await expect(page.getByTestId("rod-exclude")).toBeVisible();
  });
  await osm.step("4-15 Сватов исключили", async () => {
    await page.getByTestId("rod-exclude-yes").click();
    await itog(page, "excluded");
  });
  const link = await osm.step("4-15 Дядя зовёт сватов обратно", async () => {
    return priglasit(osm, guest, dy, "Югай Степан");
  }, { page: guest });
  await osm.step("Сваты отправили запрос", async () => {
    await third.goto(put(link));
    await zapros(third);
    await itog(third, "sent");
  }, { page: third, shot: false });
  await osm.check("4-15 «Эту семью раньше исключили»", async () => {
    await guest.goto("/account/rod");
    await guest.getByTestId("rod-yes").click();
    await expect(guest.getByTestId("rod-barred")).toBeVisible();
    expect(await guest.locator("main").innerText(), "кто исключил, не сказано").not.toMatch(/лаванда|Оксана/i);
  }, { page: guest });
  await osm.check("4-15 «Создать отдельный Род»", async () => {
    await guest.getByTestId("rod-yes").click();
    await itog(guest, "confirmed");
    await expect(guest.getByTestId("rod-one")).toHaveCount(2);
  }, { page: guest });
  await osm.check("4-15 Исключившая семья сватов больше не видит", async () => {
    await drevo(page, h, OPEN);
    expect((await imena(page)).join()).not.toMatch(/Алла Цай/);
  });
  await osm.check("4-15 Исключившая зовёт сама: «Да, это наши» возвращает в тот же Род", async () => {
    const l = await priglasit(osm, page, h, "Цай Борис");
    await third.goto(put(l));
    await zapros(third);
    // книга сватов уже в «Отдельном Роде» — сначала второй шаг
    const vtoroy = third.getByTestId("rod-second-step");
    await expect(vtoroy.or(third.getByTestId("rod-notice"))).toBeVisible();
    if (await vtoroy.isVisible()) {
      await vtoroy.getByTestId("rod-ok").check();
      await third.getByTestId("rod-send").click();
    }
    await itog(third, "sent");
    await nashi(page);
    await expect(page.getByTestId("rod-one")).toHaveCount(1);
    void s;
  });
});

osmotr("Род: добавить ещё одну свою книгу", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  const more = await osm.step("Вторая своя книга", () => eshche(osm, { what: "чабрец", narrator: "Леонид", page, email: h.email, src: inlawBook().src }), { shot: false });
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  await osm.check("4-17 «Ваши другие книги» в настройках Рода", async () => {
    const r = await rodId(page);
    await page.goto(`/account/rod/manage?book=${h.id}&rod=${r}`);
    await expect(page.getByTestId("rod-add-go")).toHaveCount(1);
    await page.getByTestId("rod-add-go").scrollIntoViewIfNeeded();
  });
  await osm.check("4-17 Экран добавления: предупреждение и общий человек", async () => {
    await page.getByTestId("rod-add-go").click();
    await expect(page.getByTestId("rod-warning")).toBeVisible();
  });
  const addUrl = page.url();
  await osm.check("4-17 Без «Понимаю» не пускает", async () => {
    await page.getByTestId("rod-add-do").click();
    await page.waitForTimeout(800);
    await expect(page.getByTestId("rod-add-do")).toBeVisible();
  });
  await osm.check("4-17 Человек только в одной книге: понятный отказ", async () => {
    await page.getByTestId("rod-add-own").selectOption(more.person("Борис Цай"));
    await page.getByTestId("rod-ok").check();
    await page.getByTestId("rod-add-do").click();
    await expect(page.getByTestId("rod-notice")).toBeVisible();
    osm.note(`сказано: ${await page.getByTestId("rod-notice").innerText()}`);
  });
  await osm.check("4-17 «Книга вошла в Род.»", async () => {
    await page.goto(addUrl);
    await page.getByTestId("rod-add-own").selectOption(more.person("Борис Цай"));
    await page.getByTestId("rod-add-same").selectOption(h.person("Цай Борис"));
    await page.getByTestId("rod-ok").check();
    await page.getByTestId("rod-add-do").click();
    await itog(page, "added");
  });
  await osm.check("4-17 Книга уже в Роде: сразу управление", async () => {
    await page.goto(addUrl);
    await expect(page.getByTestId("rod-manage-page")).toBeVisible();
  });
  await osm.check("4-17 У родни появились люди второй книги", async () => {
    await drevo(guest, g, OPEN);
    expect((await imena(guest)).join()).toMatch(/Алла/);
  }, { page: guest });
  const co = await osm.person();
  const mail = osm.email("soavtor");
  await osm.step("Соавтор книги из Рода", async () => {
    await osm.login(mail, co);
    await uchastnik(mail, h.id, "editor");
  }, { shot: false });
  await osm.check("4-20 Соавтор видит слой «Род»", async () => {
    await drevo(co, h, OPEN);
    await expect(co.getByTestId("layer-rod")).toBeVisible();
    expect((await imena(co)).join()).toMatch(/Тимур/);
  }, { page: co });
  await osm.check("4-20 У соавтора на чужой карточке нет кнопок Рода", async () => {
    await co.getByTestId("tree-list").getByRole("button", { name: /Тимур/ }).first().click();
    await expect(co.getByRole("dialog")).toBeVisible();
    await expect(co.getByTestId("rod-foreign")).toHaveCount(0);
  }, { page: co });
  await osm.check("4-20 У соавтора на своей карточке нет «Скрыть от Рода»", async () => {
    await drevo(co, h, "?layer=rod");
    await imena(co);
    await co.getByTestId("tree-list").getByRole("button", { name: /Леонид/ }).first().click();
    await expect(co.getByRole("dialog")).toBeVisible();
    await expect(co.getByTestId("rod-hide")).toHaveCount(0);
  }, { page: co });
  await osm.check("4-20 Соавтору управление не открывается", async () => {
    const r = await rodId(page);
    await co.goto(`/account/rod/manage?book=${h.id}&rod=${r}`);
    await expect(co.getByTestId("rod-manage-page")).toHaveCount(0);
  }, { page: co });
  const chitatel = await osm.person();
  const tiho = async (what: string) => {
    for (const q of ["", OPEN]) {
      await drevo(chitatel, h, q);
      expect(await chitatel.content(), what).not.toMatch(/Динара|Тимур|Арсен|layer-rod|data-testid="rod-/);
    }
  };
  await osm.check("4-21 По ссылке без входа: ни слоя, ни чужих имён", () => tiho("ссылка без входа"), { page: chitatel });
  await osm.check("4-21 Читатель: то же", async () => {
    const m = osm.email("chitatel");
    await osm.login(m, chitatel);
    await uchastnik(m, h.id, "viewer");
    await tiho("читатель");
    const r = await rodId(page);
    await chitatel.goto(`/account/rod/manage?book=${h.id}&rod=${r}`);
    await expect(chitatel.getByTestId("rod-manage-page")).toHaveCount(0);
  }, { page: chitatel });
  void coupleBook;
});
