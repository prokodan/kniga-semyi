// Л1: готовность к запуску — только имена и булевы, без значений; зависимости флагов (jobs_heavy → jobs_v2, staff_v1 → accounts_v1).
import { describe, expect, it } from "vitest";
import { launchReadiness, LAUNCH_NEEDS } from "./index";
import { FLAG_NAMES } from "@/lib/flags/registry";

const HEX = (c: string) => c.repeat(64);
const SECRETS = {
  AUTH_PEPPER: HEX("a"),
  ACCOUNT_KEY: HEX("b"),
  FAMILY_KEK: HEX("c"),
  FAMILY_KEK_ID: "prod-1",
  MEDIA_URL_SECRET: "m".repeat(48),
  DATABASE_URL: "postgres://u:p@db.example:5432/postgres",
  MAIL_DRIVER: "smtp",
  SMTP_URL: "smtp://resend:re_key@smtp.resend.com:587",
  MAIL_FROM: "Книга семьи <no-reply@mail.kniga.example.com>",
  MAIL_REPLY_TO: "help@kniga.example.com",
  CRON_SECRET: "c".repeat(40),
  APP_ORIGIN: "https://kniga.example.com",
  PROD_URL: "https://kniga.example.com/",
  ADMIN_PIN: "1234",
};
const LAUNCH_FLAGS = ["accounts_v1", "payments_v2", "staff_v1", "jobs_v2", "jobs_heavy", "landing_v3", "files_enc"];
const prod = { VERCEL: "1", VERCEL_ENV: "production", FLAGS_ON: LAUNCH_FLAGS.join(",") };

describe("launchReadiness (Л1)", () => {
  it("всё задано и флаги-зависимости включены → готов; в ответе нет ни одного значения", () => {
    const r = launchReadiness({ env: { ...prod, ...SECRETS }, flagsOn: LAUNCH_FLAGS, mailDriver: "smtp" });
    expect(r.missing).toEqual([]);
    expect(r.ready).toBe(true);
    expect(r.summary).toBe("готов к запуску: да");
    expect(r.site).toMatchObject({ source: "APP_ORIGIN", prod_url_is_site: true, vercel_app_redirect: true });
    const text = JSON.stringify(r);
    for (const v of Object.values(SECRETS)) if (v.length > 4) expect(text).not.toContain(v);
    for (const f of Object.values(r.flags)) {
      for (const b of [...Object.values(f.env), ...Object.values(f.flags), ...Object.values(f.recommended)]) expect(typeof b).toBe("boolean");
    }
  });

  it("jobs_heavy без jobs_v2 и staff_v1 без accounts_v1 — не готов, названы флаги", () => {
    const flags = ["jobs_heavy", "staff_v1"];
    const r = launchReadiness({ env: { ...prod, ...SECRETS }, flagsOn: flags, mailDriver: "smtp" });
    expect(r.ready).toBe(false);
    expect(r.missing).toEqual(expect.arrayContaining(["jobs_heavy: флаг jobs_v2", "staff_v1: флаг accounts_v1"]));
    expect(r.summary).toMatch(/^готов к запуску: нет, не хватает: /);
  });

  it("почта: MAIL_DRIVER=smtp задан, но драйвер остался console — accounts_v1 не готов", () => {
    const r = launchReadiness({ env: { ...prod, ...SECRETS }, flagsOn: ["accounts_v1"], mailDriver: "console" });
    expect(r.flags.accounts_v1!.env.MAIL_DRIVER).toBe(false);
    expect(r.missing).toContain("accounts_v1: MAIL_DRIVER");
  });

  it("files_enc: кривой KEK и нет секрета ссылок — имена в missing; FAMILY_KEK_ID — только предупреждение", () => {
    const env = { ...prod, ...SECRETS, FAMILY_KEK: "короткий", MEDIA_URL_SECRET: "", FAMILY_KEK_ID: "" };
    const r = launchReadiness({ env, flagsOn: ["files_enc"], mailDriver: "smtp" });
    expect(r.missing).toEqual(expect.arrayContaining(["files_enc: FAMILY_KEK", "files_enc: MEDIA_URL_SECRET"]));
    expect(r.warnings).toContain("files_enc: FAMILY_KEK_ID");
  });

  it("payments_v2: DEMO_PAY_SECRET или CRON_SECRET — хватает любого", () => {
    const base = { ...prod, DATABASE_URL: SECRETS.DATABASE_URL, APP_ORIGIN: SECRETS.APP_ORIGIN, PROD_URL: SECRETS.PROD_URL };
    const none = launchReadiness({ env: base, flagsOn: ["payments_v2"], mailDriver: "console" });
    expect(none.missing).toEqual(expect.arrayContaining(["payments_v2: DEMO_PAY_SECRET | CRON_SECRET", "сайт: CRON_SECRET"]));
    const demo = launchReadiness({ env: { ...base, DEMO_PAY_SECRET: "x".repeat(40) }, flagsOn: ["payments_v2"], mailDriver: "console" });
    expect(demo.flags.payments_v2!.ready).toBe(true);
  });

  it("сайт без APP_ORIGIN: адрес — PROD_URL, редиректа нет, запуск на домене не готов", () => {
    const r = launchReadiness({ env: { ...prod, PROD_URL: "https://kniga-semyi.vercel.app", CRON_SECRET: "x" }, flagsOn: [], mailDriver: "console" });
    expect(r.site).toMatchObject({ source: "PROD_URL", vercel_app_redirect: false, prod_url_is_site: false });
    expect(r.missing).toEqual(["сайт: APP_ORIGIN"]);
  });

  it("PROD_URL смотрит не на домен — предупреждение (workflows и pg_cron идут по нему)", () => {
    const r = launchReadiness({ env: { ...prod, ...SECRETS, PROD_URL: "https://kniga-semyi.vercel.app" }, flagsOn: [], mailDriver: "smtp" });
    expect(r.ready).toBe(true);
    expect(r.warnings).toContain("сайт: PROD_URL ≠ APP_ORIGIN");
  });

  it("требования заведены только для флагов из реестра", () => {
    for (const name of Object.keys(LAUNCH_NEEDS)) expect(FLAG_NAMES).toContain(name);
  });
});
