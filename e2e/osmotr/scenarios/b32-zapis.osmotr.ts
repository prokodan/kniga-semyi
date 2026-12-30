// Б3-2, область 11: запись рассказа и глава в плохих условиях.
import type { Page } from "@playwright/test";
import { chapterPaths } from "@/lib/audiobook/types";
import { audioFile, fakeMicrophone, SAVED_ANY, SAVED_WAIT, skipWelcome, wav } from "../../support";
import { fastMicrophone } from "../../long-record.mic";
import { ANGL, db, glava, must, rows, setEst, setiNet, skazano, vidno, vladelec } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const istorii = async (id: string) => rows<{ id: string; status: string; question_id: string; duration_sec: number | null }>("рассказы", db().from("stories").select("id,status,question_id,duration_sec").eq("family_id", id));
const naZapis = async (page: Page, token: string) => {
  await skipWelcome(page, token);
  await page.goto(`/record/${token}`);
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 60_000 });
};
const vopros = async (page: Page) => ((await page.getByRole("heading", { level: 1 }).first().textContent()) ?? "").trim();
const zapisat = async (page: Page, ms: number) => {
  await page.getByRole("button", { name: "Начать запись" }).click();
  await page.waitForTimeout(ms);
  await page.getByRole("button", { name: "Готово" }).click();
  await expect(page.getByRole("button", { name: "Отправить рассказ" })).toBeVisible();
};
const NASHLI = /Нашли запись, которую вы не успели отправить/;
const otpravit = (page: Page) => page.getByRole("button", { name: "Отправить рассказ" });
const kniga = (osm: Osm, what: string) => osm.step("Книга", () => osm.start({ what, narrator: "Анна" }), { shot: false });

osmotr("Нет сети при отправке рассказа", { role: "рассказчик", timeoutMin: 10 }, async ({ page, osm }) => {
  await fastMicrophone(page, 1);
  const b = await kniga(osm, "без сети");
  await osm.step("11-01 Рассказ записан", async () => {
    await naZapis(page, b.token);
    await zapisat(page, 7_000);
  });
  await osm.check("11-01 Без сети «Отправить рассказ»: видно, что связи нет", async () => {
    await setiNet(page);
    await otpravit(page).click();
    await page.waitForTimeout(6_000);
    await skazano(page, osm);
  });
  await osm.check("11-01 Запись осталась на экране", async () => {
    await expect(otpravit(page).or(page.getByRole("button", { name: /Попробовать ещё раз|Отправить/ })).first()).toBeVisible();
    await expect(page.locator("audio").first()).toBeAttached();
  }, { shot: false });
  await setEst(page);
  await osm.step("11-01 Сеть вернулась: рассказ ушёл", async () => {
    if (!(await page.getByText(SAVED_ANY).count())) await otpravit(page).or(page.getByRole("button", { name: /Попробовать ещё раз/ })).first().click({ timeout: 5_000 }).catch(() => undefined);
    await expect(page.getByText(SAVED_ANY).first()).toBeVisible(SAVED_WAIT);
  });
  await osm.check("11-01 Рассказ один", async () => {
    expect(await istorii(b.id)).toHaveLength(1);
  }, { shot: false });
  await osm.check("11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой", async () => {
    await naZapis(page, b.token);
    const q = await vopros(page);
    await setiNet(page);
    await page.getByRole("button", { name: "Пропустить" }).click();
    await page.waitForTimeout(6_000);
    osm.note(`английское на экране: ${(await vidno(page, ANGL)).join(" / ") || "нет"}; о связи: ${(await vidno(page, /связ|интернет/i)).join(" / ") || "ни слова"}`);
    const q2 = await vopros(page);
    osm.note(q === q2 ? "вопрос остался" : "дан следующий вопрос");
    expect(q2.length).toBeGreaterThan(5);
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible();
  });
  await osm.check("11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос", async () => {
    await setEst(page);
    const q = await vopros(page);
    await page.getByRole("button", { name: "Пропустить" }).click();
    await expect.poll(() => vopros(page), { timeout: 40_000 }).not.toBe(q);
  });
});

