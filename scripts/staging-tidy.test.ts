// [Р-Ф1] Уборка staging по расписанию: семьи только с меткой и по возрасту, прод закрыт, тревога от 800 МБ.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PROD_DEMO_IDS } from "../lib/demo";
import { isFlagName } from "../lib/flags/registry";
import { KEEP_DAYS, MAX_PER_RUN, planFamilies, planMark, TEST_FAMILY_LAB, type TidyFamily } from "./staging-tidy.plan";
import { storageAlert } from "./storage-alert.mjs";
import { assertStagingDb, dbRef } from "./voice-prune.plan";

const NOW = Date.parse("2026-12-25T06:00:00Z");
const DAY = 86_400_000;
let n = 0;
const fam = (days: number, labs: string[] | null, p: Partial<TidyFamily> = {}): TidyFamily => ({
  id: `${(++n).toString(16).padStart(8, "0")}-0000-4000-8000-000000000000`,
  is_demo: false,
  created_at: new Date(NOW - days * DAY).toISOString(),
  labs,
  ...p,
});

describe("[Р-Ф1] тестовые семьи staging", () => {
  it("удаляется только помеченная и старше семи дней", () => {
    const old = fam(KEEP_DAYS + 1, ["audiobook_v1", TEST_FAMILY_LAB]);
    const plan = planFamilies([old, fam(KEEP_DAYS - 1, [TEST_FAMILY_LAB]), fam(90, []), fam(90, null), fam(90, ["audiobook_v1"]), fam(90, [`!${TEST_FAMILY_LAB}`])], NOW);
    expect(plan).toEqual({ remove: [old.id], young: 1, left: 0, unmarked: 4 });
  });

  it("демо и защищённые — никогда, даже с меткой; дата не читается — не удаляем", () => {
    const rows = [fam(90, [TEST_FAMILY_LAB], { is_demo: true }), fam(90, [TEST_FAMILY_LAB], { id: PROD_DEMO_IDS[0]! }), fam(0, [TEST_FAMILY_LAB], { created_at: "когда-то" })];
    expect(planFamilies(rows, NOW).remove).toEqual([]);
  });

  it("за запуск — не больше предела, сначала старые", () => {
    const rows = Array.from({ length: MAX_PER_RUN + 3 }, (_, i) => fam(10 + i, [TEST_FAMILY_LAB]));
    const plan = planFamilies(rows, NOW);
    expect([plan.remove.length, plan.left, plan.remove[0]]).toEqual([MAX_PER_RUN, 3, rows.at(-1)!.id]);
  });

  it("пометить можно одну свежую книгу по номеру; старую, демо и неоднозначную — нет", () => {
    const fresh = fam(0.1, ["audiobook_v1"]);
    const old = fam(3, []);
    const demo = fam(0.1, [], { is_demo: true });
    const twin = [fam(0.1, [], { id: "abcdef12-1" }), fam(0.1, [], { id: "abcdef12-2" })];
    const done = fam(5, [TEST_FAMILY_LAB]);
    const r = planMark([fresh.id.slice(0, 8), old.id.slice(0, 8), demo.id.slice(0, 8), "abcdef12", "abc", "ffffffff", done.id.slice(0, 8)], [fresh, old, demo, ...twin, done], NOW);
    expect(r.mark).toEqual([{ id: fresh.id, labs: ["audiobook_v1", TEST_FAMILY_LAB] }]);
    expect(r.refused.map((x) => x.prefix)).toEqual([old.id.slice(0, 8), demo.id.slice(0, 8), "abcdef12", "abc", "ffffffff"]);
  });

  it("метка — не флаг: поведение книги не меняет", () => {
    expect(isFlagName(TEST_FAMILY_LAB)).toBe(false);
  });

  it("осмотр передаёт в уборку только номера книг живого прогона", () => {
    const yml = readFileSync(".github/workflows/osmotr.yml", "utf8");
    const step = yml.split("      - name: Книги прогона — в уборку\n")[1]!.split(/\n {6}(?=- |#)/)[0]!;
    expect(step).toContain("env.OSM_PLACE == 'staging-live'");
    const run = step.split("run: |\n")[1]!.replace(/^ {10}/gm, "");
    const dir = mkdtempSync(path.join(tmpdir(), "osmotr-"));
    const report = (name: string, row: unknown) => {
      mkdirSync(path.join(dir, name), { recursive: true });
      writeFileSync(path.join(dir, name, "steps.json"), JSON.stringify(row));
    };
    mkdirSync(path.join(dir, "snimki"));
    writeFileSync(path.join(dir, "gh"), '#!/bin/sh\necho "$@" > gh.log\n', { mode: 0o755 });
    const go = () => spawnSync("bash", ["-e", "-c", run], { cwd: dir, encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, GITHUB_REPOSITORY: "o/r" } });
    report("chasti/osmotr-iphone-1/b", { place: "mock", books: ["11111111"] });
    report("chasti/osmotr-iphone-1/c", { place: "staging-live", books: ["номер не нашёлся", "$(id)", null] });
    expect(go()).toMatchObject({ status: 0, stdout: "новых книг нет\n" });
    expect(existsSync(path.join(dir, "gh.log"))).toBe(false);
    report("chasti/osmotr-iphone-1/a", { place: "staging-live", books: ["2a1b2c3d", "0a1b2c3d", "0a1b2c3d"] });
    expect(go().status).toBe(0);
    expect(readFileSync(path.join(dir, "gh.log"), "utf8")).toBe("api -X POST repos/o/r/actions/workflows/staging-tidy.yml/dispatches -f ref=main -f inputs[mark]=0a1b2c3d,2a1b2c3d\n");
    rmSync(dir, { recursive: true });
  });
});

describe("[Р-Ф1] прод закрыт для уборки", () => {
  const A = "abcdefghijklmnopqrst";
  it("имя проекта из строки подключения", () => {
    expect(dbRef(`postgresql://postgres:p@db.${A}.supabase.co:5432/postgres`)).toBe(A);
    expect(dbRef(`postgres://postgres.${A}:p%40x@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`)).toBe(A);
    for (const bad of [`postgres://postgres.${A}:p@evil.example.com/postgres`, "https://x", "", null]) expect(dbRef(bad)).toBeNull();
  });
  it("чужая база — отказ", () => {
    for (const url of [`postgresql://postgres:p@db.${A}.supabase.co:5432/postgres`, "", undefined]) expect(() => assertStagingDb(url)).toThrow("не staging");
  });
  it("скрипты с целью prod или с чужим адресом выходят с ошибкой до запросов", () => {
    const url = (r: string) => `https://${r}.supabase.co`;
    const env = { ...process.env, STG_SB_KEY: "k", STG_SB_URL: url(A), PROD_SB_URL: url("t".repeat(20)), TIDY_APPLY: "1", PRUNE_APPLY: "1", PRUNE_AUTO: "1", GITHUB_STEP_SUMMARY: "" };
    for (const [target, why] of [["prod", "только на staging"], ["staging", "не база staging"]] as const)
      for (const script of ["scripts/staging-tidy.ts", "scripts/voice-prune.ts"]) {
        const r = spawnSync("npx", ["tsx", script], { env: { ...env, TIDY_TARGET: target, PRUNE_TARGET: target }, encoding: "utf8" });
        expect([script, target, r.status, r.stderr.includes(why)]).toEqual([script, target, 1, true]);
      }
  }, 60_000);
  it("workflow: уборке не дают ни ключ, ни подключение прода; прод только считает байты", () => {
    const yml = readFileSync(".github/workflows/staging-tidy.yml", "utf8");
    const jobs = Object.fromEntries(yml.split("\njobs:\n")[1]!.split(/\n {2}(?=[a-z_]+:\n)/).map((j) => [/^\s*([a-z_]+):/.exec(j)![1], j]));
    expect(jobs.tidy).toContain("TIDY_TARGET: staging");
    expect(jobs.tidy).not.toMatch(/secrets\.(SUPABASE_SERVICE_ROLE_KEY|SUPABASE_DB_URL)/);
    expect(jobs.size_staging).not.toMatch(/secrets\.SUPABASE_DB_URL/);
    expect(jobs.size_prod).not.toMatch(/STAGING_/);
    expect(jobs.size_prod).toContain("begin read only");
    expect(jobs.alert).not.toMatch(/SUPABASE/);
    expect(yml.match(/- cron:/g)).toHaveLength(1);
  });
});

describe("[Р-Ф1] тревога по объёму", () => {
  const MB = 1048576;
  it("ровно 800 — тихо, больше — числа без ссылок", () => {
    expect(storageAlert({ prod: 100 * MB, staging: 700 * MB })).toMatchObject({ alert: false, text: "" });
    const r = storageAlert({ prod: String(150 * MB), staging: String(700 * MB) });
    expect(r.alert).toBe(true);
    expect(r.text).toBe("💾 Файлы прода и staging вместе: 850 МБ (прод 150, staging 700), порог 800 МБ. Бесплатный предел 1024 МБ.");
  });
  it("не посчитали или уборка упала — тоже сообщение, а не тишина", () => {
    expect(storageAlert({ prod: "", staging: "5" }).text).toContain("не посчитан: прод");
    expect(storageAlert({ prod: "1", staging: "1", tidy: "failure" })).toMatchObject({ alert: true, text: "⚠️ Уборка staging не прошла." });
    expect(storageAlert({ prod: "1", staging: "1", tidy: "skipped" }).alert).toBe(false);
  });
});
