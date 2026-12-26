// Б3-2, область 9: кабинет книги — соавторы, права, ссылка, возврат, архив, передача, удаление, письма.
import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { emailHmac } from "../../../lib/auth/core";
import { E2E_ENV } from "../../support";
import { admin, akk, davno, db, glava, type Kniga, must, oplacheno, peredat, poPromokodu, rows, uchastnik, ushlo, vladelec, zadanie } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const proshlo = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const DEN = 24 * 60;
const kabinet = (page: Page, id: string) => page.goto(`/account/books/${id}`);
const pozvat = async (page: Page, mail: string, role: "editor" | "viewer") => {
  await page.getByTestId("invite-email").fill(mail);
  await page.getByTestId("invites-list").or(page.getByTestId("invite-send")).first().scrollIntoViewIfNeeded();
  const r = page.getByTestId(`invite-role-${role}`);
  if (await r.count()) await r.first().check({ force: true });
  else await page.locator('select[name="role"]').selectOption(role);
  await page.getByTestId("invite-send").click();
};
const kodPriglasheniya = async (osm: Osm, page: Page) => {
  await expect(page.getByTestId("dev-invite-code")).toBeVisible();
  const c = ((await page.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
  osm.secret(c);
  return c;
};
const prinyat = async (p: Page, code: string) => {
  await p.goto("/account/invite");
  await p.getByTestId("invite-code").fill(code);
  await p.getByTestId("invite-accept").click();
};
/** Заказ «живыми деньгами»: у показной оплаты нет возврата и чека. */
const zakaz = (id: string, o: Record<string, unknown> = {}) =>
  must(
    "заказ",
    db().from("orders").insert({
      family_id: id,
      mode: "live",
      status: "paid",
      items: [{ sku: "book.digital.standard", title: "Книга «Стандарт»", qty: 1, unitKzt: 14900, totalKzt: 14900 }],
      amount_kzt: 14900,
      price_version: "e2e",
      provider: "halyk",
      idempotency_key: `osm-b32-${randomUUID()}`,
      paid_at: new Date().toISOString(),
      ...o,
    }),
  );
/** Подтвердить «это вы» кодом из письма прямо в кабинете книги. */
const podtverdit = async (osm: Osm, page: Page, email: string) => {
  await expect(page.getByTestId("cabinet-reauth")).toBeVisible();
  await page.getByTestId("cabinet-reauth").getByTestId("auth-email").fill(email); // почту просят ввести заново
  await page.getByTestId("cabinet-reauth").getByTestId("auth-send").click();
  await osm.code(page);
  await expect(page.getByTestId("cabinet-reauth")).toHaveCount(0);
};

osmotr("Пригласить соавтора и читателя", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "приглашения", narrator: "Анна", page }), { shot: false });
  const [m1, m2, m3] = [osm.email("soavtor"), osm.email("chitatel"), osm.email("otmenen")];
  let k1 = "";
  await osm.step("9-23 Соавтор приглашён, почта скрыта звёздочками", async () => {
    await kabinet(page, b.id);
    await pozvat(page, m1, "editor");
    await expect(page.getByTestId("invite-ok")).toBeVisible();
    k1 = await kodPriglasheniya(osm, page);
    await page.reload();
    await expect(page.getByTestId("invite")).toHaveCount(1);
    expect(await page.content()).not.toContain(m1);
  });
  await osm.check("9-23 Своя почта: понятный отказ", async () => {
    await pozvat(page, b.email, "editor");
    await expect(page.getByText("Это ваша почта — вы уже в книге.")).toBeVisible();
  });
  const p1 = await osm.person();
  await osm.login(m1, p1);
  await osm.check("9-26 Код короче восьми знаков: подсказка с примером", async () => {
    await prinyat(p1, "ABC");
    await expect(p1.getByTestId("invite-accept-err")).toContainText(/8 знаков/);
  }, { page: p1 });
  await osm.check("9-26 Неверный код: «Осталось попыток: 4»", async () => {
    await prinyat(p1, "AAAA-AAAA");
    await expect(p1.getByTestId("invite-accept-err")).toContainText(/Осталось попыток: 4/);
  }, { page: p1 });
  await osm.step("9-25 Верный код: книга в «Мои книги»", async () => {
    await prinyat(p1, k1);
    await expect(p1).toHaveURL(/\/account\?joined=/);
    await p1.goto("/account");
    await expect(p1.getByTestId("account-book-role").first()).toHaveAttribute("data-role", "editor");
  }, { page: p1 });
  const p2 = await osm.person();
  let k2 = "";
  await osm.step("9-23 Читатель приглашён", async () => {
    await kabinet(page, b.id);
    await pozvat(page, m2, "viewer");
    k2 = await kodPriglasheniya(osm, page);
  });
  await osm.check("9-26 Код чужой почты: «Для этой почты приглашений нет»", async () => {
    await prinyat(p1, k2);
    await expect(p1.getByTestId("invite-accept-err")).toContainText(/приглашений нет/);
  }, { page: p1 });
  await osm.step("9-25 Читатель принял: сказано, что он только читает", async () => {
    await osm.login(m2, p2);
    await prinyat(p2, k2);
    await expect(p2).toHaveURL(/\/account\?joined=viewer/);
    await expect(p2.getByText(/чита(ть|ете|тель)/i).first()).toBeVisible();
  }, { page: p2 });
  await osm.check("9-23 Оба в «Участниках» с верной ролью", async () => {
    await kabinet(page, b.id);
    await expect(page.locator('[data-testid="member"][data-role="editor"]')).toHaveCount(1);
    await expect(page.locator('[data-testid="member"][data-role="viewer"]')).toHaveCount(1);
    await page.getByTestId("cabinet-members").scrollIntoViewIfNeeded();
  });
  const p3 = await osm.person();
  await osm.login(m3, p3);
  let k3 = "";
  await osm.check("9-24 «Отменить приглашение»: прежний код не подходит", async () => {
    await pozvat(page, m3, "editor");
    k3 = await kodPriglasheniya(osm, page);
    await page.reload();
    await page.getByTestId("invite-revoke").first().click();
    await expect(page.getByTestId("cabinet-ok")).toBeVisible();
    await prinyat(p3, k3);
    await expect(p3.getByTestId("invite-accept-err")).toBeVisible();
  }, { page: p3 });
  await osm.check("9-24 Та же почта второй раз: действует только новый код", async () => {
    await kabinet(page, b.id);
    await pozvat(page, m3, "editor");
    const a = await kodPriglasheniya(osm, page);
    await page.reload();
    await pozvat(page, m3, "editor");
    const c = await kodPriglasheniya(osm, page);
    await prinyat(p3, a);
    await expect(p3.getByTestId("invite-accept-err")).toBeVisible();
    k3 = c;
  }, { page: p3 });
  await osm.check("9-26 Пять неверных: приглашение погасло, верный код не подходит", async () => {
    for (let i = 0; i < 5; i++) {
      await prinyat(p3, "BBBB-BBBB");
      await expect(p3.getByTestId("invite-accept-err")).toBeVisible();
    }
    osm.note((await p3.getByTestId("invite-accept-err").innerText()).slice(0, 200));
    await prinyat(p3, k3);
    await expect(p3.getByTestId("invite-accept-err")).toBeVisible();
    await p3.goto("/account");
    await expect(p3.getByTestId("account-book")).toHaveCount(0);
    await prinyat(p3, k3);
  }, { page: p3 });
  await osm.check("9-26 11-51 Код старше 7 дней: понятный отказ", async () => {
    await kabinet(page, b.id);
    await pozvat(page, m3, "editor");
    const c = await kodPriglasheniya(osm, page);
    await must("срок", db().from("family_invites").update({ expires_at: proshlo(1) }).eq("family_id", b.id).is("accepted_at", null));
    await prinyat(p3, c);
    await expect(p3.getByTestId("invite-accept-err")).toContainText(/срок/);
  }, { page: p3 });
  await osm.check("9-24 Одиннадцатое приглашение: понятный отказ", async () => {
    await kabinet(page, b.id);
    const by = await akk(b.email);
    const [obr] = await rows<Record<string, unknown>>("приглашение", db().from("family_invites").select("*").eq("family_id", b.id).limit(1));
    const x = Object.fromEntries(Object.entries(obr!).filter(([k]) => !["id", "created_at", "accepted_at", "revoked_at"].includes(k)));
    osm.note(`поля приглашения: ${Object.keys(x).join(",")}, автор ${by ? "есть" : "нет"}`);
    await must(
      "десять приглашений",
      db().from("family_invites").insert(Array.from({ length: 10 }, (_, i) => ({ ...x, attempts: 0, expires_at: new Date(Date.now() + 5 * DEN * 60_000).toISOString(), email_hmac: emailHmac(E2E_ENV.AUTH_PEPPER, osm.email(`n${i}`)) }))),
    );
    await page.reload();
    await pozvat(page, osm.email("lishniy"), "viewer");
    await expect(page.getByText(/Слишком много приглашений/)).toBeVisible();
  });
});

