import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { appEnv, appEnvRaw, canonicalHostRedirects, commit, exportMaxBytes, geoCountry, geoCountryHeaders, heavyStepBudgetMs, isVercel, region, parseOrigin, selfRequestHeaders, siteUrl, siteUrlSource, tickBudgetMs, VERCEL_EXPORT_MAX_BYTES, VERCEL_STEP_BUDGET_MS, VERCEL_TICK_BUDGET_MS, ZIP_MAX_BYTES } from "./index";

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
  it("#1796 собранный контейнер: непонятное или пустое APP_ENV — production, а не «всё открыто»", () => {
    for (const bad of [undefined, "", "  ", "prod", "staging", "Продакшен"]) {
      const src = { APP_CONTAINER: "1", APP_ENV: bad };
      expect(appEnv(src), String(bad)).toBe("production");
      expect(appEnvRaw(src), String(bad)).toBe("production");
    }
    expect(appEnv({ APP_CONTAINER: "1", APP_ENV: "Preview" })).toBe("preview");
    expect(appEnv({ APP_CONTAINER: "1", APP_ENV: "development" })).toBe("development"); // явно — можно
    expect(appEnv({ APP_ENV: "prod" })).toBe("development"); // локально и в CI — как было
    // метка стоит в обоих собираемых слоях образа: страницы, собранные заранее, тоже закрыты
    const steps = readFileSync(join(process.cwd(), "Dockerfile"), "utf8").split("\n").filter((l) => !l.startsWith("#"));
    expect(steps.filter((l) => l.includes("APP_CONTAINER=1"))).toHaveLength(2);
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

describe("lib/hosting: единый адрес сайта APP_ORIGIN (Л1)", () => {
  const prod = { VERCEL: "1", VERCEL_ENV: "production", VERCEL_URL: "kniga-x1.vercel.app", PROD_URL: "https://kniga-semyi.vercel.app/" };
  it("прод на домене: APP_ORIGIN сильнее PROD_URL; «/» и путь срезаются; без APP_ORIGIN — PROD_URL как раньше", () => {
    expect(siteUrl({ ...prod, APP_ORIGIN: "https://kniga.example.com/" })).toBe("https://kniga.example.com");
    expect(siteUrl({ ...prod, APP_ORIGIN: "https://kniga.example.com/x?y=1" })).toBe("https://kniga.example.com");
    expect(siteUrlSource({ ...prod, APP_ORIGIN: "https://kniga.example.com" })).toBe("APP_ORIGIN");
    expect(siteUrl(prod)).toBe("https://kniga-semyi.vercel.app");
    expect(siteUrlSource(prod)).toBe("PROD_URL");
    expect(siteUrlSource({})).toBeNull();
  });
  it("кривой APP_ORIGIN не ломает адрес: http не-localhost, не URL, с логином — пропускается", () => {
    for (const bad of ["kniga.example.com", "http://kniga.example.com", "https://u:p@kniga.example.com", "  "]) {
      expect(siteUrl({ ...prod, APP_ORIGIN: bad }), bad).toBe("https://kniga-semyi.vercel.app");
    }
    expect(parseOrigin("http://localhost:3000/")).toBe("http://localhost:3000");
  });
  it("превью Vercel — всегда адрес превью, даже если APP_ORIGIN задан и для Preview", () => {
    const pv = { VERCEL: "1", VERCEL_ENV: "preview", VERCEL_BRANCH_URL: "kniga-git-x.vercel.app", APP_ORIGIN: "https://kniga.example.com", PROD_URL: "https://kniga.example.com" };
    expect(siteUrl(pv)).toBe("https://kniga-git-x.vercel.app");
    expect(siteUrlSource(pv)).toBe("preview");
  });
});

describe("lib/hosting: редирект *.vercel.app → домен (Л1)", () => {
  const prod = { VERCEL: "1", VERCEL_ENV: "production" };
  it("только Production и только с APP_ORIGIN; превью, локально и без переменной — ничего", () => {
    expect(canonicalHostRedirects(prod)).toEqual([]);
    expect(canonicalHostRedirects({ ...prod, VERCEL_ENV: "preview", APP_ORIGIN: "https://kniga.example.com" })).toEqual([]);
    expect(canonicalHostRedirects({ APP_ORIGIN: "https://kniga.example.com" })).toEqual([]);
    expect(canonicalHostRedirects({ ...prod, APP_ORIGIN: "https://kniga-semyi.vercel.app" })).toEqual([]);
    expect(canonicalHostRedirects({ ...prod, APP_ORIGIN: "не адрес" })).toEqual([]);
  });
  it("Production + домен: страницы с *.vercel.app → домен, /api и /_next не трогаем, временный", () => {
    const [r, ...rest] = canonicalHostRedirects({ ...prod, APP_ORIGIN: "https://kniga.example.com/" });
    expect(rest).toEqual([]);
    expect(r).toMatchObject({ destination: "https://kniga.example.com/:path", permanent: false });
    const host = new RegExp(`^${r!.has[0]!.value}$`);
    expect(host.test("kniga-semyi.vercel.app")).toBe(true);
    expect(host.test("kniga-semyi-abc123-team.vercel.app")).toBe(true);
    expect(host.test("kniga.example.com")).toBe(false);
    expect(host.test("www.kniga.example.com")).toBe(false);
    // путь — по правилам path-to-regexp Next: «/:path(регэксп)»
    const path = new RegExp(`^/${r!.source.slice("/:path".length)}$`);
    for (const p of ["/", "/pricing", "/f/abc", "/listen/x"]) expect(path.test(p), p).toBe(true);
    for (const p of ["/api/health", "/api/cron/tick", "/_next/static/a.js"]) expect(path.test(p), p).toBe(false);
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

describe("selfRequestHeaders (#1577)", () => {
  it("обход защиты превью — только если Vercel выдал переменную", () => {
    expect(selfRequestHeaders({ VERCEL_AUTOMATION_BYPASS_SECRET: "abc" })).toEqual({ "x-vercel-protection-bypass": "abc" });
    expect(selfRequestHeaders({ VERCEL_AUTOMATION_BYPASS_SECRET: "  " })).toEqual({});
    expect(selfRequestHeaders({})).toEqual({});
  });
});
