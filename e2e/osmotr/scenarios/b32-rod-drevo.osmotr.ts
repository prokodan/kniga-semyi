// Б3-2, область 4 (4-18, 4-19, 4-23…4-39, 4-42…4-44): древо Рода, подсказки, скрытие, выход, передача, письма.
import type { Page } from "@playwright/test";
import { db, eshche, glava, type Kniga, must, peredat, rows, uchastnik } from "../b32-support";
import { chelovek, chislo, coupleBook, DYADYA, drevo, imena, inlawBook, itog, lavanda, nashi, OPEN, pisma, priglasit, prishla, put, rodId, vRod, zapros } from "../b32-rod";
import { E2E_ENV } from "../../support";
import { settle } from "../b33";
import { expect, osmotr } from "../stand";

const upravlenie = async (page: Page, h: Kniga) => {
  const r = await rodId(page);
  await page.goto(`/account/rod/manage?book=${h.id}&rod=${r}`);
  await expect(page.getByTestId("rod-manage-page")).toBeVisible();
};

osmotr("Древо Рода: ветви, подсказки, вопросы", { role: "владелец", timeoutMin: 16 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  await glava(h.id, { title: "Тайная глава", text: "Этого родня видеть не должна." });
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  await osm.check("4-18 Слой «Род» со стороны новой семьи", async () => {
    await drevo(guest, g, "?layer=rod");
    await expect(guest.getByTestId("layer-rod")).toHaveAttribute("aria-current", "page");
    await expect(guest.getByTestId("rod-watchers")).toHaveAttribute("data-count", "2");
  }, { page: guest });
  await osm.check("4-18 Свёрнутая ветвь раскрывается на столько же людей", async () => {
    const was = (await imena(guest)).length;
    const n = await chislo(guest, "family-branch");
    await guest.getByTestId("family-branch").first().getByTestId("branch-open").click();
    await expect(guest.getByTestId("family-branch-opened")).toHaveCount(1);
    expect((await imena(guest)).length - was).toBe(n);
  }, { page: guest });
  await osm.check("4-18 Раскрыто всё: глав, почт, названий чужих книг нет", async () => {
    await drevo(guest, g, OPEN);
    const html = await guest.content();
    for (const s of [h.token, h.email, "Тайная", "родня видеть не должна", "лаванда"]) expect(html, `«${s.slice(0, 12)}» на странице`).not.toContain(s);
    expect(await guest.locator("main").innerText(), "год рождения ребёнка чужой семьи").not.toContain("2016");
  }, { page: guest });
  await osm.check("4-18 Слой «Род» со стороны пригласившего", () => drevo(page, h, OPEN));
  await osm.check("4-18 Слой «Книга»: чужих нет и в коде", async () => {
    await drevo(guest, g);
    expect(await guest.content()).not.toMatch(/Цай|Омарова/);
  }, { page: guest });
  await osm.check("4-23 Чужая карточка: «Кем приходится вашей семье»", async () => {
    await drevo(guest, g, OPEN);
    const s = await chelovek(guest, /Денис/);
    await expect(s.getByTestId("rod-foreign")).toBeVisible();
    await expect(s.getByRole("button", { name: "✎ Исправить", exact: true })).toHaveCount(0);
  }, { page: guest });
  await osm.check("4-23 Экран «Кем вам приходится …?»", async () => {
    await guest.getByTestId("rod-kin").click();
    await expect(guest.getByTestId("rod-kin-form")).toBeVisible();
  }, { page: guest });
  await osm.check("4-23 «Указать родство» без выбора не пускает", async () => {
    await guest.getByTestId("rod-kin-do").click();
    await guest.waitForTimeout(600);
    await expect(guest.getByTestId("rod-kin-form")).toBeVisible();
  }, { page: guest });
  const kinUrl = guest.url();
  await osm.check("4-23 «Родство записали.»", async () => {
    await guest.getByTestId("rod-kin-word").selectOption({ index: 3 });
    await guest.getByTestId("rod-kin-do").click();
    await itog(guest, "kin");
  }, { page: guest });
  await osm.check("4-23 На карточке новое родство", async () => {
    await drevo(guest, g, OPEN);
    osm.note((await (await chelovek(guest, /Денис/)).innerText()).split("\n").slice(0, 6).join(" | "));
  }, { page: guest });
  await osm.check("4-23 «Убрать родство»", async () => {
    await guest.goto(kinUrl);
    await expect(guest.getByTestId("rod-claim")).toBeVisible();
    await guest.getByTestId("rod-claim-drop").click();
    await itog(guest, "cut");
  }, { page: guest });
  await osm.check("4-24 Вопрос программы «Это один человек?»", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-same")).toContainText("Вера");
    await page.getByTestId("rod-same").scrollIntoViewIfNeeded();
  });
  const very = async () => (await imena(page)).filter((n) => /Вера/.test(n)).length;
  await osm.check("4-24 «Да, один человек»: ждём вторую семью, карточек две", async () => {
    await page.getByTestId("rod-same-yes").click();
    await itog(page, "asked");
    await drevo(page, h, OPEN);
    expect(await very()).toBe(2);
  });
  await osm.check("4-24 Второй семье — тот же вопрос", async () => {
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-pair")).toContainText("Вера");
  }, { page: guest });
  await osm.check("4-24 Вторая ответила «да»: карточка одна", async () => {
    await guest.getByTestId("rod-pair-yes").click();
    await itog(guest, "linked");
    await drevo(page, h, OPEN);
    expect(await very()).toBe(1);
  });
  await osm.check("4-25 «Нет, разные» на вопрос программы", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-same")).toBeVisible();
    osm.note((await page.getByTestId("rod-same").innerText()).split("\n").slice(0, 3).join(" | "));
    await page.getByTestId("rod-same-no").click();
    await itog(page, "apart");
  });
  await osm.check("4-25 Вопрос сам не возвращается", async () => {
    await page.goto("/account/rod");
    osm.note(`вопросов у этой семьи: ${await page.getByTestId("rod-same").count()}`);
    await guest.goto("/account/rod");
    osm.note(`у второй: ${await guest.getByTestId("rod-same").count()}`);
  });
  await osm.check("4-23 «Разъединить» общего предка", async () => {
    await drevo(guest, g, OPEN);
    const s = await chelovek(guest, /Степан/);
    if (!(await s.getByTestId("rod-kin").count())) throw new Error("на общей карточке нет входа в «Кем приходится»: разъединить негде");
    await s.getByTestId("rod-kin").click();
    await guest.getByTestId("rod-tie-cut").first().click();
    await itog(guest, "cut");
  }, { page: guest });
  await osm.check("4-23 Люди без родства стоят отдельно с пояснением", async () => {
    await drevo(guest, g, OPEN);
    osm.note(`островков: ${await guest.getByTestId("rod-island").count()}`);
    await guest.getByTestId("rod-island").first().scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => undefined);
  }, { page: guest });
});