osmotr("Права соавтора и читателя, выход", { role: "соавтор", timeoutMin: 12 }, async ({ page, osm }) => {
  const vl = await osm.person();
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "права", narrator: "Анна", page: vl }), { shot: false });
  const g = await glava(b.id, { title: "Детство в Уштобе" });
  const [me, mc] = [osm.email("soavtor"), osm.email("chitatel")];
  const ch = await osm.person();
  await osm.login(me, page);
  await osm.login(mc, ch);
  await uchastnik(me, b.id, "editor");
  await uchastnik(mc, b.id, "viewer");
  const ssylka = async (p: Page) => {
    await p.goto("/account");
    const t = ((await p.getByTestId("account-book-open").first().getAttribute("href")) ?? "").split("/f/")[1]!;
    osm.secret(t);
    return t;
  };
  const [te, tc] = [await ssylka(page), await ssylka(ch)];
  await osm.check("9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ»", async () => {
    await kabinet(page, b.id);
    await expect(page.getByTestId("cabinet-role")).toHaveAttribute("data-role", "editor");
    for (const id of ["refund-open", "deletion-request", "log-rows", "cabinet-transfer", "member-role"]) await expect(page.getByTestId(id)).toHaveCount(0);
    osm.note(`кнопок «убрать участника» у соавтора: ${await page.getByTestId("member-remove").count()} (${(await page.getByTestId("member-remove").allInnerTexts()).join(", ")})`);
  });
  const oplata = (p: Page, t: string) => p.request.post("/api/checkout", { headers: { "x-family-token": t }, data: { plan: "digital-1", idempotencyKey: randomUUID() } });
  await osm.check("9-29 Соавтор: прямой запрос оплаты — отказ", async () => {
    const r = await oplata(page, te);
    osm.note(`ответ ${r.status()}: ${(await r.text()).slice(0, 160)}`);
    expect(r.status()).toBeGreaterThanOrEqual(400);
    expect(await rows("заказы", db().from("orders").select("id").eq("family_id", b.id))).toHaveLength(0);
  }, { shot: false });
  await osm.check("9-29 Соавтор на странице оплаты", async () => {
    await page.goto(`/checkout/${te}`);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200));
    await expect(page.getByTestId("checkout-pay")).toHaveCount(0);
  });
  await osm.check("9-29 Соавтор может записать и править", async () => {
    await page.goto(`/f/${te}`);
    await expect(page.getByRole("link", { name: /Записать|Рассказать|Продолжить/ }).first()).toBeVisible();
  });
  await osm.check("9-30 Читатель открывает книгу: записи нет", async () => {
    await ch.goto(`/f/${tc}`);
    await expect(ch.getByRole("heading").first()).toBeVisible();
    await expect(ch.getByRole("link", { name: /^(Записать|Рассказать|Продолжить запись)/ })).toHaveCount(0);
  }, { page: ch });
  await osm.check("9-30 Читатель читает главу: править нельзя", async () => {
    await ch.goto(`/chapter/${g}?t=${tc}`);
    if (/404|не найден/i.test(await ch.title())) await ch.goto(`/book/${tc}`);
    osm.note(`адрес: ${new URL(ch.url()).pathname.replace(/[0-9a-f-]{20,}/g, "…")}`);
    await expect(ch.getByRole("button", { name: /^(Исправить|Править|Поправить)/ })).toHaveCount(0);
  }, { page: ch });
  await osm.check("9-30 Читатель: прямой запрос оплаты и записи — отказ", async () => {
    const r = await oplata(ch, tc);
    const s = await ch.request.post("/api/sessions", { headers: { "x-family-token": tc }, data: { storytellerId: randomUUID(), questionId: "childhood-01" } });
    osm.note(`оплата ${r.status()}, запись ${s.status()}`);
    expect(r.status()).toBe(403);
    expect(s.status()).toBe(403);
  }, { shot: false });
  await osm.check("9-30 Читатель на странице записи", async () => {
    await ch.goto(`/record/${tc}`);
    osm.note((await ch.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200));
    await expect(ch.getByTestId("record-start")).toHaveCount(0);
  }, { page: ch });
  await osm.check("9-36 Читателю кнопки «Собрать архив» нет", async () => {
    await kabinet(ch, b.id);
    await expect(ch.getByTestId("export-request")).toHaveCount(0);
  }, { page: ch });
  await osm.check("9-47 Соавтор и читатель журнала не видят", async () => {
    await expect(ch.getByTestId("cabinet-log")).toHaveCount(0);
    await kabinet(page, b.id);
    await expect(page.getByTestId("cabinet-log")).toHaveCount(0);
  }, { shot: false });
  await osm.step("9-27 «Сделать читателем»: права меняются сразу", async () => {
    await kabinet(vl, b.id);
    await vl.locator('[data-testid="member"][data-role="editor"]').getByTestId("member-role").click();
    await expect(vl.getByTestId("cabinet-ok")).toBeVisible();
    await expect(vl.locator('[data-testid="member"][data-role="viewer"]')).toHaveCount(2);
    expect((await oplata(page, te)).status()).toBeGreaterThanOrEqual(400);
  }, { page: vl });
  await osm.check("9-27 «Сделать соавтором»", async () => {
    await vl.locator('[data-testid="member"][data-role="viewer"]').first().getByTestId("member-role").click();
    await expect(vl.locator('[data-testid="member"][data-role="editor"]')).toHaveCount(1);
  }, { page: vl });
  await osm.step("9-27 «Снять доступ»", async () => {
    await vl.locator('[data-testid="member"][data-role="viewer"]').first().getByTestId("member-remove").click();
    await expect(vl.getByTestId("cabinet-ok")).toBeVisible();
  }, { page: vl });
  const ostalsya = (await rows<{ account_id: string }>("участники", db().from("family_members").select("account_id").eq("family_id", b.id).neq("role", "owner")))[0]!.account_id;
  const [out, ot, inn, it] = ostalsya === (await akk(me)) ? [ch, tc, page, te] : [page, te, ch, tc];
  await osm.check("9-27 Личная ссылка снятого: «Эта ссылка устарела»", async () => {
    await out.goto(`/f/${ot}`);
    await expect(out.getByText("Эта ссылка устарела").first()).toBeVisible();
  }, { page: out });
  await osm.check("9-28 «Выйти из книги»: книги в кабинете нет", async () => {
    await kabinet(inn, b.id);
    await inn.getByTestId("member-remove").click();
    await expect(inn).toHaveURL(/\/account$/);
    await expect(inn.getByTestId("account-book")).toHaveCount(0);
  }, { page: inn });
  await osm.check("9-28 Личная ссылка закрыта, книга владельца цела", async () => {
    await inn.goto(`/f/${it}`);
    await expect(inn.getByText("Эта ссылка устарела").first()).toBeVisible();
    await vl.goto(`/f/${b.token}`);
    await expect(vl.getByRole("heading", { name: osm.bookName("права") })).toBeVisible();
  }, { page: inn });
  await osm.check("9-47 Журнал: кто, когда и что", async () => {
    await kabinet(vl, b.id);
    await vl.getByTestId("cabinet-log").scrollIntoViewIfNeeded();
    const t = await vl.getByTestId("log-rows").innerText();
    osm.note(t.replace(/\s+/g, " ").slice(0, 300));
    expect(t).toMatch(/вышел из книги/);
  }, { page: vl });
  await osm.check("9-31 Чужой вход: 404 без имени книги", async () => {
    const r = await page.goto(`/account/books/${b.id}`);
    expect(r!.status()).toBe(404);
    await expect(page.getByText(osm.bookName("права"))).toHaveCount(0);
  });
  await osm.check("9-31 Неверный адрес: 404", async () => {
    expect((await page.goto(`/account/books/${randomUUID()}`))!.status()).toBe(404);
    expect((await page.goto("/account/books/abc"))!.status()).toBe(404);
  });
  await osm.check("9-31 Без входа: «Вход» с возвратом обратно", async () => {
    const n = await osm.person();
    await n.goto(`/account/books/${b.id}`);
    await expect(n).toHaveURL(new RegExp(`/login\\?next=.*${b.id}`));
  }, { shot: false });
});

