import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_ROUTES } from "./config";
import { promptPath } from "./prompts";
import { AI_STEPS } from "./types";

// Сид ai_routes в миграции и DEFAULT_ROUTES в коде должны совпадать,
// иначе поведение роутера зависит от того, настроена ли база.
// Исключение — снятые Google модели: сид старых миграций называет gemini-2.5-*, а в проде и staging живые gemini-3.5-flash-lite /
// gemini-3.6-flash (см. комментарии миграций маршрутов), и DEFAULT_ROUTES называет живые. Сводим сид к живым именам.
const LIVE_MODELS: Record<string, string> = { "gemini-2.5-flash-lite": "gemini-3.5-flash-lite", "gemini-2.5-flash": "gemini-3.6-flash" };
const live = (m: string) => LIVE_MODELS[m] ?? m;

describe("ai config", () => {
  const sql = readdirSync(path.join(process.cwd(), "supabase/migrations"))
    .sort()
    .map((f) => readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8"))
    .join("\n");

  it.each(AI_STEPS)("маршрут %s в миграции совпадает с DEFAULT_ROUTES", (step) => {
    // последняя миграция с этим шагом побеждает (поздние миграции переопределяют маршрут через on conflict)
    const m = [...sql.matchAll(new RegExp(`\\('${step}', '(\\[.*?\\])', (\\d+)\\)`, "g"))].at(-1) ?? null;
    expect(m, `нет строки ai_routes для ${step}`).toBeTruthy();
    const seed = (JSON.parse(m![1]!) as { model: string }[]).map((e) => ({ ...e, model: live(e.model) }));
    expect(seed).toEqual(DEFAULT_ROUTES[step].providers);
    expect(Number(m![2])).toBe(DEFAULT_ROUTES[step].timeout_ms);
  });

  it("в DEFAULT_ROUTES нет снятых моделей gemini-2.5-*", () => {
    const models = Object.values(DEFAULT_ROUTES).flatMap((r) => r.providers.map((e) => e.model));
    expect(models.filter((m) => /^gemini-2\.5-/.test(m))).toEqual([]);
  });

  it.each(AI_STEPS)("у шага %s есть промпт", (step) => {
    expect(readFileSync(promptPath(step), "utf8").length).toBeGreaterThan(50);
  });
});