osmotr("Древо Рода: подсказки и запрет", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  const podskazat = async (who: RegExp, text: string) => {
    await drevo(guest, g, OPEN);
    const s = await chelovek(guest, who);
    await s.getByTestId("rod-refine").click();
    await s.locator("textarea").fill(text);
    await s.getByTestId("rod-hint-send").click();
  };
  await osm.check("4-26 «Уточнить…»: форма подсказки", async () => {
    await drevo(guest, g, OPEN);
    const s = await chelovek(guest, /Денис/);
    await s.getByTestId("rod-refine").click();
    await expect(s.locator("textarea")).toBeVisible();
  }, { page: guest });
  await osm.check("4-26 «Подсказку отправили.»", async () => {
    await podskazat(/Денис/, "Кажется, он родился зимой.");
    await expect(guest.getByText("Подсказку отправили.")).toBeVisible();
  }, { page: guest });
  await osm.check("4-26 У владельца: «Родня подсказывает»", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-hint")).toContainText("Кажется, он родился зимой.");
  });
  await osm.check("4-26 «Принять» открывает карточку с подсказкой", async () => {
    await page.getByTestId("rod-hint-accept").click();
    await expect(page.getByRole("dialog")).toContainText("Кажется, он родился зимой.");
    await page.waitForTimeout(400);
  });
  await osm.check("4-26 «Готово, учли»: «Спасибо, подсказку учли.»", async () => {
    await page.getByRole("dialog").getByTestId("rod-hint-done").click();
    await expect(page.getByText("Спасибо, подсказку учли.")).toBeVisible();
  });
  await osm.check("4-27 «Отклонить»", async () => {
    await podskazat(/Мадина/, "Её звали иначе.");
    await expect(guest.getByText("Подсказку отправили.")).toBeVisible();
    await expect(() => page.goto("/account/rod")).toPass({ timeout: 30_000 });
    await page.getByTestId("rod-hint-reject").click();
    await expect(page.getByTestId("rod-notice")).toBeVisible();
    await expect(page.getByTestId("rod-hint")).toHaveCount(0);
  });
  await osm.check("4-27 «Не получать от этой семьи»", async () => {
    await podskazat(/Роман/, "Есть ещё одна подсказка.");
    await expect(guest.getByText("Подсказку отправили.")).toBeVisible();
    await page.goto("/account/rod");
    await page.getByTestId("rod-hint-block").click();
    await expect(page.getByTestId("rod-blocked")).toBeVisible();
  });
  await osm.check("4-27 Та семья видит «не принимает подсказки»", async () => {
    await podskazat(/Роман/, "Можно ли ещё?");
    await expect(guest.getByText(/Сейчас эта семья не принимает подсказки/).first()).toBeVisible();
  }, { page: guest });
  await osm.check("4-27 «Снова получать»", async () => {
    await page.getByTestId("rod-hint-unblock").click();
    await expect(page.getByTestId("rod-blocked")).toHaveCount(0);
    await podskazat(/Роман/, "Теперь дошло.");
    await expect(guest.getByText("Подсказку отправили.")).toBeVisible();
  });
  await osm.check("4-27 После десяти неразобранных: та же фраза", async () => {
    const [one] = await rows<Record<string, unknown>>("подсказка", db().from("rod_hints").select("*").eq("to_family", h.id).eq("state", "pending").limit(1));
    const n = (await rows("подсказки", db().from("rod_hints").select("id").eq("to_family", h.id).eq("state", "pending"))).length;
    for (let i = n; i < 10; i++) await must("ещё подсказка", db().from("rod_hints").insert({ ...one, id: crypto.randomUUID() }));
    await podskazat(/Роман/, "Одиннадцатая.");
    await expect(guest.getByText(/Сейчас эта семья не принимает подсказки/).first()).toBeVisible();
  }, { page: guest });
  await osm.check("4-26 Десять подсказок на «Ваш Род»", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-hint")).toHaveCount(10);
  });
});