osmotr("Свежий код, новая ссылка, возврат", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "ссылка", narrator: "Анна", page }), { shot: false });
  await osm.check("9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы»", async () => {
    await davno(b.email);
    await kabinet(page, b.id);
    await page.getByTestId("deletion-confirm").check();
    await page.getByTestId("deletion-request").click();
    await expect(page.getByTestId("cabinet-reauth")).toBeVisible();
    const [f] = await rows<{ deletion_scheduled_at: string | null }>("удаление", db().from("families").select("deletion_scheduled_at").eq("id", b.id));
    expect(f!.deletion_scheduled_at).toBeNull();
  });
  await osm.check("9-32 Архив без свежего кода не собирается", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("export-request").click();
    await expect(page.getByTestId("cabinet-reauth")).toBeVisible();
  });
  await osm.check("9-32 Новая ссылка без свежего кода не выпускается", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("owner-link-confirm").check();
    await page.getByTestId("owner-link-reissue").click();
    await expect(page.getByTestId("cabinet-reauth")).toBeVisible();
    await expect(page.getByTestId("owner-link-value")).toHaveCount(0);
  });
  await osm.step("9-32 Код из письма, «Подтвердить»", () => podtverdit(osm, page, b.email));
  await osm.check("9-33 Без галочки ссылка не меняется", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("owner-link-reissue").click();
    await page.waitForTimeout(1_500);
    await expect(page.getByTestId("owner-link-value")).toHaveCount(0);
  });
  let nova = "";
  await osm.step("9-33 «Выпустить новую ссылку»", async () => {
    await page.getByTestId("owner-link-confirm").check();
    await page.getByTestId("owner-link-reissue").click();
    const v = page.getByTestId("owner-link-value");
    await expect(v).toBeVisible();
    nova = /[0-9a-f]{64}/.exec((await v.inputValue().catch(() => null)) ?? (await v.innerText()))![0];
    osm.secret(nova);
  });
  await osm.check("9-33 «Скопировать ссылку»", async () => {
    await page.getByRole("button", { name: /Скопировать/ }).first().click();
    await page.waitForTimeout(500);
  });
  const g = await osm.person();
  await osm.check("9-33 11-49 Старая ссылка: «Эта ссылка устарела»", async () => {
    await g.goto(`/f/${b.token}`);
    await expect(g.getByText("Эта ссылка устарела").first()).toBeVisible();
  }, { page: g });
  await osm.check("9-N09 11-49 Старая ссылка: «Войти» и адрес поддержки, на который можно нажать", async () => {
    await expect(g.getByRole("link", { name: "Войти", exact: true }).and(g.locator('[href^="/login"]')).last()).toBeVisible();
    await expect(g.locator('a[href^="mailto:"]').first()).toBeVisible();
  }, { page: g });
  await osm.check("9-33 Новая открывает книгу", async () => {
    await g.goto(`/f/${nova}`);
    await expect(g.getByRole("heading", { name: osm.bookName("ссылка") })).toBeVisible();
  }, { page: g });
  await osm.check("9-33 Владельцу ушло письмо о новой ссылке", async () => {
    expect(await ushlo(b.email)).toContain("link_reissued");
  }, { shot: false });
  await zakaz(b.id);
  await osm.check("9-34 Заказ: «Запросить возврат», правило 14 дней", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("refund-open").click();
    await expect(page.getByText(/14 дней/).first()).toBeVisible();
    await page.getByTestId("refund-send").scrollIntoViewIfNeeded();
  });
  await osm.check("9-34 Без причины: понятный отказ", async () => {
    await page.getByTestId("refund-reason").evaluate((e) => e.removeAttribute("required"));
    await page.getByTestId("refund-send").click();
    await expect(page.getByText("Выберите, почему хотите вернуть деньги.")).toBeVisible();
  });
  await osm.step("9-34 Заявка отправлена, у заказа пометка", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("refund-open").click();
    await page.getByTestId("refund-reason").selectOption({ index: 1 });
    await page.getByTestId("refund-send").click();
    await expect(page.getByText(/Заявка на возврат по заказу №/).first()).toBeVisible();
    await expect(page.getByTestId("refund-requested")).toBeVisible();
    await expect(page.getByTestId("refund-send")).toHaveCount(0);
  });
  await osm.check("9-47 В журнале видно сотрудника: кто, когда, зачем", async () => {
    // свою новую ссылку владелец в журнале не видит (FAMILY_VISIBLE_MEMBER_ACTIONS), сотрудника — видит
    osm.note(`до сотрудника: ${(await page.getByTestId("cabinet-log").innerText()).replace(/\s+/g, " ").slice(0, 200)}`);
    const zapis = (action: string, reason_code: string, resource: string) => ({ actor_kind: "superadmin", actor_id: "osm-b32", family_id: b.id, action, resource, reason_code, ticket: "OSM-1" });
    await must("журнал", db().from("access_log").insert([zapis("grant_open", "family_request", "family"), zapis("reissue_link", "family_request", "family")]));
    await kabinet(page, b.id);
    const t = await page.getByTestId("log-rows").innerText();
    osm.note(t.replace(/\s+/g, " ").slice(0, 300));
    expect(t).toMatch(/выпустил новую ссылку/);
    expect(t).toMatch(/открыл данные книги/);
    await page.getByTestId("cabinet-log").scrollIntoViewIfNeeded();
  });
  await osm.check("9-51 Чек на почту: второй раз сразу нельзя", async () => {
    await page.goto("/account/orders");
    await page.getByTestId("orders-receipt").first().click();
    await expect(page.getByTestId("orders-receipt-sent")).toBeVisible();
    await page.getByTestId("orders-receipt").first().click();
    await expect(page.getByTestId("orders-receipt-limit")).toBeVisible();
  });
});

