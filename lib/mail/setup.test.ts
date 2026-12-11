import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const load = async () => (await import("./index")).mailSetupFrom;
const OK = { MAIL_DRIVER: "smtp", SMTP_URL: "smtp://login:pa%40ss@smtp.example:587", MAIL_FROM: "Книга семьи <no-reply@kniga.example>" };

describe("выбор драйвера почты", () => {
  it("по умолчанию и MAIL_DRIVER=console — console, ничего не недостаёт", async () => {
    const f = await load();
    for (const env of [{}, { MAIL_DRIVER: "console" }, { MAIL_DRIVER: "  CONSOLE " }, { SMTP_URL: OK.SMTP_URL, MAIL_FROM: OK.MAIL_FROM }]) {
      expect(f(env)).toMatchObject({ driver: "console", missing: [], transport: null });
    }
  });

  it("smtp с полными настройками — smtp, отправитель разобран", async () => {
    const s = (await load())(OK);
    expect(s).toMatchObject({ driver: "smtp", missing: [], sender: { address: "no-reply@kniga.example", name: "Книга семьи" }, replyTo: null });
    expect(s.transport?.name).toBe("smtp");
  });

  it("MAIL_REPLY_TO учитывается", async () => {
    expect((await load())({ ...OK, MAIL_REPLY_TO: "help@kniga.example" }).replyTo).toBe("help@kniga.example");
  });

  it("не хватает настроек — console, в missing только ИМЕНА переменных, не значения", async () => {
    const f = await load();
    const a = f({ MAIL_DRIVER: "smtp" });
    expect(a.driver).toBe("console");
    expect(a.missing).toEqual(["MAIL_FROM", "SMTP_URL"]);
    expect(f({ ...OK, MAIL_FROM: undefined }).missing).toEqual(["MAIL_FROM"]);
    const b = f({ ...OK, SMTP_URL: "http://secret-host" });
    expect(b.missing).toEqual(["SMTP_URL"]);
    expect(JSON.stringify(b)).not.toMatch(/secret-host|pa%40ss/);
  });

  it("неверный MAIL_REPLY_TO не включает smtp молча", async () => {
    const s = (await load())({ ...OK, MAIL_REPLY_TO: "не адрес" });
    expect(s.driver).toBe("console");
    expect(s.missing).toEqual(["MAIL_REPLY_TO"]);
  });

  it("неизвестный драйвер — console с пометкой MAIL_DRIVER", async () => {
    expect((await load())({ ...OK, MAIL_DRIVER: "pigeon" })).toMatchObject({ driver: "console", missing: ["MAIL_DRIVER"], requested: "pigeon" });
  });

  it("А5-1: выбор суперадминки важнее MAIL_DRIVER, но секреты — только из окружения; неизвестный выбор не применяется", async () => {
    const f = await load();
    const { MAIL_DRIVER, ...secrets } = OK;
    expect(MAIL_DRIVER).toBe("smtp");
    expect(f(secrets, "smtp")).toMatchObject({ requested: "smtp", driver: "smtp" });
    expect(f(OK, "console")).toMatchObject({ requested: "console", driver: "console" });
    expect(f({}, "smtp")).toMatchObject({ requested: "smtp", driver: "console", missing: ["MAIL_FROM", "SMTP_URL"] });
    expect(f(OK, "sendgrid-unknown")).toMatchObject({ requested: "smtp", driver: "smtp" });
  });
});
