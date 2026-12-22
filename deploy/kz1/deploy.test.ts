// С2: файлы развёртывания kz1 — то, что проверяется без облака и докера: настройки из Lockbox, бакеты, секретов нет.
// Настоящий запуск (Postgres 17, S3, контейнеры) — workflow kz1.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ADAPTER_ENV, isPlainRegion, regionInfo } from "@/lib/regions/registry";

const DIR = join(process.cwd(), "deploy/kz1");
const read = (p: string) => readFileSync(join(DIR, p), "utf8");

const FULL: Record<string, string> = {
  APP_ORIGIN: "https://kz.example.kz",
  DATABASE_URL: "postgres://u:p$x@h:6432/d?sslmode=require",
  S3_ACCESS_KEY_ID: "id",
  S3_SECRET_ACCESS_KEY: "secret",
  S3_BUCKET_PREFIX: "k-",
  CRON_SECRET: "c",
  TOKEN_PEPPER: "t",
  AUTH_PEPPER: "a",
  ACCOUNT_KEY: "k",
  LISTEN_SECRET: "l",
  ADMIN_PIN: "1",
  BACKUP_CERT: "-----BEGIN CERTIFICATE-----\nабв\n-----END CERTIFICATE-----\n",
};

/** Прогнать env-from-lockbox.py на ответе Lockbox; результат — разобранный файл окружения. */
function lockbox(values: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "kz1-"));
  writeFileSync(join(dir, "p.json"), JSON.stringify({ entries: Object.entries(values).map(([key, textValue]) => ({ key, textValue })) }));
  const r = spawnSync("python3", ["-I", join(DIR, "host/env-from-lockbox.py"), join(dir, "p.json"), join(dir, "out")], { encoding: "utf8" });
  const env: Record<string, string> = {};
  if (r.status === 0) {
    for (const line of readFileSync(join(dir, "out"), "utf8").trim().split("\n")) {
      const m = /^([A-Z0-9_]+)='(.*)'$/.exec(line);
      expect(m, line.split("=")[0]).not.toBeNull();
      env[m![1]!] = m![2]!;
    }
  }
  return { code: r.status, out: r.stdout + r.stderr, env };
}

describe("настройки kz1 из Lockbox", () => {
  it("полный набор: регион kz1 настроен и без приставки, и с KZ1_; ИИ по умолчанию mock", () => {
    const { code, env } = lockbox(FULL);
    expect(code).toBe(0);
    expect(env).toMatchObject({ DATA_REGION: "kz1", REGION: "kz1", APP_ENV: "production", AI_MODE: "mock", STORAGE_DRIVER: "s3", DATABASE_URL: FULL.DATABASE_URL, KZ1_DATABASE_URL: FULL.DATABASE_URL, KZ1_ACCOUNT_KEY: "k" });
    expect(isPlainRegion(regionInfo("kz1")!, env)).toBe(true);
    expect(env.KZ1_AI_CROSS_BORDER).toBeUndefined(); // зарубежный ИИ сам не открывается
    expect(env.BACKUP_CERT).toContain("\\nабв\\n"); // многострочное значение — одной строкой
  });

  it("каждая переменная адаптеров региона, заданная в Lockbox, доходит и с приставкой", () => {
    const keys = Object.values(ADAPTER_ENV).flatMap((a) => a.keys).filter((k) => !k.startsWith("SUPABASE_") && k !== "APP_ORIGIN");
    const { env } = lockbox({ ...Object.fromEntries(keys.map((k) => [k, "v"])), ...FULL });
    for (const k of keys) expect(env[`KZ1_${k}`], k).toBe(env[k]);
  });

  it("чего-то нет или значение сломает файл — отказ с именами, без значений", () => {
    const rest = Object.fromEntries(Object.entries(FULL).filter(([k]) => k !== "LISTEN_SECRET"));
    const r = lockbox({ ...rest, CRON_SECRET: "сек'рет", APP_ORIGIN: "https://x.kz/" });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/LISTEN_SECRET: не задано/);
    expect(r.out).toMatch(/CRON_SECRET: в значении есть апостроф/);
    expect(r.out).toMatch(/APP_ORIGIN: нужен адрес/);
    expect(r.out).not.toContain("рет ");
    expect(r.out).not.toContain("p$x");
  });

  it("пример kz1.env.example называет все обязательные значения", () => {
    const required = /REQUIRED = \[([\s\S]*?)\]/.exec(read("host/env-from-lockbox.py"))![1]!.match(/[A-Z0-9_]+/g)!;
    for (const k of required) expect(read("kz1.env.example"), k).toMatch(new RegExp(`^${k}=`, "m"));
  });
});

describe("файлы kz1", () => {
  it("бакеты сценария — те же, что в lib/db (BUCKETS), и ещё backups", () => {
    const own = /export const BUCKETS = \{([\s\S]*?)\} as const/.exec(readFileSync(join(process.cwd(), "lib/db/index.ts"), "utf8"))![1]!;
    const names = [...own.matchAll(/: "([a-z-]+)"/g)].map((m) => m[1]!);
    const script = /for b in ([a-z -]+); do/.exec(read("ops/buckets.sh"))![1]!.split(" ");
    expect(script.sort()).toEqual([...names, "backups"].sort());
  });

  it("сценарии исполняемые: права едут в образ и на машину как есть", () => {
    const scripts = ["host/kz1-update.sh", ...readdirSync(join(DIR, "ops")).filter((f) => f.endsWith(".sh")).map((f) => `ops/${f}`)];
    expect(scripts.length).toBeGreaterThan(5);
    for (const f of scripts) expect(statSync(join(DIR, f)).mode & 0o111, f).not.toBe(0);
  });

  it("секретов в файлах нет: закрытых ключей, строк подключения с паролем", () => {
    const files = readdirSync(DIR, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && !f.name.endsWith(".test.ts"));
    expect(files.length).toBeGreaterThan(10);
    for (const f of files) {
      const text = readFileSync(join(f.parentPath, f.name), "utf8");
      expect(text, f.name).not.toMatch(/PRIVATE KEY-----|AQVN[\w-]{20}|YCAJ[\w-]{15}/);
    }
  });
});
