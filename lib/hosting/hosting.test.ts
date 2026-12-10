import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { appEnv, appEnvRaw, commit, exportMaxBytes, geoCountry, geoCountryHeaders, heavyStepBudgetMs, isVercel, region, siteUrl, tickBudgetMs, VERCEL_EXPORT_MAX_BYTES, VERCEL_STEP_BUDGET_MS, VERCEL_TICK_BUDGET_MS, ZIP_MAX_BYTES } from "./index";

const h = (o: Record<string, string>) => ({ get: (n: string) => o[n.toLowerCase()] ?? null });

describe("lib/hosting: окружение", () => {
  it("Vercel: VERCEL_ENV как раньше; ничего не задано — development", () => {
    expect(appEnv({ VERCEL_ENV: "production" })).toBe("production");
    expect(appEnv({ VERCEL_ENV: "Preview" })).toBe("preview");
    expect(appEnv({ VERCEL_ENV: "development" })).toBe("development");
    expect(appEnv({})).toBe("development");
    expect(appEnvRaw({})).toBeUndefined();
    expect(appEnvRaw({ VERCEL_ENV: "preview" })).toBe("preview");
  });
  it("контейнер: APP_ENV сильнее VERCEL_ENV; чужое значение — development", () => {
    expect(appEnv({ APP_ENV: "production" })).toBe("production");
    expect(appEnv({ APP_ENV: "preview", VERCEL_ENV: "production" })).toBe("preview");
    expect(appEnv({ APP_ENV: "staging" })).toBe("development");
    expect(appEnv({ APP_ENV: "  " , VERCEL_ENV: "production" })).toBe("production");
  });
  it("isVercel — только по VERCEL", () => {
    expect(isVercel({ VERCEL: "1" })).toBe(true);
    expect(isVercel({ APP_ENV: "production" })).toBe(false);
  });
});

describe("lib/hosting: адрес, коммит, регион", () => {
  it("прод и локально — PROD_URL; превью Vercel — адрес превью (#211)", () => {
    expect(siteUrl({ PROD_URL: "https://prod.example" })).toBe("https://prod.example");
    expect(siteUrl({})).toBeUndefined();
    const pv = { VERCEL_ENV: "preview", PROD_URL: "https://prod.example", VERCEL_URL: "x-1.vercel.app" };
    expect(siteUrl(pv)).toBe("https://x-1.vercel.app");
    expect(siteUrl({ ...pv, VERCEL_BRANCH_URL: "https://b.vercel.app" })).toBe("https://b.vercel.app");
    expect(siteUrl({ VERCEL_ENV: "production", VERCEL_URL: "x.vercel.app", PROD_URL: "https://prod.example" })).toBe("https://prod.example");
  });
  it("APP_ORIGIN — явный адрес контейнера, сильнее остального", () => {
    expect(siteUrl({ APP_ORIGIN: "https://kz.example", PROD_URL: "https://prod.example" })).toBe("https://kz.example");
    expect(siteUrl({ APP_ENV: "preview", PROD_URL: "https://prod.example" })).toBe("https://prod.example");
  });
  it("commit: 7 знаков, APP_COMMIT → VERCEL_GIT_COMMIT_SHA → local", () => {
    expect(commit({})).toBe("local");
    expect(commit({ VERCEL_GIT_COMMIT_SHA: "0123456789abcdef" })).toBe("0123456");
    expect(commit({ APP_COMMIT: "abcdef1234", VERCEL_GIT_COMMIT_SHA: "0123456789" })).toBe("abcdef1");
  });
  it("region: REGION → VERCEL_REGION → local", () => {
    expect(region({})).toBe("local");
    expect(region({ VERCEL_REGION: "fra1" })).toBe("fra1");
    expect(region({ REGION: "kz1", VERCEL_REGION: "fra1" })).toBe("kz1");
  });
});

describe("lib/hosting: geoCountry", () => {
  it("x-vercel-ip-country как раньше", () => {
    expect(geoCountry(h({ "x-vercel-ip-country": "kz" }), {})).toBe("KZ");
  });
  it("запасные заголовки балансировщика и свой через GEO_COUNTRY_HEADER", () => {
    expect(geoCountry(h({ "cf-ipcountry": "RU" }), {})).toBe("RU");
    expect(geoCountry(h({ "x-country-code": "UZ" }), {})).toBe("UZ");
    expect(geoCountry(h({ "x-lb-country": "KG", "x-vercel-ip-country": "RU" }), { GEO_COUNTRY_HEADER: "X-LB-Country" })).toBe("KG");
    expect(geoCountryHeaders({ GEO_COUNTRY_HEADER: "x-vercel-ip-country" })[0]).toBe("x-vercel-ip-country");
  });
  it("нет заголовка, мусор, XX/T1 — null", () => {
    expect(geoCountry(h({}), {})).toBeNull();
    expect(geoCountry(h({ "x-vercel-ip-country": "KAZ" }), {})).toBeNull();
    expect(geoCountry(h({ "cf-ipcountry": "XX" }), {})).toBeNull();
    expect(geoCountry(h({ "cf-ipcountry": "T1" }), {})).toBeNull();
    expect(geoCountry(h({ "x-vercel-ip-country": "1" , "cf-ipcountry": "de" }), {})).toBe("DE");
  });
});

