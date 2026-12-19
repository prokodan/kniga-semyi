// А2б: ручка тика и молчание старых ручек pg_cron при флаге jobs_v2. Базы в тесте нет: ручки, которые молчат, до неё
// не доходят; ручки, которые работают, упираются в «Supabase не настроен» (503) — так видно, что они пошли работать.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { POST as alerts } from "../alerts/route";
import { POST as assemble } from "../assemble/route";
import { POST as digest } from "../digest/route";
import { POST as kick } from "../kick/route";
import { POST as quality } from "../quality-digest/route";
import { POST as tale } from "../tale/route";
import { POST as weekly } from "../weekly/route";
import { POST as tick } from "./route";

type Handler = (req: Request) => Promise<Response>;
const call = (h: Handler, p: string, secret = "s3cret") =>
  h(new Request(`https://site.test/api/cron/${p}`, { method: "POST", headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" }, body: "{}" }));

function env(o: { flags: string; bot?: boolean; vercelEnv?: string }) {
  vi.stubEnv("CRON_SECRET", "s3cret");
  vi.stubEnv("VERCEL_ENV", o.vercelEnv ?? "production");
  vi.stubEnv("FLAGS_ON", o.flags);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
  vi.stubEnv("TELEGRAM_BOT_TOKEN", o.bot ? "123:abc" : "");
}

afterEach(() => vi.unstubAllEnvs());

const LEGACY: [string, Handler, string][] = [
  ["kick", kick, "kick"],
  ["digest", digest, "digest"],
  ["weekly", weekly, "weekly"],
  ["quality-digest", quality, "quality-digest"],
  ["alerts", alerts, "alerts"],
  ["assemble (таймер, без тела)", assemble, "assemble"],
  ["tale (таймер, без тела)", tale, "tale"],
];

describe("/api/cron/tick", () => {
  it("без секрета — 401; флаг jobs_v2 выключен (Production) — 200 и ничего", async () => {
    env({ flags: "" });
    expect((await call(tick, "tick", "wrong")).status).toBe(401);
    const res = await call(tick, "tick");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, skipped: "flag jobs_v2 off" });
  });

  it("флаг включён — тик идёт работать (без базы — 503, а не тишина)", async () => {
    env({ flags: "jobs_v2" });
    const res = await call(tick, "tick");
    expect(res.status).toBe(503);
  });
});

describe.each(LEGACY)("старая ручка %s", (_name, h, p) => {
  it("jobs_v2 включён — 200 и ничего (работу делает очередь, двойного выполнения нет)", async () => {
    env({ flags: "jobs_v2,bot_v2,quality_loop" });
    const res = await call(h, p);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, skipped: "jobs_v2: фон ведёт очередь (/api/cron/tick)" });
  });

  it("jobs_v2 выключен — ручка работает как раньше (не молчит)", async () => {
    env({ flags: "bot_v2,quality_loop" });
    const res = await call(h, p);
    const body = (await res.json().catch(() => ({}))) as { skipped?: string };
    expect(body.skipped ?? "").not.toMatch(/jobs_v2/);
  });
});

describe("#1577: kick на превью (staging) — сам тик очереди", () => {
  it("jobs_v2 включён, превью — kick идёт работать тиком (без базы — 503, а не тишина)", async () => {
    env({ flags: "jobs_v2", vercelEnv: "preview" });
    const res = await call(kick, "kick");
    expect(res.status).toBe(503);
  });

  it("прод — kick молчит, как раньше", async () => {
    env({ flags: "jobs_v2", vercelEnv: "production" });
    expect(await (await call(kick, "kick")).json()).toEqual({ ok: true, skipped: "jobs_v2: фон ведёт очередь (/api/cron/tick)" });
  });
});
