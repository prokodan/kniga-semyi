// #605: сбой формата повторяется из файла сбоев — прогон «из кэша» не зовёт модель заново и даёт те же числа.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { failuresFile, isFormatFailure, withFailureReplay } from "./store";

const INPUT = { transcript: "Мы жили в Уштобе.", storytellerName: "Сауле", questionText: "Где вы жили?", block: "roots" } as never;
const bad = () => new AiUnavailableError("edit", [{ provider: "gemini", model: "lite", reason: "error: неверный формат: too_big" }]);
const quota = () => new AiUnavailableError("edit", [{ provider: "gemini", model: "lite", reason: "rate_limited: 429" }]);

function fake(script: (() => unknown)[]) {
  let calls = 0;
  return {
    calls: () => calls,
    runWithMeta: (async () => {
      const next = script[Math.min(calls, script.length - 1)]!;
      calls += 1;
      const v = next();
      if (v instanceof Error) throw v;
      return { output: v, provider: "gemini", model: "lite", cached: false, attempts: [] };
    }) as unknown as AiRouter["runWithMeta"],
  };
}

describe("eval: повтор сбоев формата из файла (#605)", () => {
  it("сбой формата запоминается и в следующем прогоне повторяется без вызова; сбой квоты — нет", async () => {
    const file = failuresFile(path.join(mkdtempSync(path.join(tmpdir(), "fail-")), "cache.json"))!;
    expect(path.basename(file)).toBe("failures-cache.json");
    const first = fake([bad]);
    await expect(withFailureReplay(first, file).runWithMeta("edit", INPUT)).rejects.toThrow(/неверный формат/);
    expect(first.calls()).toBe(1);
    expect(Object.keys(JSON.parse(readFileSync(file, "utf8")))).toHaveLength(1);

    // новый прогон на том же файле: модель не зовём, ошибка та же (с пометкой)
    const second = fake([() => ({ ok: true })]);
    const g = withFailureReplay(second, file);
    await expect(g.runWithMeta("edit", INPUT)).rejects.toThrow(/неверный формат.*сбой из кэша прогона/);
    expect(second.calls()).toBe(0);
    expect(g.replayed()).toBe(1);

    // квота и сеть не запоминаются — они пройдут сами
    const q = fake([quota]);
    const file2 = failuresFile(path.join(mkdtempSync(path.join(tmpdir(), "fail-")), "cache.json"))!;
    await expect(withFailureReplay(q, file2).runWithMeta("edit", INPUT)).rejects.toThrow(/429/);
    expect(isFormatFailure(quota())).toBe(false);
    expect(isFormatFailure(bad())).toBe(true);
    const q2 = fake([() => ({ ok: true })]);
    await withFailureReplay(q2, file2).runWithMeta("edit", INPUT);
    expect(q2.calls()).toBe(1);
  });

  it("retry (EVAL_RETRY_FAILED=1) зовёт модель снова; удачный ответ стирает запись — и обычную, и «мимо кэша»", async () => {
    const file = failuresFile(path.join(mkdtempSync(path.join(tmpdir(), "fail-")), "cache.json"))!;
    await expect(withFailureReplay(fake([bad]), file).runWithMeta("edit", INPUT)).rejects.toThrow();
    // повтор формата у судьи / сборщика — вызов «мимо кэша»: сначала тоже сбой (запись отдельная), потом удача
    const nc = fake([bad, () => ({ ok: true })]);
    const g = withFailureReplay(nc, file);
    await expect(g.runWithMeta("edit", INPUT, { noCache: true })).rejects.toThrow();
    expect(Object.keys(JSON.parse(readFileSync(file, "utf8")))).toHaveLength(2);
    const again = withFailureReplay(nc, file, { retry: true });
    await again.runWithMeta("edit", INPUT, { noCache: true });
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual({});
    // теперь обычный вызов не повторяет старый сбой: идёт в роутер (там — ответ из кэша)
    const after = fake([() => ({ ok: true })]);
    await withFailureReplay(after, file).runWithMeta("edit", INPUT);
    expect(after.calls()).toBe(1);
  });

  it("исключённые модели — часть ключа: сбой Flash-Lite не мешает вызову следующей модели", async () => {
    const file = failuresFile(path.join(mkdtempSync(path.join(tmpdir(), "fail-")), "cache.json"))!;
    await expect(withFailureReplay(fake([bad]), file).runWithMeta("edit", INPUT)).rejects.toThrow();
    const next = fake([() => ({ ok: true })]);
    await withFailureReplay(next, file).runWithMeta("edit", INPUT, { avoidModels: ["lite"] });
    expect(next.calls()).toBe(1);
  });

  it("в кэше роутера есть удачный ответ — старая запись о сбое (вернулась из общего кэша веток) не повторяется и стирается", async () => {
    const file = failuresFile(path.join(mkdtempSync(path.join(tmpdir(), "fail-")), "cache.json"))!;
    await expect(withFailureReplay(fake([bad]), file).runWithMeta("edit", INPUT)).rejects.toThrow();
    const ok = fake([() => ({ ok: true })]);
    await withFailureReplay(ok, file, { cached: async () => ({ any: "answer" }) }).runWithMeta("edit", INPUT);
    expect(ok.calls()).toBe(1);
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual({});
  });
});