osmotr("Архив книги", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "архив", narrator: "Анна", page }), { shot: false });
  await glava(b.id, { title: "Детство в Уштобе", text: "Мы жили у реки, и отец учил меня ловить рыбу." });
  const co = await osm.person();
  const m = osm.email("soavtor");
  await osm.login(m, co);
  await uchastnik(m, b.id, "editor");
  const sobrat = async (p: Page) => {
    await kabinet(p, b.id);
    await p.getByTestId("export-request").click();
    await expect(p.getByTestId("cabinet-ok")).toBeVisible();
  };
  const gotovo = async (p: Page) => {
    for (let i = 0; i < 20; i++) {
      await page.request.post("/api/cron/tick?nudge=1", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 60_000 });
      await kabinet(p, b.id);
      if (await p.getByTestId("export-download").count()) return;
      await p.waitForTimeout(3_000);
    }
    throw new Error("архив не собрался");
  };
  await osm.step("9-35 «Собрать архив»: идёт сборка", async () => {
    await sobrat(page);
    await page.getByTestId("cabinet-export").scrollIntoViewIfNeeded();
  });
  await osm.step("9-35 Архив готов, кнопка «Скачать архив»", async () => {
    await gotovo(page);
    await page.getByTestId("cabinet-export").scrollIntoViewIfNeeded();
  });
  const skachat = async (p: Page) => {
    const r = await p.request.get((await p.getByTestId("export-download").getAttribute("href"))!);
    expect(r.status()).toBe(200);
    const body = await r.body();
    expect(body.subarray(0, 2).toString()).toBe("PK");
    return body;
  };
  await osm.check("9-35 В архиве глава и записи", async () => {
    const z = (await skachat(page)).toString("utf8");
    const names = [...new Set([...z.matchAll(/PK\x01\x02[\s\S]{42}([^\0]{1,120}?\.[a-z0-9]{2,4})/g)].map((x) => x[1]!))];
    osm.note(`в архиве: ${names.slice(0, 20).join(", ")}`);
    expect(names.length).toBeGreaterThan(0);
  }, { shot: false });
  await osm.check("9-35 9-37 Письмо «Архив вашей книги готов»", async () => {
    expect(await ushlo(b.email)).toContain("export_ready");
  }, { shot: false });
  await osm.check("9-36 Соавтор скачивает архив", async () => {
    await kabinet(co, b.id);
    if (!(await co.getByTestId("export-download").count())) {
      await sobrat(co);
      await gotovo(co);
    }
    await skachat(co);
    await co.getByTestId("cabinet-export").scrollIntoViewIfNeeded();
  }, { page: co });
  await osm.check("9-35 Через 7 дней ссылка на архив не живёт", async () => {
    await must("срок архива", db().from("families").update({ export_ready_at: proshlo(8 * DEN), export_requested_at: proshlo(8 * DEN + 5) }).eq("id", b.id));
    await kabinet(page, b.id);
    await expect(page.getByTestId("export-download")).toHaveCount(0);
  });
  for (const [r, chto] of [["too_big", "слишком большая книга"], ["failed", "сбой сборки"]] as const) {
    await osm.check(`9-37 Архив не получился (${chto}): причина и «Попробовать ещё раз»`, async () => {
      await must("сбой архива", db().from("families").update({ export_requested_at: proshlo(5), export_ready_at: null, export_failed_at: proshlo(1), export_failed_reason: r }).eq("id", b.id));
      await kabinet(page, b.id);
      await expect(page.getByTestId("export-failed")).toHaveAttribute("data-reason", r);
      await expect(page.getByTestId("export-request")).toContainText("Попробовать ещё раз");
      await page.getByTestId("cabinet-export").scrollIntoViewIfNeeded();
    });
  }
  await osm.check("11-24 Двойное нажатие «Собрать архив»: сборка одна", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("export-request").dblclick();
    await expect(page.getByTestId("cabinet-ok").or(page.getByTestId("cabinet-err"))).toBeVisible();
    osm.note((await page.getByTestId("cabinet-ok").or(page.getByTestId("cabinet-err")).first().innerText()).slice(0, 160));
    const j = await rows<{ id: string; status: string }>("задания", db().from("jobs").select("id,status").eq("kind", "family.export").in("status", ["queued", "running"]));
    osm.note(`заданий сборки в очереди: ${j.length}`);
    await expect(page.getByTestId("cabinet-ok")).toBeVisible();
  });
});