osmotr("Сеть пропала посреди длинной записи", { role: "рассказчик", timeoutMin: 10 }, async ({ page, osm }) => {
  await fastMicrophone(page, 50);
  const b = await kniga(osm, "длинная");
  await osm.step("11-02 Шестая минута: сеть пропала, запись идёт", async () => {
    await naZapis(page, b.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await expect(page.getByTestId("rec-timer")).toHaveText(/^5:[0-9]{2}$/, { timeout: 40_000 });
    await setiNet(page);
    await page.waitForTimeout(3_000);
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
  });
  await osm.check("11-02 «Готово» и отправка без сети", async () => {
    await page.getByRole("button", { name: "Готово" }).click();
    await otpravit(page).click();
    await page.waitForTimeout(6_000);
    await skazano(page, osm);
  });
  await setEst(page);
  await osm.step("11-02 Сеть вернулась: ушёл весь рассказ", async () => {
    if (!(await page.getByText(SAVED_ANY).count())) await otpravit(page).or(page.getByRole("button", { name: /Попробовать ещё раз/ })).first().click({ timeout: 5_000 }).catch(() => undefined);
    await expect(page.getByText(SAVED_ANY).first()).toBeVisible(SAVED_WAIT);
  });
  await osm.check("11-02 Один рассказ, длина больше пяти минут", async () => {
    const s = await istorii(b.id);
    osm.note(`рассказов ${s.length}, длина ${s[0]?.duration_sec} с`);
    expect(s).toHaveLength(1);
    expect(s[0]!.duration_sec!).toBeGreaterThan(300);
  }, { shot: false });
});

osmotr("Закрыли вкладку посреди записи", { role: "рассказчик", timeoutMin: 10 }, async ({ page, osm }) => {
  await fastMicrophone(page, 1);
  const b = await kniga(osm, "закрыли");
  let q = "";
  await osm.step("11-17 Говорим и закрываем вкладку", async () => {
    await naZapis(page, b.token);
    q = await vopros(page);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(6_000);
  });
  let w = page;
  await osm.step("11-17 Открыли книгу снова: запись предлагают восстановить", async () => {
    w = await page.context().newPage();
    await page.close({ runBeforeUnload: false });
    await w.goto(`/record/${b.token}`);
    await expect(w.getByText(NASHLI)).toBeVisible({ timeout: 40_000 });
    expect(await vopros(w)).toBe(q);
  }, { page: w });
  await osm.check("11-17 Экран с восстановленной записью", async () => {
    await expect(otpravit(w)).toBeVisible();
  }, { page: w });
  await osm.check("11-17 Восстановленная ушла к тому же вопросу", async () => {
    await otpravit(w).click();
    await expect(w.getByText(SAVED_ANY).first()).toBeVisible(SAVED_WAIT);
    expect(await istorii(b.id)).toHaveLength(1);
  }, { page: w });
  await osm.check("11-38 «Назад» после отправки: рассказ не уходит снова", async () => {
    await w.goto(`/f/${b.token}`);
    await w.goBack();
    await w.waitForTimeout(3_000);
    await expect(w.getByText(NASHLI)).toHaveCount(0);
    expect(await istorii(b.id)).toHaveLength(1);
  }, { page: w });
});

osmotr("Двойная отправка, пустое и чужое", { role: "рассказчик", timeoutMin: 12 }, async ({ page, osm }) => {
  await fakeMicrophone(page);
  const b = await kniga(osm, "двойное");
  await osm.step("11-26 Двойное «Отправить рассказ»", async () => {
    await naZapis(page, b.token);
    await page.locator('input[type="file"]').first().setInputFiles(osm.voice(20));
    await otpravit(page).dblclick();
    await expect(page.getByText(SAVED_ANY).first()).toBeVisible(SAVED_WAIT);
  });
  await osm.check("11-26 Рассказ один", async () => {
    await page.waitForTimeout(2_000);
    expect(await istorii(b.id)).toHaveLength(1);
  }, { shot: false });
  const fail = async (f: { name: string; mimeType: string; buffer: Buffer }, re: RegExp) => {
    await naZapis(page, b.token);
    const n = (await istorii(b.id)).length;
    const q = await vopros(page);
    await page.locator('input[type="file"]').first().setInputFiles(f);
    if (await otpravit(page).isVisible().catch(() => false)) await otpravit(page).click();
    await page.waitForTimeout(4_000);
    const s = await vidno(page, re);
    osm.note(`на экране: ${s.join(" / ").slice(0, 200) || "ничего подходящего"}`);
    expect(s.length).toBeGreaterThan(0);
    expect(await vopros(page)).toBe(q);
    expect((await istorii(b.id)).length).toBe(n);
  };
  await osm.check("11-44 Не аудио: понятный отказ", () => fail({ name: "foto.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(3_000, 1) }, /не похоже на аудио/i));
  await osm.check("11-44 Больше 50 МБ: понятный отказ", async () => {
    // Playwright не передаёт файл больше 50 МБ буфером — собираем его в браузере
    await naZapis(page, b.token);
    await page.locator('input[type="file"]').first().evaluate((e) => {
      const d = new DataTransfer();
      d.items.add(new File([new Uint8Array(51 * 1024 * 1024)], "bolshoy.wav", { type: "audio/wav" }));
      (e as HTMLInputElement).files = d.files;
      e.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await page.waitForTimeout(1_500);
    expect((await vidno(page, /больше 50 МБ/)).length).toBeGreaterThan(0);
  });
  await osm.check("11-44 Запись на одну секунду", async () => {
    await naZapis(page, b.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(900);
    await page.getByRole("button", { name: "Готово" }).click();
    await page.waitForTimeout(1_500);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 260));
  });
  await osm.check("11-44 Тишина две секунды: пустой главы нет", async () => {
    // неотправленная секундная запись прошлого шага ждёт на экране («Нашли запись, которую вы не успели отправить»): начинаем заново
    await page.goto(`/record/${b.token}`);
    const snova = page.getByRole("button", { name: "Записать заново" });
    await expect(page.getByRole("button", { name: "Начать запись" }).or(snova).first()).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(1_500);
    if (await snova.isVisible()) await snova.click();
    await naZapis(page, b.token);
    const n = (await istorii(b.id)).length;
    await page.locator('input[type="file"]').first().setInputFiles(audioFile("tishina.wav", 2));
    if (await otpravit(page).isVisible().catch(() => false)) await otpravit(page).click();
    await page.waitForTimeout(6_000);
    osm.note(`рассказов было ${n}, стало ${(await istorii(b.id)).length}; ${(await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 220)}`);
  });
});

osmotr("Микрофон запрещён, свернули, медленная сеть", { role: "рассказчик", timeoutMin: 10 }, async ({ page, osm }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __mozhno?: boolean };
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        enumerateDevices: async () => [],
        getUserMedia: async () => {
          if (!w.__mozhno) throw new DOMException("Permission denied", "NotAllowedError");
          throw new DOMException("no device", "NotFoundError");
        },
      },
    });
  });
  const b = await kniga(osm, "микрофон");
  await osm.check("11-59 Микрофон запрещён: понятная подсказка и загрузка файла", async () => {
    await naZapis(page, b.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(2_500);
    // В движке iPhone на стенде записи звука нет вовсе: там честный ответ — «браузер не умеет, загрузите запись».
    const can = await page.evaluate(() => typeof MediaRecorder !== "undefined");
    const s = await vidno(page, can ? /микрофон/i : /не умеет записывать звук.*загрузите/i);
    osm.note(`${can ? "" : "браузер без записи звука: окно разрешения проверяет только настоящий iPhone; "}${s.join(" / ").slice(0, 300)}`);
    expect(s.length).toBeGreaterThan(0);
    await expect(page.locator('input[type="file"]').first()).toBeAttached();
  });
  await osm.check("11-59 Микрофона нет вовсе", async () => {
    await page.evaluate(() => void ((window as unknown as { __mozhno: boolean }).__mozhno = true));
    await page.getByRole("button", { name: /Начать запись|Попробовать/ }).first().click();
    await page.waitForTimeout(2_500);
    osm.note((await vidno(page, /микрофон/i)).join(" / ").slice(0, 300));
  });
  const p = await osm.person();
  await fastMicrophone(p, 1);
  await osm.check("11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить", async () => {
    await naZapis(p, b.token);
    await p.getByRole("button", { name: "Начать запись" }).click();
    await p.waitForTimeout(4_000);
    const vid = (v: string) =>
      p.evaluate((x) => {
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => x });
        Object.defineProperty(document, "hidden", { configurable: true, get: () => x === "hidden" });
        document.dispatchEvent(new Event("visibilitychange"));
      }, v);
    await vid("hidden");
    await p.waitForTimeout(3_000);
    await vid("visible");
    await p.waitForTimeout(1_500);
    osm.note(`таймер: ${await p.getByTestId("rec-timer").innerText()}; кнопки: ${(await p.getByRole("button").allInnerTexts()).filter(Boolean).slice(0, 6).join(", ")}`);
    await expect(p.getByRole("button", { name: /Продолжить|Готово/ }).first()).toBeVisible();
  }, { page: p });
  await osm.check("11-58 Договорили и отправили", async () => {
    const r = p.getByRole("button", { name: "Продолжить" });
    if (await r.isVisible().catch(() => false)) await r.click();
    await p.waitForTimeout(4_000);
    await p.getByRole("button", { name: "Готово" }).click();
    await otpravit(p).click();
    await expect(p.getByText(SAVED_ANY).first()).toBeVisible(SAVED_WAIT);
  }, { page: p });
  const m = await osm.person();
  await fakeMicrophone(m);
  await osm.check("11-60 Медленная сеть: вопрос виден сразу, кнопки живые", async () => {
    await m.route("**/*", async (r) => {
      await new Promise((ok) => setTimeout(ok, 450));
      await r.continue().catch(() => undefined);
    });
    const t0 = Date.now();
    await m.goto(`/record/${b.token}`);
    await expect(m.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 60_000 });
    const t1 = Date.now();
    await expect(m.getByRole("button", { name: "Начать запись" })).toBeEnabled({ timeout: 60_000 });
    osm.note(`вопрос через ${Math.round((t1 - t0) / 100) / 10} с, кнопка записи через ${Math.round((Date.now() - t0) / 100) / 10} с`);
  }, { page: m });
  await osm.check("11-60 Два ответа подряд на медленной сети", async () => {
    for (let i = 0; i < 2; i++) {
      const q = await vopros(m);
      await zapisat(m, 5_000);
      await otpravit(m).click();
      await expect(m.getByText(SAVED_ANY).first()).toBeVisible({ timeout: 90_000 });
      const next = m.getByRole("button", { name: /^(Следующий вопрос|Дальше)$/ });
      await expect(async () => {
        if (await next.isVisible()) await next.click();
        expect(await vopros(m)).not.toBe(q);
        await expect(m.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 1_000 });
      }).toPass({ timeout: 90_000 });
    }
  }, { page: m });
});

