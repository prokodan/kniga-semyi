import { describe, expect, it, vi } from "vitest";
import { DevMailer, LogMailer, MemoryMailer, render } from "./port";

vi.mock("server-only", () => ({}));

describe("порт писем", () => {
  it("log: в лог — только «код отправлен на ***@домен», без кода и адреса", async () => {
    const lines: string[] = [];
    const r = await new LogMailer((l) => lines.push(l)).send("login_code", "anna.kim@mail.ru", { code: "123456", minutes: 10, purpose: "login" });
    expect(r).toEqual({});
    expect(lines).toEqual(["[mail] код отправлен на ***@mail.ru"]);
    expect(lines.join()).not.toMatch(/123456|anna/);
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
