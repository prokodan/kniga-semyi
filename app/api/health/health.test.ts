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