osmotr("Ожидание главы и застрявшая сборка", { role: "рассказчик", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await kniga(osm, "ожидание");
  const id = await glava(b.id, { title: "Дорога в школу" });
  const status = (s: string, o: Record<string, unknown> = {}) => must("рассказ в работе", db().from("stories").update({ status: s, ...o }).eq("id", id));
  // экран ждёт, но сервер работу не двигает: рассказ «в работе» без настоящего звука
  await status("editing");
  await page.route(`**/api/stories/${id}/process`, (r) => r.fulfill({ status: 202, contentType: "application/json", body: "{}" }));
  await osm.step("11-14 Экран ожидания главы", async () => {
    await page.goto(`/chapter/${id}?token=${b.token}`);
    await expect(page.getByText(/Собираем|Готовим|Пишем|Записываем/).first()).toBeVisible();
  });
  await osm.check("11-14 Минута без сети: ошибки на экране нет", async () => {
    await setiNet(page);
    await page.waitForTimeout(30_000);
    expect(await vidno(page, ANGL)).toEqual([]);
  });
  await osm.check("11-61 Долго стоит: есть «Перезапустить сборку»", async () => {
    await setEst(page);
    await expect(page.getByRole("button", { name: /Перезапустить/ })).toBeVisible({ timeout: 70_000 });
  });
  await osm.check("11-61 Нажали: экран говорит, что работа пошла", async () => {
    await page.getByRole("button", { name: /Перезапустить/ }).click();
    await page.waitForTimeout(2_000);
  });
  await osm.check("11-14 Глава готова: открылась сама", async () => {
    await status("ready");
    await expect(page.getByText("Дорога в школу").first()).toBeVisible({ timeout: 40_000 });
    await expect(page.getByText(/Весной вода подходила/).first()).toBeVisible({ timeout: 40_000 });
  });
  await osm.check("11-61 Сборка упала: рассказ не потерян, есть что нажать", async () => {
    await status("failed", { error: "e2e: сбой" });
    await page.goto(`/chapter/${id}?token=${b.token}`);
    await page.waitForTimeout(2_000);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 260));
    await expect(page.getByRole("button", { name: /Перезапустить/ })).toBeVisible();
  });
});