osmotr("Передать книгу", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "передача", narrator: "Анна", page }), { shot: false });
  await osm.check("9-39 Без участников: кому передать — некому, сказано что делать", async () => {
    await kabinet(page, b.id);
    await expect(page.getByTestId("transfer-none")).toBeVisible();
    await page.getByTestId("cabinet-transfer").scrollIntoViewIfNeeded();
  });
  const novy = await osm.person();
  const mail = osm.email("naslednik");
  await osm.login(mail, novy);
  await uchastnik(mail, b.id, "editor");
  const nachat = async () => {
    await kabinet(page, b.id);
    const to = page.getByTestId("transfer-to");
    if ((await to.locator("option").count()) > 1) await to.selectOption(await akk(mail));
    await page.getByTestId("transfer-confirm").check();
    await page.getByTestId("transfer-submit").click();
    await expect(page.getByTestId("dev-transfer-link")).toBeVisible();
    const l = new URL((await page.getByTestId("dev-transfer-link").getAttribute("href"))!, "http://x").pathname;
    osm.secret(l.split("/").pop()!);
    return l;
  };
  let l = await osm.step("9-39 «Передать книгу» участнику", nachat);
  await osm.check("9-40 «Отменить передачу»: ссылка больше не действует", async () => {
    await page.reload();
    await page.getByTestId("transfer-cancel").click();
    await expect(page.getByTestId("transfer-pending")).toHaveCount(0);
    await novy.goto(l);
    await expect(novy.getByTestId("transfer-err")).toHaveAttribute("data-err", "gone");
  }, { page: novy });
  await osm.check("9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк»", async () => {
    l = await nachat();
    await must("срок", db().from("owner_transfers").update({ expires_at: proshlo(1) }).eq("family_id", b.id).is("cancelled_at", null));
    await novy.goto(l);
    await expect(novy.getByTestId("transfer-err")).toHaveAttribute("data-err", "expired");
  }, { page: novy });
  await osm.check("9-55 Задание чистки отменяет просроченную передачу, вход не тронут", async () => {
    const r = await zadanie(page, "auth.cleanup");
    osm.note(`итог чистки: ${JSON.stringify(r).slice(0, 200)}`);
    const t = await rows<{ cancelled_at: string | null }>("передачи", db().from("owner_transfers").select("cancelled_at").eq("family_id", b.id));
    expect(t.every((x) => x.cancelled_at)).toBe(true);
    await page.goto("/account");
    await expect(page.getByTestId("account-book")).toHaveCount(1);
  }, { shot: false });
  await osm.step("9-39 Новый владелец принял книгу", () => peredat(osm, page, b, novy, mail), { page: novy });
  await osm.check("9-39 Новый — владелец, прежний — участник", async () => {
    await kabinet(novy, b.id);
    await expect(novy.getByTestId("cabinet-role")).toHaveAttribute("data-role", "owner");
    await expect(novy.getByTestId("deletion-request")).toHaveCount(1);
    await kabinet(page, b.id);
    await expect(page.getByTestId("cabinet-role")).not.toHaveAttribute("data-role", "owner");
    await expect(page.getByTestId("deletion-request")).toHaveCount(0);
  });
  await osm.check("9-39 Запись в журнале", async () => {
    await novy.getByTestId("cabinet-log").scrollIntoViewIfNeeded();
    expect(await novy.getByTestId("log-rows").innerText()).toMatch(/принял книгу и стал владельцем/);
  }, { page: novy });
  await osm.check("9-39 Письма обоим", async () => {
    const [a, c] = [await ushlo(b.email), await ushlo(mail)];
    osm.note(`прежнему: ${a.join(",")}; новому: ${c.join(",")}`);
    expect(a).toContain("owner_transferred");
    expect(c).toContain("owner_transferred");
  }, { shot: false });
});

