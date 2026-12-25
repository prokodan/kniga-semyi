// Р0 (#1760): сторож пропусков e2e (e2e/skip-guard.ts) — молча пропущенный тест роняет CI, а разрешение на пропуск действует,
// только если тест идёт в другом проекте.
import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FullConfig, FullResult, Suite } from "@playwright/test/reporter";
import SkipGuard, { ALLOWED_SKIPS, skipProblems, type AllowedSkip, type GuardedTest } from "../e2e/skip-guard";
import config from "../playwright.config";

const re = (v: unknown): RegExp[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]) as RegExp[];
/** Берёт ли проект Playwright этот файл (testMatch / testIgnore из настоящего конфига). */
function takes(project: string, file: string): boolean {
  const p = config.projects!.find((x) => x.name === project);
  const path = `/repo/e2e/${file}`;
  return Boolean(p) && re(p!.testMatch).some((r) => r.test(path)) && !re(p!.testIgnore).some((r) => r.test(path));
}

const allow: AllowedSkip[] = [{ project: "pixel", file: "a.spec.ts", title: /^снимки/, runsIn: "iphone", why: "один раз" }];
const t = (over: Partial<GuardedTest> = {}): GuardedTest => ({ project: "pixel", file: "a.spec.ts", title: "снимки хаба", skipped: true, ...over });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("сторож пропусков e2e", () => {
  it("пропуск из списка — можно; тот же тест в другом проекте, другой файл или название — нет", () => {
    expect(skipProblems([t()], allow)).toEqual([]);
    expect(skipProblems([t(), t({ project: "iphone-voice", reason: "проверка для iPhone" })], allow)).toEqual(["пропущен [iphone-voice] a.spec.ts › снимки хаба — «проверка для iPhone»"]);
    expect(skipProblems([t(), t({ file: "b.spec.ts" })], allow)).toHaveLength(1);
    expect(skipProblems([t(), t({ title: "новый тест" })], allow)).toHaveLength(1);
  });

  it("лишнее разрешение — ошибка: тест снова идёт или его больше нет; проект не выбран — не проверяем", () => {
    expect(skipProblems([t({ skipped: false })], allow)[0]).toContain("пропускать не нужно");
    expect(skipProblems([t({ title: "другое", skipped: false })], allow)[0]).toContain("таких тестов нет");
    expect(skipProblems([t({ project: "ipad", skipped: false })], allow)).toEqual([]);
  });

  it("каждое разрешение названо по делу: файл есть, проект его берёт, другой проект его тоже берёт и не пропускает", () => {
    for (const a of ALLOWED_SKIPS) {
      const what = `${a.project} · ${a.file} · ${a.title}`;
      expect(existsSync(`e2e/${a.file}`), what).toBe(true);
      expect(a.runsIn, what).not.toBe(a.project);
      expect(takes(a.project, a.file), `${what}: файл в проекте`).toBe(true);
      expect(takes(a.runsIn, a.file), `${what}: файл в ${a.runsIn}`).toBe(true);
      expect(ALLOWED_SKIPS.some((b) => b.project === a.runsIn && b.file === a.file && b.title.source === a.title.source), `${what}: не пропущен и в ${a.runsIn}`).toBe(false);
    }
  });

  it("каждый спек e2e берёт хотя бы один проект (iphone и iphone-2 — без повторов)", async () => {
    const { readdirSync } = await import("node:fs");
    const names = config.projects!.map((p) => p.name!);
    for (const f of readdirSync("e2e").filter((x) => x.endsWith(".spec.ts") && !x.endsWith(".prod.spec.ts"))) {
      expect(names.some((p) => takes(p, f)), f).toBe(true);
      expect(["iphone", "iphone-2", "iphone-voice"].filter((p) => takes(p, f)).length, f).toBeLessThanOrEqual(1);
    }
  });

  it("зелёный прогон с молчаливым пропуском становится красным; красный не трогаем", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const test = (outcome: string) => ({ titlePath: () => ["", "iphone-voice", "voice-sync.family.spec.ts", "журнал"], outcome: () => outcome, annotations: [{ type: "skip", description: "проверка для iPhone" }] });
    const run = (outcome: string, status: FullResult["status"]) => {
      const g = new SkipGuard();
      g.onBegin({} as FullConfig, { allTests: () => [test(outcome)] } as unknown as Suite);
      return g.onEnd({ status } as FullResult);
    };
    expect(await run("skipped", "passed")).toEqual({ status: "failed" });
    expect(await run("expected", "passed")).toBeUndefined();
    expect(await run("skipped", "failed")).toBeUndefined();
  });

  it("подключён в CI", async () => {
    vi.stubEnv("CI", "true");
    vi.stubEnv("E2E_BASE_URL", "");
    vi.resetModules();
    const ci = (await import("../playwright.config")).default;
    expect(JSON.stringify(ci.reporter)).toContain("./e2e/skip-guard.ts");
  });
});