/** Правка рассказа сохраняется в два нажатия: «Сохранить», потом «Да, сохранить». */
async function sohranit(p: Page) {
  await p.getByRole("button", { name: "Сохранить", exact: true }).click();
  await p.getByRole("button", { name: "Да, сохранить", exact: true }).click();
}

osmotr("Правка рассказа и главы: нет сети, длинное, двое", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "правка", narrator: "Анна", page }), { shot: false });
  const id = await glava(b.id, { title: "Дом у реки" });
  const draft = `/draft/${id}?token=${b.token}`;
  const tekst = page.locator('textarea[name="text_ru"]');
  await osm.check("11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране", async () => {
    await page.goto(draft);
    await tekst.fill("Дом стоял у самой реки. Новая строка о мосте.");
    await setiNet(page);
    await sohranit(page);
    await skazano(page, osm);
    await expect(tekst).toHaveValue(/Новая строка о мосте/);
  });
  await setEst(page);
  await osm.check("11-13 Сеть вернулась: рассказ сохранён", async () => {
    // экран мог смениться на «Что-то пошло не так»: открываем заново, как сделал бы человек
    if (!(await tekst.isVisible())) {
      osm.note("поля с правкой на экране нет, вписываем заново");
      await page.goto(draft);
      await tekst.fill("Дом стоял у самой реки. Новая строка о мосте.");
    }
    await sohranit(page);
    await expect(page).toHaveURL(/\/chapter\//, { timeout: 40_000 });
    const [s] = await rows<{ text_ru: string }>("текст", db().from("stories").select("text_ru").eq("id", id));
    expect(s!.text_ru).toContain("о мосте");
  });
  const g = `/f/${b.token}/chapter/roots`;
  const otkryt = async (p: Page) => {
    await p.goto(g);
    if (!(await p.getByTestId("chapter-para-edit-0").isVisible().catch(() => false))) await p.getByTestId("chapter-edit").locator("summary").click();
    await p.getByTestId("chapter-para-edit-0").click();
    await expect(p.getByTestId("chapter-edit-text")).toBeVisible();
  };
  const go = (p: Page) => p.getByTestId("chapter-edit").getByRole("button", { name: "Сохранить", exact: true });
  await osm.check("11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел", async () => {
    await otkryt(page);
    await page.getByTestId("chapter-edit-text").fill("Абзац поправлен без сети.");
    await setiNet(page);
    await go(page).click();
    await page.waitForTimeout(3_000);
    osm.note((await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 200));
    await expect(page.getByTestId("chapter-edit-text")).toHaveValue("Абзац поправлен без сети.");
    expect((await vidno(page, /связ|интернет|не получилось/i)).length, "сказано о неудаче").toBeGreaterThan(0);
  });
  await setEst(page);
});