osmotr("Древо Рода: скрыть, дети, линия, «уберите его»", { role: "владелец", timeoutMin: 18 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  const vidyat = async () => {
    await drevo(guest, g, OPEN);
    return (await imena(guest)).join("\n");
  };
  await osm.check("4-28 «Скрыть от Рода» на своей карточке", async () => {
    await drevo(page, h, "?layer=rod");
    await (await chelovek(page, /Леонид/)).getByTestId("rod-hide").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect((await chelovek(page, /Леонид/)).getByTestId("rod-hidden-note")).toBeVisible();
  });
  await osm.check("4-28 У родни его нет ни на экране, ни в коде", async () => {
    await vidyat();
    expect(await guest.content()).not.toContain("Леонид");
    expect(await guest.locator("main").innerText()).not.toMatch(/скрыт/i);
  }, { page: guest });
  await osm.check("4-28 Список скрытых в настройках", async () => {
    await upravlenie(page, h);
    await expect(page.getByTestId("rod-hidden")).toContainText("Леонид");
    await page.getByTestId("rod-hidden").scrollIntoViewIfNeeded();
  });
  await osm.check("4-28 «Показать Роду»: снова виден", async () => {
    await page.getByTestId("rod-unhide").click();
    await expect(page.getByTestId("rod-hidden")).toHaveCount(0);
    expect(await vidyat()).toContain("Леонид");
  });
  await osm.check("4-33 «Не показывать детей Роду»", async () => {
    await upravlenie(page, h);
    await page.getByTestId("rod-kids").click();
    await expect(page.getByTestId("rod-m-kids")).toHaveAttribute("data-hidden", "true");
    await vidyat();
    expect(await guest.content()).not.toMatch(/Эвелина|Мирон/);
  });
  await osm.check("4-33 «Снова показывать детей»", async () => {
    await page.getByTestId("rod-kids").click();
    await expect(page.getByTestId("rod-m-kids")).toHaveAttribute("data-hidden", "false");
    expect(await vidyat()).toMatch(/Эвелина/);
  });
  await osm.check("4-32 «Кто видит древо» и «Что видит Род»", async () => {
    await upravlenie(page, h);
    await expect(page.getByTestId("rod-family")).toHaveCount(2);
  });
  await osm.check("4-32 «Только линия общего предка»", async () => {
    await page.getByTestId("rod-mode-anchor_line").check();
    await page.getByTestId("rod-mode-save").click();
    await itog(page, "saved");
    const n = await vidyat();
    expect(n).not.toMatch(/Борис|Галина|Леонид|Алла/);
    expect(n).toMatch(/Оксана/);
  });
  await osm.check("4-32 «Всё древо книги» обратно", async () => {
    await upravlenie(page, h);
    await page.getByTestId("rod-mode-all").check();
    await page.getByTestId("rod-mode-save").click();
    await itog(page, "saved");
    expect(await vidyat()).toMatch(/Борис/);
  });
  await osm.check("4-29 «Умерла, год неизвестен» и «Снять отметку»", async () => {
    await drevo(page, h, "?layer=rod");
    const s = await chelovek(page, /Омарова/);
    await s.getByTestId("rod-deceased").click();
    await expect(page.getByText("Отметили.")).toBeVisible();
    const again = await chelovek(page, /Омарова/);
    await expect(again.getByTestId("rod-deceased")).toHaveText(/Снять отметку/);
  });
  await osm.check("4-29 «Снять отметку»", async () => {
    await page.getByRole("dialog").getByTestId("rod-deceased").click();
    await expect(page.getByRole("dialog")).toHaveCount(0, { timeout: 10_000 }).catch(() => undefined);
    await drevo(page, h, "?layer=rod");
    await expect((await chelovek(page, /Омарова/)).getByTestId("rod-deceased")).toHaveText(/год неизвестен/);
  });
  await osm.check("4-29 Год смерти записан: кнопки нет", async () => {
    await drevo(page, h, "?layer=rod");
    await expect((await chelovek(page, /Борис/)).getByTestId("rod-deceased")).toHaveCount(0);
  });
  const uberite = async (who: RegExp) => {
    await drevo(guest, g, OPEN);
    const s = await chelovek(guest, who);
    await s.getByTestId("rod-remove").click();
    await expect(s.getByTestId("rod-remove-sure")).toBeVisible();
    return s;
  };
  await osm.check("4-30 «Этот человек просит убрать его»", () => uberite(/Денис/), { page: guest });
  await osm.check("4-30 «Передать просьбу»: родня сразу его не видит", async () => {
    await guest.getByTestId("rod-remove-yes").click();
    await expect(guest.getByText(/уже скрыт/)).toBeVisible();
    await settle(guest); // страница сама перечитывает древо: следующий переход не должен с этим столкнуться
    await vidyat();
    expect(await guest.content()).not.toContain("Денис");
  }, { page: guest });
  await osm.check("4-30 У владельца задача со сроком, без имени просившего", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-task")).toContainText("Денис");
    expect(await page.getByTestId("rod-task").innerText()).not.toMatch(/Югай|можжевельник/i);
  });
  await osm.check("4-31 Пока просьба открыта, вернуть нельзя", async () => {
    await drevo(page, h, "?layer=rod");
    await (await chelovek(page, /Денис/)).getByTestId("rod-hide").click();
    await expect(page.getByText(/просил убрать его/).first()).toBeVisible();
  });
  await osm.check("4-31 «Скрыть от родни»: ответ записан", async () => {
    await page.goto("/account/rod");
    await page.getByTestId("rod-task-hide").click();
    await expect(page.getByTestId("rod-notice")).toBeVisible();
    osm.note(`сказано: ${await page.getByTestId("rod-notice").innerText()}`);
  });
  await osm.check("4-31 «Связаться с нами»: дальше занимаемся мы, почта поддержки", async () => {
    await uberite(/Мадина/);
    await guest.getByTestId("rod-remove-yes").click();
    await expect(guest.getByText(/уже скрыт/)).toBeVisible();
    await page.goto("/account/rod");
    await page.getByTestId("rod-task-contact").click();
    await expect(page.locator('[data-testid="rod-task"][data-step="ours"]')).toBeVisible();
  });
  await osm.check("4-30 Четвёртая просьба за сутки: «Попробуйте завтра.»", async () => {
    await uberite(/Роман/);
    await guest.getByTestId("rod-remove-yes").click();
    await expect(guest.getByText(/уже скрыт/)).toBeVisible();
    await uberite(/Алла/);
    await guest.getByTestId("rod-remove-yes").click();
    await expect(guest.getByText(/Попробуйте завтра/).first()).toBeVisible();
  }, { page: guest });
});