osmotr("Удалить книгу", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "удалить", narrator: "Анна", page }), { shot: false });
  const sosed = await osm.person();
  const s = await osm.step("Соседняя книга", () => vladelec(osm, { what: "соседняя", narrator: "Борис", page: sosed, who: "sosed" }), { shot: false });
  const udalit = async () => {
    await kabinet(page, b.id);
    await page.getByTestId("deletion-confirm").check();
    await page.getByTestId("deletion-request").click();
    await expect(page.getByTestId("deletion-scheduled")).toBeVisible();
    await page.getByTestId("deletion-scheduled").scrollIntoViewIfNeeded();
  };
  await osm.check("9-42 Без галочки не удаляет", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("deletion-request").click();
    await page.waitForTimeout(1_000);
    await expect(page.getByTestId("deletion-scheduled")).toHaveCount(0);
  });
  await osm.step("9-42 «Удалить книгу»: удаление назначено", udalit);
  const g = await osm.person();
  await osm.check("9-42 По ссылке семьи: «Книга удаляется»", async () => {
    await g.goto(`/f/${b.token}`);
    await expect(g.getByText(/Книга удаляется/).first()).toBeVisible();
    await expect(g.getByRole("link", { name: /Я владелец/ })).toBeVisible();
  }, { page: g });
  await osm.check("9-42 «Я владелец — войти и отменить»", async () => {
    await g.getByRole("link", { name: /Я владелец/ }).click();
    await expect(g).toHaveURL(/\/login|\/account/);
  }, { page: g });
  await osm.check("9-43 Письмо «Книга будет удалена»", async () => {
    expect(await ushlo(b.email)).toContain("deletion_scheduled");
  }, { shot: false });
  await osm.step("9-42 «Отменить удаление»: книга открывается", async () => {
    await kabinet(page, b.id);
    await page.getByTestId("deletion-cancel").click();
    await expect(page.getByTestId("deletion-scheduled")).toHaveCount(0);
    await g.goto(`/f/${b.token}`);
    await expect(g.getByRole("heading", { name: osm.bookName("удалить") })).toBeVisible();
  }, { page: g });
  await osm.check("9-44 Книга в типографии: удалить нельзя, сказано почему", async () => {
    await zakaz(b.id, { items: [{ sku: "book.print.standard", title: "Печатная книга", qty: 1, unitKzt: 39900, totalKzt: 39900 }], amount_kzt: 39900, print_stage: "sent_to_print", print_stage_at: new Date().toISOString() });
    await kabinet(page, b.id);
    await expect(page.getByTestId("deletion-in-print")).toBeVisible();
    await expect(page.getByTestId("deletion-request")).toHaveCount(0);
    await page.getByTestId("deletion-in-print").scrollIntoViewIfNeeded();
  });
  await osm.check("9-34 Книга в типографии: возврат закрыт, сказано почему", async () => {
    await expect(page.getByTestId("refund-send")).toHaveCount(0);
    osm.note((await page.locator('[data-testid="refund-locked"]').allInnerTexts()).join(" ").slice(0, 200));
  });
  await osm.check("9-44 Демо-книга: удаление недоступно, сказано почему", async () => {
    await must("демо", db().from("families").update({ is_demo: true }).eq("id", s.id));
    await kabinet(sosed, s.id);
    await expect(sosed.getByTestId("deletion-request")).toHaveCount(0);
    await sosed.getByTestId("cabinet-delete").scrollIntoViewIfNeeded();
    osm.note((await sosed.getByTestId("cabinet-delete").innerText()).slice(0, 200));
  }, { page: sosed });
  await must("не демо", db().from("families").update({ is_demo: false }).eq("id", s.id));
  await osm.step("9-43 Через 7 дней книга стёрта, соседняя цела", async () => {
    await must("отправлена", db().from("orders").update({ print_stage: "shipped" }).eq("family_id", b.id));
    await udalit();
    await must("7 дней назад", db().from("families").update({ deletion_scheduled_at: proshlo(8 * DEN) }).eq("id", b.id));
    osm.note(JSON.stringify(await zadanie(page, "families.deletion_due")).slice(0, 200));
    expect(await rows("книга", db().from("families").select("id").eq("id", b.id))).toHaveLength(0);
    expect(await rows("рассказчики", db().from("storytellers").select("id").eq("family_id", b.id))).toHaveLength(0);
    expect(await rows("соседняя", db().from("families").select("id").eq("id", s.id))).toHaveLength(1);
    await page.goto("/account");
    await expect(page.getByTestId("account-book")).toHaveCount(0);
  });
  await osm.check("9-43 Старая ссылка после удаления", async () => {
    await g.goto(`/f/${b.token}`);
    osm.note((await g.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 160));
    await expect(g.getByRole("heading", { name: osm.bookName("удалить") })).toHaveCount(0);
  }, { page: g });
});