osmotr("Правка главы: пустое, длинное, эмодзи", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "правка двух", narrator: "Анна", page }), { shot: false });
  await glava(b.id, { title: "Дом у реки" });
  const g = `/f/${b.token}/chapter/roots`;
  const otkryt = async (p: Page) => {
    await p.goto(g);
    if (!(await p.getByTestId("chapter-para-edit-0").isVisible().catch(() => false))) await p.getByTestId("chapter-edit").locator("summary").click();
    await p.getByTestId("chapter-para-edit-0").click();
    await expect(p.getByTestId("chapter-edit-text")).toBeVisible();
  };
  const go = (p: Page) => p.getByTestId("chapter-edit").getByRole("button", { name: "Сохранить", exact: true });
  await osm.check("11-45 Пустой абзац возвращает текст книги", async () => {
    await otkryt(page);
    await page.getByTestId("chapter-edit-text").fill("");
    await go(page).click();
    await expect(page.getByTestId("chapter-edit-result")).toBeVisible();
    osm.note(await page.getByTestId("chapter-edit-result").innerText());
  });
  await osm.check("11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка", async () => {
    await otkryt(page);
    const dlinno = "Очень длинный абзац. ".repeat(230);
    const f = page.getByTestId("chapter-edit-text");
    await f.fill("");
    await f.evaluate((e, t) => {
      e.focus();
      document.execCommand("insertText", false, t);
    }, dlinno);
    const n = (await f.inputValue()).length;
    osm.note(`вставили ${dlinno.length}, в поле ${n}`);
    // 1Б: текст цел, рядом сказано, сколько лишнего, «Сохранить» ждёт
    expect(n, "вставленное не обрезано").toBe(dlinno.length);
    osm.note(`сказано: ${await page.getByTestId("chapter-edit-long").innerText()}`);
    await expect(page.getByTestId("chapter-edit-long")).toContainText(/до 4\s?000 знаков, сейчас/);
    await expect(go(page)).toBeDisabled();
    page.once("dialog", (d) => void d.accept()); // «Уйти без сохранения?»
    await page.getByTestId("chapter-edit").getByRole("button", { name: "Отмена" }).click();
    await expect(page.getByTestId("chapter-edit-text")).toHaveCount(0);
  });
  await osm.check("11-45 Эмодзи и переносы сохраняются как введено", async () => {
    await otkryt(page);
    await page.getByTestId("chapter-edit-text").fill("Мы жили дружно 🌿\nи пели песни 🎶");
    await go(page).click();
    await expect(page.getByTestId("chapter-edit-result")).toBeVisible();
    await page.reload();
    await expect(page.getByText(/дружно 🌿/).first()).toBeAttached();
  });
  await osm.check("11-45 Глава на странице после правок", async () => {
    await page.goto(g);
    await expect(page.locator("main")).toContainText(/дружно 🌿/);
  });
});

