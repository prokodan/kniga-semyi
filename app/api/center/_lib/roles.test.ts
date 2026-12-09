// А1е: роли «центр» и «оператор» разведены. Cookie центра не открывает /admin; ADMIN_PIN не открывает кабинет центра
// (вход центра — только CENTER_PIN); cookie админки не проходит проверку центра — даже если PIN совпадают.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const started = vi.hoisted(() => ({ n: 0 }));
vi.mock("./session", () => ({
  startCenterSession: async () => {
    started.n += 1;
  },
  isCenter: async () => false,
  isCenterConfigured: () => Boolean(process.env.CENTER_PIN),
}));
import { makeSessionToken, verifySessionToken } from "@/app/admin/ai/_lib/pin";
import { CENTER_SESSION_HOURS } from "@/lib/privacy/config";
import { POST as login } from "../login/route";
import { makeCenterToken, verifyCenterToken } from "./pin";

const now = new Date("2026-12-09T10:00:00Z");

describe("А1е: cookie центра и cookie админки не взаимозаменяемы", () => {
  it("cookie центра — по CENTER_PIN, срок CENTER_SESSION_HOURS", () => {
    const t = makeCenterToken("1111", now);
    expect(verifyCenterToken("1111", t, now)).toBe(true);
    expect(verifyCenterToken("2222", t, now)).toBe(false);
    expect(verifyCenterToken("1111", t, new Date(now.getTime() + CENTER_SESSION_HOURS * 3_600_000 + 1))).toBe(false);
  });

  it("cookie центра не открывает /admin — даже при одинаковых PIN", () => {
    for (const pin of ["1111", "same-pin"]) expect(verifySessionToken(pin, makeCenterToken(pin, now), now)).toBe(false);
  });

  it("cookie админки не открывает кабинет центра — даже при одинаковых PIN", () => {
    for (const pin of ["1111", "same-pin"]) expect(verifyCenterToken(pin, makeSessionToken(pin, now), now)).toBe(false);
  });
});

describe("А1е: POST /api/center/login — только CENTER_PIN", () => {
  const req = (pin: string) => new Request("http://x/api/center/login", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 200)}` }, body: JSON.stringify({ pin }) });

  beforeEach(() => {
    started.n = 0;
    vi.stubEnv("ADMIN_PIN", "246810");
    vi.stubEnv("CENTER_PIN", "97531");
  });

  it("CENTER_PIN — вход, cookie центра", async () => {
    const res = await login(req("97531"));
    expect(res.status).toBe(200);
    expect(started.n).toBe(1);
  });

  it("ADMIN_PIN кабинет центра не открывает", async () => {
    const res = await login(req("246810"));
    expect(res.status).toBe(401);
    expect(started.n).toBe(0);
  });

  it("CENTER_PIN не задан — кабинет выключен, ADMIN_PIN не подменяет", async () => {
    vi.stubEnv("CENTER_PIN", "");
    const res = await login(req("246810"));
    expect(res.status).toBe(503);
    expect(((await res.json()) as { message: string }).message).toContain("CENTER_PIN");
    expect(started.n).toBe(0);
  });
});