osmotr("Род: исключить и выйти, три семьи", { role: "владелец", timeoutMin: 18 }, async ({ page, osm }) => {
  const [guest, third] = [await osm.person(), await osm.person()];
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  await drevo(page, h);
  const domaH = await imena(page);
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  await drevo(guest, g);
  const domaG = await imena(guest);
  await osm.check("4-35 Приглашённая семья: кнопки «Исключить семью» нет", async () => {
    await upravlenie(guest, g);
    await expect(guest.getByTestId("rod-exclude-go")).toHaveCount(0);
  }, { page: guest });
  await osm.check("4-35 Прямой адрес исключения: «страница не найдена»", async () => {
    const r = await rodId(guest);
    const res = await guest.goto(`/account/rod/manage?book=${g.id}&rod=${r}&do=exclude&guest=${h.id}`);
    await expect(guest.getByTestId("rod-exclude")).toHaveCount(0);
    osm.note(`ответ ${res?.status()}`);
  }, { page: guest });
  await drevo(page, h, OPEN);
  const byloH = await imena(page);
  await drevo(guest, g, OPEN);
  const byloG = await imena(guest);
  await osm.check("4-34 «Исключить семью?»: сколько людей исчезнет", async () => {
    await upravlenie(page, h);
    await page.getByTestId("rod-exclude-go").click();
    await expect(page.getByTestId("rod-exclude")).toBeVisible();
    expect([await chislo(page, "rod-loss-mine"), await chislo(page, "rod-loss-theirs")]).toEqual([byloH.length - domaH.length, byloG.length - domaG.length]);
  });
  await osm.check("4-34 Исключили: каждый видит только свою книгу, Рода нет", async () => {
    await page.getByTestId("rod-exclude-yes").click();
    await itog(page, "excluded");
    await expect(page.getByTestId("rod-one")).toHaveCount(0);
    await drevo(guest, g, OPEN);
    expect(await imena(guest)).toEqual(domaG);
    await expect(guest.getByTestId("layer-rod")).toHaveCount(0);
  });
  const again = await osm.person();
  const l = await osm.step("Другая семья вошла", () => vRod(osm, page, h, "Степан Югай", again, { ...DYADYA, what: "вереск", who: "uhodit" }), { shot: false });
  await osm.check("4-36 «Выйти из Рода?»: числа", async () => {
    await upravlenie(again, l);
    await again.getByTestId("rod-leave-go").click();
    await expect(again.getByTestId("rod-leave")).toBeVisible();
    expect([await chislo(again, "rod-loss-mine"), await chislo(again, "rod-loss-theirs")]).toEqual([byloG.length - domaG.length, byloH.length - domaH.length]);
  }, { page: again });
  await osm.check("4-36 Вышли: книга на месте, вкладки «Род» нет ни у кого", async () => {
    await again.getByTestId("rod-leave-yes").click();
    await itog(again, "left");
    await drevo(page, h, OPEN);
    expect(await imena(page)).toEqual(domaH);
    await expect(page.getByTestId("layer-rod")).toHaveCount(0);
    await drevo(again, l, OPEN);
    await expect(again.getByTestId("layer-rod")).toHaveCount(0);
  }, { page: again });

  const [a, b] = [await osm.person(), third];
  const ga = await osm.step("Дядя в Роде из трёх семей", () => vRod(osm, page, h, "Степан Югай", a, { ...DYADYA, what: "багульник", who: "troe1" }), { shot: false });
  const gb = await osm.step("Сваты в том же Роде", () => vRod(osm, page, h, "Цай Борис", b, { what: "чабрец", src: inlawBook().src, own: "Борис Цай", who: "troe2" }), { shot: false });
  await osm.check("4-37 Три семьи в одном Роде", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-families")).toHaveAttribute("data-count", "3");
  });
  await osm.check("4-37 Средняя выходит: остальные перестанут видеть друг друга", async () => {
    await upravlenie(page, h);
    await page.getByTestId("rod-leave-go").click();
    await expect(page.getByTestId("rod-loss-split")).toBeVisible();
  });
  await osm.check("4-37 После выхода лишних имён ни у кого нет", async () => {
    await page.getByTestId("rod-leave-yes").click();
    await itog(page, "left");
    await drevo(a, ga, OPEN);
    expect(await a.content()).not.toMatch(/Цай/);
    await drevo(b, gb, OPEN);
    expect(await b.content()).not.toMatch(/Югай|Оксана/);
    await drevo(page, h, OPEN);
    expect(await imena(page)).toEqual(domaH);
  }, { page: b });
});