osmotr("Двое правят одно и то же", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "двое", narrator: "Анна", page, email: osm.email("dvoe") }), { shot: false });
  const id = await glava(b.id, { title: "Дом у реки" });
  const draft = `/draft/${id}?token=${b.token}`;
  const tekst = page.locator('textarea[name="text_ru"]');
  const g = `/f/${b.token}/chapter/roots`;
  const otkryt = async (p: Page) => {
    await p.goto(g);
    if (!(await p.getByTestId("chapter-para-edit-0").isVisible().catch(() => false))) await p.getByTestId("chapter-edit").locator("summary").click();
    await p.getByTestId("chapter-para-edit-0").click();
    await expect(p.getByTestId("chapter-edit-text")).toBeVisible();
  };
  const go = (p: Page) => p.getByTestId("chapter-edit").getByRole("button", { name: "Сохранить", exact: true });
  const p2 = await osm.person();
  await skipWelcome(p2, b.token);
  await osm.check("11-55 Глава: двое правят абзац — второму говорят обновить", async () => {
    await otkryt(page);
    await otkryt(p2);
    await page.getByTestId("chapter-edit-text").fill("Правка первого человека.");
    await go(page).click();
    await expect(page.getByTestId("chapter-edit-result")).toBeVisible();
    await p2.getByTestId("chapter-edit-text").fill("Правка второго человека.");
    await go(p2).click();
    // 1Б: второй видит текст первого и выбирает сам; до выбора чужая правка цела
    const choice = p2.getByTestId("chapter-edit-elsewhere");
    await expect(choice).toContainText("Правка первого человека.");
    await expect(choice.getByRole("button", { name: "Сохранить мой текст" })).toBeVisible();
    await expect(p2.getByTestId("chapter-edit-text")).toHaveValue("Правка второго человека.");
    osm.note(`второму: ${(await choice.innerText()).replace(/\s+/g, " ").slice(0, 200)}`);
    await page.reload();
    await expect(page.locator("main")).toContainText("Правка первого человека.");
    await choice.getByRole("button", { name: "Оставить тот, что в книге" }).click();
    await expect(p2.getByTestId("chapter-edit-text")).toHaveCount(0);
    await expect(p2.locator("main")).toContainText("Правка первого человека.");
  }, { page: p2 });
  await osm.check("11-55 Рассказ: двое правят — второму говорят обновить", async () => {
    await page.goto(draft);
    await p2.goto(draft);
    await tekst.fill("Дом стоял у самой реки. Первый дописал.");
    await sohranit(page);
    await expect(page).toHaveURL(/\/chapter\//, { timeout: 40_000 });
    await p2.locator('textarea[name="text_ru"]').fill("Дом стоял у самой реки. Второй дописал.");
    await sohranit(p2);
    await p2.waitForTimeout(4_000);
    const [s] = await rows<{ text_ru: string }>("текст", db().from("stories").select("text_ru").eq("id", id));
    osm.note(`в базе: ${s!.text_ru.slice(0, 80)}; второму: ${(await vidno(p2, /обнов|измен/i)).join(" / ").slice(0, 160) || "ничего"}`);
    expect(s!.text_ru).toContain("Первый");
  }, { page: p2 });
});