// Сторож А2а: чтения VERCEL_* и x-vercel-* — только в lib/hosting (и в служебных местах Vercel из списка ниже).
describe("сторож: Vercel-специфика только за портом", () => {
  const root = join(__dirname, "..", "..");
  const allowed = new Set(
    [
      "lib/hosting/index.ts",
      "lib/hosting/hosting.test.ts",
      "scripts/vercel-ignore.mjs", // Ignored Build Step самого Vercel (vercel.json) — по определению Vercel-специфичен
      "scripts/vercel-ignore.test.ts",
    ].map((p) => p.split("/").join(sep)),
  );
  function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
      if (["node_modules", ".next", ".git", "test-results", "playwright-report"].includes(name)) continue;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p, out);
      else if (/\.(ts|tsx|mjs|js)$/.test(name)) out.push(p);
    }
    return out;
  }
  it("process.env.VERCEL_* и заголовок x-vercel-* не читаются вне lib/hosting", () => {
    const bad: string[] = [];
    for (const dir of ["app", "lib", "components", "scripts"]) {
      for (const f of walk(join(root, dir))) {
        const rel = relative(root, f);
        if (allowed.has(rel) || /\.test\.tsx?$/.test(rel)) continue;
        const src = readFileSync(f, "utf8");
        // только код: строки-комментарии пропускаем
        const code = src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
        if (/(process\.env|env)\.VERCEL_|["'`]VERCEL_[A-Z_]+["'`]|["'`]x-vercel-/i.test(code)) bad.push(rel);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("lib/hosting: бюджеты тяжёлых заданий (А2д, jobs_heavy)", () => {
  it("по умолчанию — как на Vercel: шаг 50 с, тик 52 с, архив 400 МБ", () => {
    expect(heavyStepBudgetMs({})).toBe(VERCEL_STEP_BUDGET_MS);
    expect(tickBudgetMs({})).toBe(VERCEL_TICK_BUDGET_MS);
    expect(exportMaxBytes({})).toBe(VERCEL_EXPORT_MAX_BYTES);
    expect(VERCEL_STEP_BUDGET_MS).toBeLessThanOrEqual(VERCEL_TICK_BUDGET_MS);
  });
  it("Vercel: переменную контейнера не читаем — функцию всё равно убьют на 60 с", () => {
    expect(heavyStepBudgetMs({ VERCEL: "1", JOBS_STEP_BUDGET_MS: "600000" })).toBe(VERCEL_STEP_BUDGET_MS);
    expect(tickBudgetMs({ VERCEL: "1", JOBS_STEP_BUDGET_MS: "600000" })).toBe(VERCEL_TICK_BUDGET_MS);
  });
  it("контейнер: JOBS_STEP_BUDGET_MS поднимает шаг и тик; мусор и «слишком мало» — как на Vercel", () => {
    expect(heavyStepBudgetMs({ JOBS_STEP_BUDGET_MS: "600000" })).toBe(600_000);
    expect(tickBudgetMs({ JOBS_STEP_BUDGET_MS: "600000" })).toBe(602_000);
    for (const bad of ["abc", "-5", "0", "5000", "1.5", "", "  "]) expect(heavyStepBudgetMs({ JOBS_STEP_BUDGET_MS: bad })).toBe(VERCEL_STEP_BUDGET_MS);
    expect(heavyStepBudgetMs({ JOBS_STEP_BUDGET_MS: "999999999999" })).toBe(24 * 3600_000);
  });
  it("предел архива: бюджет шага поднят — до 3,5 ГБ; EXPORT_MAX_BYTES — явно, в границах 1 МБ … 3,5 ГБ", () => {
    expect(exportMaxBytes({ JOBS_STEP_BUDGET_MS: "600000" })).toBe(ZIP_MAX_BYTES);
    expect(exportMaxBytes({ EXPORT_MAX_BYTES: "104857600" })).toBe(104857600);
    expect(exportMaxBytes({ EXPORT_MAX_BYTES: "10" })).toBe(1024 * 1024);
    expect(exportMaxBytes({ EXPORT_MAX_BYTES: "9999999999999" })).toBe(ZIP_MAX_BYTES);
    expect(exportMaxBytes({ EXPORT_MAX_BYTES: "oops" })).toBe(VERCEL_EXPORT_MAX_BYTES);
  });
});