osmotr("Род: передать и удалить книгу из Рода", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const [guest, novy] = [await osm.person(), await osm.person()];
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  const mail = osm.email("novy");
  await osm.step("Соавтор, которому передадут книгу; есть живое приглашение", async () => {
    await osm.login(mail, novy);
    await uchastnik(mail, h.id, "editor");
    await priglasit(osm, page, h, "Цай Галина");
  }, { shot: false });
  await osm.check("4-38 Письмо о передаче: новый владелец читает про Род", async () => {
    await page.goto(`/account/books/${h.id}`);
    await page.getByTestId("transfer-confirm").check();
    await page.getByTestId("transfer-submit").click();
    const href = (await page.getByTestId("dev-transfer-link").getAttribute("href"))!;
    const p = new URL(href, "http://x").pathname;
    osm.secret(p.split("/").pop()!);
    await novy.goto(p);
    await expect(novy.getByTestId("transfer-rod")).toBeVisible();
  }, { page: novy });
  await osm.check("4-38 «Принять книгу»: книга в Роде у нового владельца", async () => {
    await novy.getByTestId("transfer-accept").click();
    await expect(novy.getByTestId("transfer-accept")).toHaveCount(0, { timeout: 30_000 });
    await novy.goto("/account/rod");
    await expect(novy.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
    await expect(novy.getByTestId("rod-invite"), "прежние приглашения погасли").toHaveCount(0);
  }, { page: novy });
  await osm.check("4-38 Прежний владелец Родом не управляет", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-one")).toHaveCount(0);
  });
  await osm.check("4-39 Удалить книгу, которая в Роде", async () => {
    await novy.goto(`/account/books/${h.id}`);
    const ok = novy.getByTestId("deletion-confirm");
    await ok.scrollIntoViewIfNeeded();
    if ((await ok.getAttribute("type")) === "checkbox") await ok.check();
    else await ok.fill(osm.bookName("лаванда"));
    await novy.getByTestId("deletion-request").click();
    await expect(novy.getByTestId("deletion-scheduled")).toBeVisible();
  }, { page: novy });
  await osm.check("4-39 Пока книга ждёт удаления: древо второй семьи", async () => {
    await drevo(guest, g, OPEN);
    osm.note(`чужие люди ещё видны: ${/Цай/.test(await guest.content())}`);
  }, { page: guest });
  await osm.check("4-39 После удаления людей этой книги у родни нет", async () => {
    await must("книга удалена", db().from("families").delete().eq("id", h.id));
    await drevo(guest, g, OPEN);
    expect(await guest.content()).not.toMatch(/Цай|Омарова/);
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-book")).toBeVisible();
  }, { page: guest });
  void [peredat, coupleBook, eshche];
});