osmotr("Сеть пропала при прослушивании", { role: "ссылка", timeoutMin: 8 }, async ({ page, osm }) => {
  const b = await kniga(osm, "слушаем");
  const f = chapterPaths(b.id, "ru", "A", 1);
  for (const p of [f.m4a, f.mp3]) {
    const up = await db().storage.from("audio").upload(p, wav(120), { contentType: "audio/wav", upsert: true });
    expect(up.error).toBeNull();
  }
  const now = new Date().toISOString();
  await must("аудиокнига", db().from("audiobooks").insert({ family_id: b.id, lang: "ru", track: "A", status: "ready", confirmed_at: now, ready_at: now, chapters: [{ n: 1, id: "e2e", blocks: [], items: 1, done: true, duration_sec: 120, m4a: f.m4a, mp3: f.mp3 }], chapters_total: 1, chapters_done: 1, duration_sec: 120 }));
  const audio = page.getByTestId("ab-player").locator("audio");
  const gde = () => audio.evaluate((e: HTMLAudioElement) => ({ t: e.currentTime, p: e.paused, err: e.error?.code ?? 0 }));
  await osm.step("11-15 Глава играет", async () => {
    await page.goto(`/f/${b.token}/audiobook`);
    const share = new URL(await page.getByTestId("ab-share-url").inputValue());
    osm.secret(share.searchParams.get("s") ?? "нет");
    await page.goto(share.pathname + share.search);
    await page.getByTestId("ab-play").click();
    await expect.poll(async () => (await gde()).t, { timeout: 20_000 }).toBeGreaterThan(2);
  });
  await osm.check("11-15 Минута без сети: экран не пустой", async () => {
    await setiNet(page);
    await page.waitForTimeout(30_000);
    osm.note(`без сети: ${JSON.stringify(await gde())}`);
    await expect(page.getByTestId("ab-player")).toBeVisible();
    expect(await vidno(page, ANGL)).toEqual([]);
  });
  await osm.check("11-15 Сеть вернулась: играет дальше с того же места", async () => {
    const a = await gde();
    await setEst(page);
    await page.waitForTimeout(5_000);
    if ((await gde()).p) await page.getByTestId("ab-play").click();
    await expect.poll(async () => (await gde()).t, { timeout: 20_000 }).toBeGreaterThan(Math.max(1, a.t - 3));
    osm.note(`после: ${JSON.stringify(await gde())}`);
  });
});
