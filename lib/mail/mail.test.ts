import { describe, expect, it, vi } from "vitest";
import { emailHmac } from "@/lib/auth/core";
import { DevMailer, LogMailer, MemoryMailer, render } from "./port";

vi.mock("server-only", () => ({}));

describe("порт писем", () => {
  it("log (Т7а, #1039): в лог — шаблон и короткий HMAC адреса, как в mail_log; без кода, адреса и домена", async () => {
    const lines: string[] = [];
    const hmac = emailHmac("pepper-0123456789abcdef0123456789", "anna.kim@mail.ru");
    const m = new LogMailer((l) => lines.push(l), (to) => emailHmac("pepper-0123456789abcdef0123456789", to));
    expect(await m.send("login_code", "Anna.Kim@mail.ru ", { code: "123456", minutes: 10, purpose: "login" })).toEqual({});
    expect(lines).toEqual([`[mail] console login_code h:${hmac.slice(0, 8)}`]);
    expect(lines.join()).not.toMatch(/123456|anna|mail\.ru|\*\*\*/);
    // без перца — метка без хэша, но и без адреса
    const bare: string[] = [];
    await new LogMailer((l) => bare.push(l)).send("owner_claimed", "anna.kim@mail.ru", { masked: "a•••@m•••.ru" });
    expect(bare).toEqual(["[mail] console owner_claimed h:?"]);
  });

  it("dev: то же в лог и код для экрана (только login_code)", async () => {
    const lines: string[] = [];
    const m = new DevMailer((l) => lines.push(l));
    expect(await m.send("login_code", "a@b.kz", { code: "000042", minutes: 10, purpose: "claim" })).toEqual({ shown: "000042" });
    expect(await m.send("owner_claimed", "a@b.kz", { masked: "a•••@b•••.kz" })).toEqual({});
    expect(lines.join("\n")).not.toContain("000042");
  });

  it("шаблон кода: код в теме и тексте, срок, без ссылок", () => {
    const r = render("login_code", { code: "654321", minutes: 10, purpose: "login" });
    expect(r.subject).toContain("654321");
    expect(r.text).toContain("654321");
    expect(r.text).toContain("10 минут");
    expect(r.text).not.toMatch(/https?:\/\//);
  });

  it("память: последний код по адресу", async () => {
    const m = new MemoryMailer();
    await m.send("login_code", "a@b.kz", { code: "111111", minutes: 10, purpose: "login" });
    await m.send("login_code", "c@d.kz", { code: "222222", minutes: 10, purpose: "login" });
    expect(m.lastCode("a@b.kz")).toBe("111111");
    expect(m.lastCode()).toBe("222222");
  });

  it("выбор адаптера: в Production всегда log, иначе dev по умолчанию", async () => {
    const { mailModeFor } = await import("./index");
    expect(mailModeFor("production", "dev")).toBe("log");
    expect(mailModeFor("production", undefined)).toBe("log");
    expect(mailModeFor("preview", undefined)).toBe("dev");
    expect(mailModeFor("preview", "log")).toBe("log");
    expect(mailModeFor("development", "dev")).toBe("dev");
  });
});

describe("Т3: шаблон receipt (чек)", () => {
  const params = { ref: "A1B2C3", paidOn: "10.12.2026", lines: [{ title: "Печатная книга — с зачётом цифровой «Короткая»", amountKzt: 25_000 }], discountKzt: 12_900, totalKzt: 25_000 };
  it("собирает тему и текст с суммами", () => {
    const r = render("receipt", params);
    expect(r.subject).toContain("A1B2C3");
    expect(r.text).toMatch(/Итого: 25\s000 ₸/);
    expect(r.text).toMatch(/Скидка и зачёт: −12\s900 ₸/);
    expect(r.text).not.toContain("http");
  });
  it("без скидки строку скидки не пишем", () => {
    expect(render("receipt", { ...params, discountKzt: 0 }).text).not.toContain("Скидка");
  });
  it("log-адаптер пишет только шаблон и домен, без сумм и адреса", async () => {
    const lines: string[] = [];
    await new LogMailer((l) => lines.push(l)).send("receipt", "ivan.petrov@example.com", params);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("receipt");
    expect(lines[0]).not.toContain("ivan");
    expect(lines[0]).not.toContain("25");
  });
});

describe("S2d: шаблоны deletion_scheduled и export_ready", () => {
  const url = "https://kniga.example/login?next=%2Faccount%2Fbooks%2F11111111-2222-3333-4444-555555555555";
  it("удаление: дата, 7 дней на отмену, ссылка на вход (не на книгу), без токенов", () => {
    const r = render("deletion_scheduled", { deleteOn: "17 декабря 2026 г.", days: 7, byOperator: false, url });
    expect(r.subject).toContain("17 декабря 2026 г.");
    expect(r.text).toContain("7 дней");
    expect(r.text).toContain("Отменить удаление");
    expect(r.text).toContain("/login?next=");
    expect(r.text).not.toMatch(/\/f\/|token/);
  });
  it("удаление по обращению — своя первая фраза", () => {
    expect(render("deletion_scheduled", { deleteOn: "1 января", days: 7, byOperator: true, url }).text).toContain("По вашему обращению");
  });
  it("экспорт: срок и вход, ссылки на сам архив нет", () => {
    const r = render("export_ready", { until: "20 декабря 2026 г.", url });
    expect(r.subject).toContain("Архив");
    expect(r.text).toContain("20 декабря 2026 г.");
    expect(r.text).toContain("/login?next=");
    expect(r.text).not.toContain(".zip");
  });
  it("А2д: архив не получился — тёплый текст, не «ошибка», без ссылки на архив и токенов", () => {
    for (const reason of ["too_big", "failed"] as const) {
      const r = render("export_failed", { reason, url });
      expect(r.subject).toContain("Архив");
      expect(r.text).toContain("ничего не потеряно");
      expect(r.text).toContain("/login?next=");
      expect(r.text).not.toMatch(/\.zip|\/f\/|token/);
    }
    expect(render("export_failed", { reason: "too_big", url }).text).toContain("вручную");
    expect(render("export_failed", { reason: "failed", url }).text).toContain("Собрать архив");
  });
  it("log-адаптер: только шаблон и домен", async () => {
    const lines: string[] = [];
    await new LogMailer((l) => lines.push(l)).send("deletion_scheduled", "ivan.petrov@example.com", { deleteOn: "x", days: 7, byOperator: false, url });
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("deletion_scheduled");
    expect(lines[0]).not.toContain("ivan.petrov");
    expect(lines[0]).not.toContain("login?next");
  });

  it("смена почты: код в теме и тексте, срок, без ссылок; на старый и новый адрес — разные подсказки", () => {
    const o = render("email_change_code", { code: "246810", minutes: 10, side: "old", masked: "n•••@m•••.kz" });
    const n = render("email_change_code", { code: "135790", minutes: 10, side: "new", masked: "o•••@m•••.ru" });
    for (const r of [o, n]) {
      expect(r.subject).toMatch(/\d{6}/);
      expect(r.text).toContain("10 минут");
      expect(r.text).not.toMatch(/https?:\/\//);
    }
    expect(o.text).toContain("Выйти везде");
    expect(n.text).toContain("кодом, который пришёл на прежний адрес");
  });

  it("письмо «почта изменена»: маска, без кода и ссылок", () => {
    const r = render("email_changed", { masked: "n•••@m•••.kz" });
    expect(r.text).toContain("n•••@m•••.kz");
    expect(r.text).not.toMatch(/https?:\/\/|\d{6}/);
  });

  it("dev: код для экрана и при смене почты, а в лог он не попадает", async () => {
    const lines: string[] = [];
    const m = new DevMailer((l) => lines.push(l));
    expect(await m.send("email_change_code", "a@b.kz", { code: "777000", minutes: 10, side: "new", masked: "a•••@b•••.kz" })).toEqual({ shown: "777000" });
    expect(lines.join("\n")).not.toContain("777000");
  });
});

describe("Т9 (#1080): письмо-приглашение соавтора", () => {
  it("код и адрес входа; без ссылки с токеном семьи, без названия книги", () => {
    const r = render("invite", { code: "K7QH-M2XP", days: 7, url: "https://kniga.example/account/invite", masked: "a•••@m•••.ru" });
    expect(r.subject).toContain("соавтором");
    expect(r.text).toContain("K7QH-M2XP");
    expect(r.text).toContain("/account/invite");
    expect(r.text).toContain("a•••@m•••.ru");
    expect(r.text).not.toMatch(/\/f\/|\/record\/|token|[0-9a-f]{64}/);
  });
  it("код в письме — шаблон с кодом: в очередь повторов не попадает", async () => {
    const { CODE_TEMPLATES } = await import("./port");
    expect(CODE_TEMPLATES.has("invite")).toBe(true);
  });
});

describe("Т7а (#1037): письмо «у книги новая ссылка»", () => {
  it("без самой ссылки и токена: вход в кабинет и что делать, если это были не вы", () => {
    const url = "https://kniga.example/login?next=%2Faccount%2Fbooks%2F11111111-2222-3333-4444-555555555555";
    const r = render("link_reissued", { url });
    expect(r.subject).toContain("новая ссылка");
    expect(r.text).toContain("/login?next=");
    expect(r.text).toContain("Выйти везде");
    expect(r.text).not.toMatch(/\/f\/|token/);
  });
});
