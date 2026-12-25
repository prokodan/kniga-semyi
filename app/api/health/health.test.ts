// #930: /api/health → config.center_pin и config.bot_pseudo_salt — только «задано / не задано», значений в ответе нет (приватность №1).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { GET } from "./route";

const SECRET_PIN = "pin-health-test-4821";
const SECRET_SALT = "salt-health-test-7364";

async function health() {
  const res = await GET(new Request("http://localhost/api/health"));
  const text = await res.text();
  return { text, body: JSON.parse(text) as { config: Record<string, unknown> } };
}

afterEach(() => vi.unstubAllEnvs());

describe("/api/health: config center_pin и bot_pseudo_salt", () => {
  it("заданы → true, сами значения в ответ не попадают", async () => {
    vi.stubEnv("CENTER_PIN", SECRET_PIN);
    vi.stubEnv("BOT_PSEUDO_SALT", SECRET_SALT);
    const { text, body } = await health();
    expect(body.config.center_pin).toBe(true);
    expect(body.config.bot_pseudo_salt).toBe(true);
    expect(text).not.toContain(SECRET_PIN);
    expect(text).not.toContain(SECRET_SALT);
  });

  it("не заданы или одни пробелы → false (как их читают вход центра и бот)", async () => {
    vi.stubEnv("CENTER_PIN", "");
    vi.stubEnv("BOT_PSEUDO_SALT", "   ");
    const { body } = await health();
    expect(body.config.center_pin).toBe(false);
    expect(body.config.bot_pseudo_salt).toBe(false);
  });

  it("каждое поле config — булево (значений нет)", async () => {
    vi.stubEnv("CENTER_PIN", SECRET_PIN);
    vi.stubEnv("BOT_PSEUDO_SALT", SECRET_SALT);
    const { body } = await health();
    for (const [k, v] of Object.entries(body.config)) expect(typeof v, k).toBe("boolean");
  });
});

describe("/api/health: regions.index_retry (#1128)", () => {
  it("поле есть всегда; без базы — null, а не ошибка; если число — только числа", async () => {
    const res = await GET(new Request("http://localhost/api/health"));
    const body = (await res.json()) as { regions: { index_retry: unknown } };
    expect("index_retry" in body.regions).toBe(true);
    const r = body.regions.index_retry as Record<string, unknown> | null;
    if (r !== null) for (const v of Object.values(r)) expect(v === null || typeof v === "number").toBe(true);
  });
});

describe("/api/health: regions.upkeep (#1719)", () => {
  it("у базы Supabase (и без базы) поля нет: копии и тик там другие", async () => {
    const res = await GET(new Request("http://localhost/api/health"));
    expect(((await res.json()) as { regions: object }).regions).not.toHaveProperty("upkeep");
  });
});

describe("/api/health: launch (Л1)", () => {
  it("блок есть; флаги — только из окружения, без языков v2+; значения переменных в ответ не попадают", async () => {
    const pepper = "f".repeat(64);
    vi.stubEnv("FLAGS_ON", "accounts_v1,jobs_heavy");
    vi.stubEnv("AUTH_PEPPER", pepper);
    vi.stubEnv("APP_ORIGIN", "https://kniga-launch-test.example");
    const res = await GET(new Request("http://localhost/api/health"));
    const text = await res.text();
    const body = JSON.parse(text) as { launch: { ready: boolean; summary: string; missing: string[]; flags: Record<string, unknown> } };
    expect(Object.keys(body.launch.flags).sort()).toEqual(["accounts_v1", "jobs_heavy"]);
    expect(body.launch.ready).toBe(false);
    expect(body.launch.missing).toContain("jobs_heavy: флаг jobs_v2");
    expect(body.launch.summary).toMatch(/^готов к запуску: нет, не хватает: /);
    expect(text).not.toContain(pepper);
  });
});