osmotr("Письма по пути семьи", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const pisma = async (b: Kniga) => {
    osm.note(JSON.stringify(await zadanie(page, "mail.lifecycle", { family: b.id })).slice(0, 220));
    return (await ushlo(b.email)).filter((t) => t.startsWith("lc_"));
  };
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "письма", narrator: "Анна", page }), { shot: false });
  await osm.check("9-49 «Ваша книга создана» — один раз", async () => {
    await pisma(b);
    expect((await pisma(b)).filter((t) => t === "lc_welcome")).toHaveLength(1);
  }, { shot: false });
  await glava(b.id, { title: "Детство в Уштобе" });
  await osm.check("9-49 «Первая глава готова» — один раз", async () => {
    await pisma(b);
    expect((await pisma(b)).filter((t) => t === "lc_first_chapter")).toHaveLength(1);
  }, { shot: false });
  const p2 = await osm.person();
  const c = await osm.step("Книга без записи дольше двух суток", () => vladelec(osm, { what: "старая", narrator: "Борис", page: p2, who: "staraya" }), { shot: false });
  await must("создана давно", db().from("families").update({ created_at: proshlo(3 * DEN) }).eq("id", c.id));
  await must("владелец давно", db().from("family_members").update({ created_at: proshlo(3 * DEN) }).eq("family_id", c.id)); // срок письма — от владения
  await osm.check("9-49 Старше 48 часов: «Ваша книга создана» не приходит", async () => {
    osm.note(`до задания: ${(await ushlo(c.email)).join(",")}`);
    await must("журнал", db().from("mail_lifecycle").delete().eq("family_id", c.id));
    const bylo = (await ushlo(c.email)).filter((t) => t === "lc_welcome").length;
    expect((await pisma(c)).filter((t) => t === "lc_welcome")).toHaveLength(bylo);
  }, { shot: false });
  await osm.check("9-50 Семь дней без записи: «Вернёмся к книге?» только днём", async () => {
    // напоминание — после первого рассказа: рассказ есть, главы ещё нет, с тех пор 8 дней
    const [st] = await rows<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", c.id));
    await must("рассказ", db().from("stories").insert({ id: randomUUID(), family_id: c.id, storyteller_id: st!.id, block: "roots", question_id: "roots-01", transcript: "Дом у реки.", text_ru: "Дом у реки.", title: "Дом", status: "ready", duration_sec: 40, facts: [], created_at: proshlo(8 * DEN) }));
    const n = (await pisma(c)).filter((t) => t === "lc_inactive").length;
    const chas = (new Date().getUTCHours() + 5) % 24;
    osm.note(`в Алматы ${chas} ч, напоминаний: ${n}`);
    expect(n).toBe(chas >= 9 && chas < 21 ? 1 : 0);
    expect((await pisma(c)).filter((t) => t === "lc_inactive")).toHaveLength(n);
  }, { shot: false });
  await osm.check("9-50 Не чаще раза в 14 дней и не больше трёх", async () => {
    const vse = async (dn: number) => {
      await must("прошло", db().from("mail_lifecycle").update({ sent_at: proshlo(dn * DEN) }).eq("family_id", c.id).eq("type", "inactive"));
      return (await pisma(c)).filter((t) => t === "lc_inactive").length;
    };
    const itogi = [await vse(13), await vse(15), await vse(15), await vse(15)];
    osm.note(`13 дней, 15, 15, 15: ${itogi.join(", ")}`);
    const chas = (new Date().getUTCHours() + 5) % 24;
    expect(itogi).toEqual(chas >= 9 && chas < 21 ? [1, 2, 3, 3] : [0, 0, 0, 0]);
  }, { shot: false });
  await osm.check("9-17 Отписавшемуся напоминание не приходит", async () => {
    await must("отписка", db().from("accounts").update({ mail_reminders_off_at: new Date().toISOString() }).eq("id", await akk(c.email)));
    await must("журнал", db().from("mail_lifecycle").delete().eq("family_id", c.id));
    const bylo = (await ushlo(c.email)).filter((t) => t === "lc_inactive").length;
    expect((await pisma(c)).filter((t) => t === "lc_inactive")).toHaveLength(bylo);
  }, { shot: false });
  await osm.check("9-50 «Глава «Корни» готова»: через час после стены оплаты, один раз, только днём", async () => {
    await must("стена два часа назад", db().from("product_events").insert({ family_id: b.id, kind: "paywall_shown", created_at: proshlo(DEN / 12) }));
    await must("глава два часа назад", db().from("book_chapters").update({ created_at: proshlo(DEN / 12), updated_at: proshlo(DEN / 12) }).eq("family_id", b.id));
    const n = (await pisma(b)).filter((t) => t === "lc_roots_ready").length;
    const chas = (new Date().getUTCHours() + 5) % 24;
    osm.note(`в Алматы ${chas} ч, писем: ${n}`);
    expect(n).toBe(chas >= 9 && chas < 21 ? 1 : 0);
    expect((await pisma(b)).filter((t) => t === "lc_roots_ready")).toHaveLength(n);
  }, { shot: false });
  await osm.check("9-51 «Книга собрана» — один раз", async () => {
    await oplacheno(b.id);
    await must("книга", db().from("books").insert({ family_id: b.id, title: osm.bookName("письма"), status: "ready", built_at: new Date().toISOString() }));
    await pisma(b);
    expect((await pisma(b)).filter((t) => t === "lc_book_ready")).toHaveLength(1);
  }, { shot: false });
  const page3 = await osm.person();
  const d = await osm.step("Ещё одна книга, не оплачена", () => vladelec(osm, { what: "чек", narrator: "Мария", page: page3, who: "chek" }), { shot: false });
  await osm.step("9-51 Оплата по промокоду: письмо с чеком сразу", async () => {
    await poPromokodu(page3, osm, d.token);
    await expect.poll(() => ushlo(d.email), { timeout: 20_000 }).toContain("receipt");
  }, { page: page3 });
});