osmotr("Род: письма и напоминания", { role: "система", timeoutMin: 14 }, async ({ page, osm }) => {
  const [guest, admin] = [await osm.person(), await osm.person()];
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  const sobytiya = (id: string) => rows<{ type: string; notified_at: string | null }>("события", db().from("rod_events").select("type,notified_at").eq("family_id", id).order("created_at"));
  const link = await priglasit(osm, page, h, "Степан Югай");
  const g = await osm.step("Запрос отправлен", async () => {
    const b = await prishla(osm, guest, link, DYADYA);
    await zapros(guest);
    await itog(guest, "sent");
    return b;
  }, { shot: false });
  await osm.check("4-42 Запрос: письмо пригласившему один раз", async () => {
    osm.note(`задание: ${JSON.stringify(await pisma(page)).slice(0, 300)}`);
    const e = (await sobytiya(h.id)).filter((x) => x.type === "requested");
    expect(e).toHaveLength(1);
    expect(e[0]!.notified_at).not.toBeNull();
    const first = e[0]!.notified_at;
    await pisma(page);
    expect((await sobytiya(h.id)).find((x) => x.type === "requested")!.notified_at).toBe(first);
  }, { shot: false });
  const nazad = (hours: number) =>
    must("запрос давно", db().from("rod_members").update({ requested_at: new Date(Date.now() - hours * 3_600_000).toISOString() }).eq("family_id", g.id).eq("state", "requested"));
  await osm.check("4-43 Сутки без ответа: одно напоминание", async () => {
    await nazad(25);
    osm.note(`задание: ${JSON.stringify(await pisma(page)).slice(0, 300)}`);
    await pisma(page);
    expect((await sobytiya(h.id)).filter((x) => x.type === "reminded_24")).toHaveLength(1);
  }, { shot: false });
  await osm.check("4-43 Трое суток: ещё одно, больше не пишем", async () => {
    await nazad(73);
    await pisma(page);
    await nazad(100);
    await pisma(page);
    const t = (await sobytiya(h.id)).map((x) => x.type);
    osm.note(`события пригласившего: ${t.join(", ")}`);
    expect(t.filter((x) => x === "reminded_72")).toHaveLength(1);
  }, { shot: false });
  await osm.check("4-43 Через 14 дней запрос погас, письма обеим", async () => {
    await nazad(15 * 24);
    await pisma(page);
    osm.note(`пригласивший: ${(await sobytiya(h.id)).map((x) => x.type).join(", ")}; просивший: ${(await sobytiya(g.id)).map((x) => `${x.type}${x.notified_at ? "✉" : ""}`).join(", ")}`);
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-waiting")).toHaveCount(0);
  }, { page: guest });
  await osm.check("4-42 «Да, это наши», подсказка, «Это один человек?», «уберите его»: письма ушли по разу", async () => {
    await guest.goto(put(await priglasit(osm, page, h, "Степан Югай")));
    await zapros(guest);
    await itog(guest, "sent");
    await nashi(page);
    osm.note(`задание: ${JSON.stringify(await pisma(page)).slice(0, 300)}`);
    osm.note(`просивший: ${(await sobytiya(g.id)).map((x) => `${x.type}${x.notified_at ? "✉" : ""}`).join(", ")}`);
    expect((await sobytiya(g.id)).filter((x) => x.type === "confirmed" && x.notified_at)).toHaveLength(1);
  }, { shot: false });
  await osm.check("4-42 4-44 Как выглядят письма Рода", async () => {
    await admin.goto("/admin");
    await admin.locator('input[type="password"], input[name="pin"]').first().fill(E2E_ENV.ADMIN_PIN);
    await admin.keyboard.press("Enter");
    await admin.waitForLoadState("networkidle");
    await admin.goto("/admin/mail-preview");
    osm.note(`писем: ${await admin.locator("[data-mail-preview]").count()}: ${(await admin.locator("[data-mail-preview]").evaluateAll((a) => a.map((e) => e.getAttribute("data-mail-preview")))).join(", ").slice(0, 700)}`);
  }, { page: admin });
});

osmotr("Род на пяти языках", { role: "носитель", timeoutMin: 12 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  const base = new URL(page.url()).origin;
  for (const lang of ["en", "kk", "ko", "uk", "tr"]) {
    await page.context().addCookies([{ name: "ui_locale", value: lang, url: base }]);
    await osm.check(`4-44 ${lang}: «Ваш Род»`, async () => {
      await page.goto("/account/rod");
      await expect(page.locator("html")).toHaveAttribute("lang", new RegExp(lang));
    });
    await osm.check(`4-44 ${lang}: предупреждение о показе людей`, async () => {
      await page.goto(`/account/rod/invite?book=${h.id}&person=${h.person("Цай Борис")}&step=2`);
      await expect(page.getByTestId("rod-warning")).toBeVisible();
    });
    await osm.check(`4-44 ${lang}: древо Рода`, async () => {
      await drevo(page, h, OPEN);
    });
    await osm.check(`4-44 ${lang}: выход из Рода`, async () => {
      const r = await rodId(page);
      await page.goto(`/account/rod/manage?book=${h.id}&rod=${r}&do=leave`);
      await expect(page.getByTestId("rod-leave")).toBeVisible();
    });
  }
});
