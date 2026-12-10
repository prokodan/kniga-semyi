import { describe, expect, it } from "vitest";
import { decide, isNoBuildPath, lastBuiltCommit } from "./vercel-ignore.mjs";

describe("vercel-ignore #402", () => {
  it("файлы без влияния на сайт", () => {
    for (const f of ["docs/STATUS.md", "docs/v2/LANGUAGES.md", "README.md", "AGENTS.md", ".github/workflows/ci.yml",
      ".github/actions/telegram/action.yml", "eval/golden/ru-ko.jsonl", "eval/reviews/2026-11-28-ru-ko.md", "eval/reviews/README.md"]) {
      expect(isNoBuildPath(f), f).toBe(true);
    }
  });

  it("код и данные сайта — собираем", () => {
    for (const f of ["prompts/translate.md", "prompts/translate.kk.md", "content/questions/ko-review.md", "app/page.tsx",
      "lib/db/index.ts", "eval/reviews/format.ts", "eval/reviews/sets/index.ts", "fixtures/sample/family.ts",
      "package.json", "vercel.json", "next.config.ts", "supabase/migrations/x.sql", "scripts/vercel-ignore.mjs", "docs"]) {
      expect(isNoBuildPath(f), f).toBe(false);
    }
  });

  it("PR только с документацией — превью не собираем; с кодом — собираем", () => {
    expect(decide({ env: "preview", ref: "z6/docs", files: ["docs/STATUS.md", "README.md"] }).build).toBe(false);
    expect(decide({ env: "preview", ref: "z1/rec", files: ["docs/STATUS.md", "app/(family)/record/page.tsx"] }).build).toBe(true);
    expect(decide({ env: "preview", ref: "z2/p", files: ["prompts/edit.md"] }).build).toBe(true);
  });

  it("прод: только docs — пропуск, код — сборка", () => {
    expect(decide({ env: "production", ref: "main", files: [".github/workflows/smoke.yml", "docs/HANDOFF.md"] }).build).toBe(false);
    expect(decide({ env: "production", ref: "main", files: ["lib/flags/registry.ts"] }).build).toBe(true);
  });

  it("quality/* — превью не собираем при любых файлах, но не в проде", () => {
    expect(decide({ env: "preview", ref: "quality/ru-ko-20261130", files: ["prompts/translate.ko.md"] }).build).toBe(false);
    expect(decide({ env: "production", ref: "quality/ru-ko-20261130", files: ["prompts/translate.ko.md"] }).build).toBe(true);
  });

  it("неясность — собираем; [vercel build] — собираем всегда", () => {
    expect(decide({ env: "preview", ref: "z6/x", files: null }).build).toBe(true);
    expect(decide({ env: "preview", ref: "z6/x", files: [] }).build).toBe(true);
    expect(decide({ env: "preview", ref: "z6/x", files: ["docs/a.md"], message: "docs [vercel build]" }).build).toBe(true);
    expect(decide({ env: "preview", ref: "quality/x", files: ["docs/a.md"], message: "[Vercel Build]" }).build).toBe(true);
  });

  it("smoke: последний коммит main, который собирался", () => {
    const commits = [
      { sha: "c3", files: ["docs/STATUS.md"] },
      { sha: "c2", files: [".github/workflows/smoke.yml"] },
      { sha: "c1", files: ["app/page.tsx"] },
      { sha: "c0", files: ["lib/x.ts"] },
    ];
    expect(lastBuiltCommit(commits)).toBe("c1");
    expect(lastBuiltCommit([{ sha: "c9", files: null }])).toBe("c9");
    expect(lastBuiltCommit([])).toBeNull();
  });
});