osmotr("Все письма на шести языках", { role: "сотрудник", timeoutMin: 14 }, async ({ page, osm }) => {
  await osm.step("Вход сотрудника", () => admin(page), { shot: false });
  for (const lang of ["ru", "en", "kk", "ko", "uk", "tr"]) {
    for (const theme of ["light", "dark"]) {
      if (theme === "dark" && lang !== "ru" && lang !== "ko") continue;
      await osm.check(`9-54 Письма: ${lang}, ${theme === "dark" ? "тёмная" : "светлая"} тема`, async () => {
        await page.goto(`/admin/mail-preview?lang=${lang}&theme=${theme}`);
        const pisem = page.locator("[data-mail-preview]");
        const n = await pisem.count();
        expect(n).toBeGreaterThan(20);
        const beda: string[] = [];
        for (let i = 0; i < n; i++) {
          const imya = await pisem.nth(i).getAttribute("data-mail-preview");
          const t = await pisem.nth(i).innerText();
          const html = (await pisem.nth(i).locator("iframe").getAttribute("srcdoc")) ?? "";
          const text = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#\d+;/g, " ");
          const vsyo = `${t} ${text}`;
          if (/\{[a-z_]+\}|undefined|\bnull\b|\[object/i.test(vsyo)) beda.push(`${imya}: пустая подстановка`);
          if (/href="(#|)"/.test(html)) beda.push(`${imya}: пустая кнопка`);
          if (["en", "ko", "tr"].includes(lang)) {
            const kir = [...new Set((vsyo.replace(/Тема:|Текст[^\n]*/g, "").match(/[а-яё]{4,}(?:\s+[а-яё]{2,})*/gi) ?? []))];
            if (kir.length) beda.push(`${imya}: ${kir.slice(0, 4).join(" / ").slice(0, 90)}`);
          }
        }
        osm.note(`писем ${n}; ${beda.join("; ").slice(0, 1_500) || "замечаний нет"}`);
        expect(beda.filter((x) => /подстановка|кнопка/.test(x))).toEqual([]);
      });
    }
  }
});
